const { getDb, sendJson } = require("./_db");

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    return sendJson(res, 405, { error: "Method not allowed" });
  }

  try {
    const db = await getDb();
    const artworks = await db
      .collection("artworks")
      .find({}, { projection: { _id: 0 } })
      .sort({ order: 1, year: -1, title: 1 })
      .toArray();

    return sendJson(res, 200, {
      seeded: artworks.length > 0,
      artworks
    });
  } catch (err) {
    return sendJson(res, 500, { error: err.message });
  }
};
