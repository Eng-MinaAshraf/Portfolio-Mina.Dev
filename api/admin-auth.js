// Vercel Serverless Function — verifies admin password server-side.
// Environment variable: ADMIN_PASSWORD

const crypto = require('crypto');

const RATE_LIMIT_MAP = new Map();
const RATE_LIMIT_WINDOW = 60000;
const MAX_REQUESTS_PER_WINDOW = 8;

function clientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length) return fwd.split(',')[0].trim();
  if (Array.isArray(fwd) && fwd[0]) return String(fwd[0]).split(',')[0].trim();
  return req.headers['x-real-ip'] || 'unknown';
}

function rateLimit(ip) {
  const now = Date.now();
  if (RATE_LIMIT_MAP.size > 400) {
    for (const [key, record] of RATE_LIMIT_MAP) {
      if (now - record.start > RATE_LIMIT_WINDOW) RATE_LIMIT_MAP.delete(key);
    }
  }
  const record = RATE_LIMIT_MAP.get(ip);
  if (!record) {
    RATE_LIMIT_MAP.set(ip, { count: 1, start: now });
    return false;
  }
  if (now - record.start > RATE_LIMIT_WINDOW) {
    RATE_LIMIT_MAP.set(ip, { count: 1, start: now });
    return false;
  }
  record.count++;
  return record.count > MAX_REQUESTS_PER_WINDOW;
}

function safeEqual(a, b) {
  const sa = String(a);
  const sb = String(b);
  const max = Math.max(sa.length, sb.length, 1);
  const ba = Buffer.alloc(max);
  const bb = Buffer.alloc(max);
  Buffer.from(sa).copy(ba);
  Buffer.from(sb).copy(bb);
  return crypto.timingSafeEqual(ba, bb) && sa.length === sb.length;
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, no-cache');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  if (rateLimit(clientIp(req))) {
    return res.status(429).json({ ok: false, error: 'Too many attempts' });
  }

  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) {
    console.error('Missing ADMIN_PASSWORD environment variable');
    return res.status(503).json({ ok: false, error: 'Admin is not configured' });
  }

  const password = req.body && req.body.password;
  if (typeof password !== 'string' || !password.length || password.length > 200) {
    return res.status(401).json({ ok: false, error: 'Invalid password' });
  }

  if (!safeEqual(password, expected)) {
    return res.status(401).json({ ok: false, error: 'Invalid password' });
  }

  return res.status(200).json({ ok: true });
};
