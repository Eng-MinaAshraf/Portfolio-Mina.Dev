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
  // Use Service Key if available to allow RLS lockdown, otherwise fallback to Anon Key
  const SUPABASE_KEY = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxoenF2cmRvcHljbXpsemlsZnJyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODcxODQ3NjAsImV4cCI6MjEwMjc2MDc2MH0.Y3Nqhf9cfzrcH9Oec3BcrHsSOEgIa5VGFPsxK6zHcBg';
  
  const targetPath = req.query.path; // e.g. "projects"
  const targetId = req.query.id; // for DELETE
  
  if (!targetPath) return res.status(400).json({ ok: false, error: 'Missing path' });
  
  let url = `${SUPABASE_URL}/rest/v1/${targetPath}`;
  if (targetId) url += `?id=eq.${targetId}`;

  try {
    const fetchRes = await fetch(url, {
      method: req.method,
      headers: {
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      body: req.method === 'POST' ? JSON.stringify(req.body) : undefined
    });

    if (!fetchRes.ok) {
      const errorText = await fetchRes.text();
      return res.status(fetchRes.status).json({ ok: false, error: errorText });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(500).json({ ok: false, error: 'Database proxy error' });
  }
};
