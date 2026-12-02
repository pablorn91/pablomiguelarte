const { getDb, sendJson, readJsonBody, getClientCountry } = require("./_db");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return sendJson(res, 405, { error: "Method not allowed" });
  }

  try {
    const body = await readJsonBody(req);
    const name = String(body.name || "").trim().slice(0, 120);
    const email = String(body.email || "").trim().slice(0, 160);
    const message = String(body.message || "").trim().slice(0, 1500);
    const artworkId = String(body.artworkId || "").trim().slice(0, 100);
    const artworkTitle = String(body.artworkTitle || "").trim().slice(0, 160);

    if (!email || !email.includes("@") || !message) {
      return sendJson(res, 400, { error: "Please provide a valid email and message." });
    }

    const db = await getDb();
    const doc = {
      artworkId,
      artworkTitle,
      name: name || "Collector",
      email,
      message,
      country: getClientCountry(req),
      status: "new",
      createdAt: new Date()
    };

    await db.collection("inquiries").insertOne(doc);
    return sendJson(res, 201, { ok: true });
  } catch (err) {
    return sendJson(res, 500, { error: err.message });
  }
};
