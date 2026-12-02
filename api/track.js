const crypto = require("crypto");
const {
  getDb,
  sendJson,
  readJsonBody,
  sanitizeFieldKey,
  getClientCountry
} = require("./_db");

function normalizeSource(rawReferrer) {
  if (!rawReferrer) return "direct";
  try {
    const host = new URL(rawReferrer).hostname.toLowerCase();
    if (host.includes("instagram")) return "instagram";
    if (host.includes("google")) return "google";
    if (host.includes("tiktok")) return "tiktok";
    if (host.includes("facebook") || host.includes("fb.")) return "facebook";
    if (host.includes("pinterest")) return "pinterest";
    return sanitizeFieldKey(host.replace(/^www\./, ""), "referral");
  } catch {
    return "direct";
  }
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return sendJson(res, 405, { error: "Method not allowed" });
  }

  try {
    const body = await readJsonBody(req);
    const eventType = body.type;
    if (!["pageview", "artwork_view", "inquiry_click"].includes(eventType)) {
      return sendJson(res, 400, { error: "Invalid event type" });
    }

    const db = await getDb();
    const today = new Date().toISOString().slice(0, 10);
    const country = getClientCountry(req);
    const source = normalizeSource(body.referrer);

    const inc = {};
    if (eventType === "pageview") {
      inc.pageViews = 1;
      inc[`countries.${country}`] = 1;
      inc[`referrers.${source}`] = 1;
    } else if (eventType === "artwork_view" && body.artworkId) {
      const safeId = sanitizeFieldKey(body.artworkId);
      inc.artworkViewsTotal = 1;
      inc[`artworkViews.${safeId}`] = 1;
    } else if (eventType === "inquiry_click") {
      inc.inquiryClicks = 1;
    }

    // Deduplicate unique visitors per day via TTL collection so daily_stats stays tiny
    if (eventType === "pageview") {
      const rawSeed =
        body.visitorId ||
        `${req.headers["x-forwarded-for"] || ""}|${req.headers["user-agent"] || ""}`;
      const hash = crypto.createHash("sha256").update(String(rawSeed)).digest("hex").slice(0, 20);
      const visitorKey = `${today}:${hash}`;

      const visitorRes = await db.collection("daily_visitors").updateOne(
        { key: visitorKey },
        { $setOnInsert: { key: visitorKey, createdAt: new Date() } },
        { upsert: true }
      );
      if (visitorRes.upsertedCount === 1) {
        inc.uniqueVisitors = 1;
      }
    }

    await db.collection("daily_stats").updateOne(
      { date: today },
      {
        $setOnInsert: { date: today },
        $inc: inc
      },
      { upsert: true }
    );

    return sendJson(res, 200, { ok: true });
  } catch (err) {
    return sendJson(res, 500, { error: err.message });
  }
};
