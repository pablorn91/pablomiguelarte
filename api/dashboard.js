const { getDb, sendJson, readJsonBody, requireAdmin } = require("./_db");

function sumMaps(target, source) {
  if (!source || typeof source !== "object") return;
  for (const [k, v] of Object.entries(source)) {
    target[k] = (target[k] || 0) + (Number(v) || 0);
  }
}

function topEntries(map, limit = 8) {
  return Object.entries(map)
    .map(([key, count]) => ({ key, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

async function handleGet(db, res) {
  const today = new Date().toISOString().slice(0, 10);
  const d30 = new Date(Date.now() - 29 * 86400000).toISOString().slice(0, 10);
  const d7 = new Date(Date.now() - 6 * 86400000).toISOString().slice(0, 10);

  const [allDays, inquiries, artworks, dbStats] = await Promise.all([
    db.collection("daily_stats").find({}, { projection: { _id: 0 } }).sort({ date: 1 }).toArray(),
    db.collection("inquiries").find({}).sort({ createdAt: -1 }).limit(50).toArray(),
    db.collection("artworks").find({}, { projection: { _id: 0 } }).sort({ order: 1, year: -1 }).toArray(),
    db.stats()
  ]);

  const totals = {
    todayViews: 0,
    views7d: 0,
    views30d: 0,
    unique30d: 0,
    totalViews: 0,
    artworkViews30d: 0,
    inquiryClicks30d: 0
  };
  const countries30d = {};
  const referrers30d = {};
  const artworkViews30d = {};
  const daily30Map = new Map();

  for (const day of allDays) {
    const pv = day.pageViews || 0;
    const uv = day.uniqueVisitors || 0;
    totals.totalViews += pv;
    if (day.date === today) totals.todayViews = pv;
    if (day.date >= d7) totals.views7d += pv;
    if (day.date >= d30) {
      totals.views30d += pv;
      totals.unique30d += uv;
      totals.artworkViews30d += day.artworkViewsTotal || 0;
      totals.inquiryClicks30d += day.inquiryClicks || 0;
      sumMaps(countries30d, day.countries);
      sumMaps(referrers30d, day.referrers);
      sumMaps(artworkViews30d, day.artworkViews);
      daily30Map.set(day.date, { date: day.date, pageViews: pv, uniqueVisitors: uv });
    }
  }

  // Fill missing days in last 30 days so the chart timeline is continuous
  const series30d = [];
  for (let i = 29; i >= 0; i -= 1) {
    const iso = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    series30d.push(daily30Map.get(iso) || { date: iso, pageViews: 0, uniqueVisitors: 0 });
  }

  const usedBytes = (dbStats.dataSize || 0) + (dbStats.indexSize || 0);
  const limitBytes = 512 * 1024 * 1024;

  return sendJson(res, 200, {
    totals,
    series30d,
    topCountries: topEntries(countries30d, 8),
    topReferrers: topEntries(referrers30d, 8),
    topArtworks: topEntries(artworkViews30d, 10),
    inquiries: inquiries.map((item) => ({
      id: String(item._id),
      artworkId: item.artworkId || "",
      artworkTitle: item.artworkTitle || "",
      name: item.name || "Collector",
      email: item.email,
      message: item.message,
      country: item.country || "Unknown",
      status: item.status || "new",
      createdAt: item.createdAt
    })),
    artworks,
    storage: {
      usedMb: Number((usedBytes / (1024 * 1024)).toFixed(3)),
      limitMb: 512,
      percent: Number(((usedBytes / limitBytes) * 100).toFixed(3))
    }
  });
}

async function handlePost(db, body, res) {
  if (body.action === "seed" && Array.isArray(body.artworks)) {
    let inserted = 0;
    for (let i = 0; i < body.artworks.length; i += 1) {
      const art = body.artworks[i];
      if (!art || !art.id) continue;
      const result = await db.collection("artworks").updateOne(
        { id: art.id },
        { $setOnInsert: { ...art, order: i } },
        { upsert: true }
      );
      if (result.upsertedCount === 1) inserted += 1;
    }
    return sendJson(res, 200, { ok: true, inserted });
  }

  if (body.action === "create_artwork" && body.artwork && body.artwork.title) {
    const art = body.artwork;
    const id =
      art.id ||
      `${String(art.title).toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${art.year || 2026}`;
    const count = await db.collection("artworks").countDocuments();
    await db.collection("artworks").updateOne(
      { id },
      {
        $set: {
          id,
          title: String(art.title).trim(),
          category: art.category === "watercolor" ? "watercolor" : "oil",
          medium: String(art.medium || "Oil on stretched canvas").trim(),
          year: Number(art.year) || 2026,
          widthCm: Number(art.widthCm) || 50,
          heightCm: Number(art.heightCm) || 60,
          priceUsd: Number(art.priceUsd) || 100,
          status: art.status === "sold" ? "sold" : "available",
          shipping: String(art.shipping || "").trim(),
          story: String(art.story || "").trim(),
          image: String(art.image || "").trim(),
          order: count
        }
      },
      { upsert: true }
    );
    return sendJson(res, 201, { ok: true, id });
  }

  return sendJson(res, 400, { error: "Unsupported POST action" });
}

async function handlePatch(db, body, res) {
  if (body.action === "update_artwork" && body.id) {
    const updates = {};
    if (body.status === "available" || body.status === "sold") {
      updates.status = body.status;
    }
    if (body.priceUsd !== undefined && !Number.isNaN(Number(body.priceUsd))) {
      updates.priceUsd = Math.max(0, Number(body.priceUsd));
    }
    await db.collection("artworks").updateOne({ id: body.id }, { $set: updates });
    return sendJson(res, 200, { ok: true });
  }

  if (body.action === "update_inquiry" && body.id) {
    const { ObjectId } = require("mongodb");
    const status = ["new", "replied", "archived"].includes(body.status) ? body.status : "replied";
    await db
      .collection("inquiries")
      .updateOne({ _id: new ObjectId(body.id) }, { $set: { status } });
    return sendJson(res, 200, { ok: true });
  }

  return sendJson(res, 400, { error: "Unsupported PATCH action" });
}

module.exports = async function handler(req, res) {
  if (!requireAdmin(req, res)) return;

  try {
    const db = await getDb();
    if (req.method === "GET") return await handleGet(db, res);

    const body = await readJsonBody(req);
    if (req.method === "POST") return await handlePost(db, body, res);
    if (req.method === "PATCH") return await handlePatch(db, body, res);

    return sendJson(res, 405, { error: "Method not allowed" });
  } catch (err) {
    return sendJson(res, 500, { error: err.message });
  }
};
