// Vercel Serverless Function — Proxies Supabase admin writes to protect the DB.
// Environment variables: ADMIN_PASSWORD, SUPABASE_URL, SUPABASE_SERVICE_KEY (or anon key as fallback)

const crypto = require('crypto');

const RATE_LIMIT_MAP = new Map();
const RATE_LIMIT_WINDOW = 60000;
const MAX_REQUESTS_PER_WINDOW = 15;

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
  const sa = String(a || '');
  const sb = String(b || '');
  if (!sa || !sb) return false;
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

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST' && req.method !== 'DELETE') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  if (rateLimit(clientIp(req))) {
    return res.status(429).json({ ok: false, error: 'Too many attempts' });
  }

  const providedPass = req.headers['x-admin-pass'];
  const realPass = process.env.ADMIN_PASSWORD;

  if (!providedPass || !realPass || !safeEqual(providedPass, realPass)) {
    return res.status(401).json({ ok: false, error: 'Unauthorized' });
  }

  // Allowed request, proxy to Supabase
  const SUPABASE_URL = process.env.SUPABASE_URL || 'https://lhzqvrdopycmzlzilfrr.supabase.co';
  // Fail closed: no key in code. Set SUPABASE_SERVICE_KEY (preferred) or SUPABASE_ANON_KEY in Vercel.
  const SUPABASE_KEY = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_ANON_KEY;
  if (!SUPABASE_KEY) {
    console.error('Missing SUPABASE_SERVICE_KEY / SUPABASE_ANON_KEY environment variable');
    return res.status(503).json({ ok: false, error: 'Admin is not configured' });
  }

  // Only these tables can be written; only numeric or UUID ids are accepted.
  const ALLOWED_TABLES = ['projects', 'certificates', 'experiences', 'skills'];
  const targetPath = req.query.path;
  const targetId = req.query.id;

  if (typeof targetPath !== 'string' || !ALLOWED_TABLES.includes(targetPath)) {
    return res.status(400).json({ ok: false, error: 'Invalid path' });
  }
  if (targetId !== undefined &&
      !(typeof targetId === 'string' && /^(\d{1,18}|[0-9a-fA-F-]{36})$/.test(targetId))) {
    return res.status(400).json({ ok: false, error: 'Invalid id' });
  }
  if (req.method === 'DELETE' && !targetId) {
    return res.status(400).json({ ok: false, error: 'Missing id' });
  }

  let url = `${SUPABASE_URL}/rest/v1/${targetPath}`;
  if (targetId) url += `?id=eq.${encodeURIComponent(targetId)}`;

  // The panel re-posts the whole list, so existing rows must be updated instead of rejected as duplicates.
  // Only this one client preference is passed through.
  const upsert = req.method === 'POST' &&
    /(^|,)\s*resolution=merge-duplicates\s*(,|$)/.test(String(req.headers.prefer || ''));

  try {
    const fetchRes = await fetch(url, {
      method: req.method,
      headers: {
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': upsert ? 'resolution=merge-duplicates,return=minimal' : 'return=minimal'
      },
      body: req.method === 'POST' ? JSON.stringify(req.body) : undefined
    });

    if (!fetchRes.ok) {
      console.error('Supabase proxy error', fetchRes.status, await fetchRes.text());
      return res.status(fetchRes.status === 401 || fetchRes.status === 403 ? fetchRes.status : 502)
        .json({ ok: false, error: 'Request failed' });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(500).json({ ok: false, error: 'Database proxy error' });
  }
};
