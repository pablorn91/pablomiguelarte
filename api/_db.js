const crypto = require("crypto");
const { MongoClient } = require("mongodb");

const DB_NAME = process.env.MONGODB_DB || "pablomiguelarte";
const NINETY_DAYS_SECONDS = 90 * 24 * 60 * 60;

let indexesInitialized = false;

/**
 * Reuses one MongoClient promise across serverless invocations
 * to stay well within MongoDB Atlas M0 free-tier connection limits.
 */
async function getDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI environment variable is not configured.");
  }

  if (!global._mongoClientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 5000
    });
    global._mongoClientPromise = client.connect();
  }

  const client = await global._mongoClientPromise;
  const db = client.db(DB_NAME);

  if (!indexesInitialized) {
    indexesInitialized = true;
    await Promise.all([
      db.collection("daily_stats").createIndex({ date: 1 }, { unique: true }),
      db.collection("daily_visitors").createIndex({ key: 1 }, { unique: true }),
      db.collection("daily_visitors").createIndex(
        { createdAt: 1 },
        { expireAfterSeconds: NINETY_DAYS_SECONDS }
      ),
      db.collection("artworks").createIndex({ id: 1 }, { unique: true }),
      db.collection("inquiries").createIndex({ createdAt: -1 })
    ]);
  }

  return db;
}

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === "object") {
    return req.body;
  }
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString("utf8");
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function requireAdmin(req, res) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) {
    sendJson(res, 500, { error: "ADMIN_PASSWORD is not configured on the server." });
    return false;
  }

  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";

  const tokenBuf = Buffer.from(token);
  const expectedBuf = Buffer.from(expected);
  const valid =
    tokenBuf.length === expectedBuf.length &&
    crypto.timingSafeEqual(tokenBuf, expectedBuf);

  if (!valid) {
    sendJson(res, 401, { error: "Unauthorized" });
    return false;
  }
  return true;
}

function sanitizeFieldKey(value, fallback = "unknown") {
  const cleaned = String(value || "")
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .slice(0, 64);
  return cleaned || fallback;
}

function getClientCountry(req) {
  const code = req.headers["x-vercel-ip-country"] || req.headers["cf-ipcountry"] || "Unknown";
  return sanitizeFieldKey(code, "Unknown");
}

module.exports = {
  getDb,
  sendJson,
  readJsonBody,
  requireAdmin,
  sanitizeFieldKey,
  getClientCountry
};
