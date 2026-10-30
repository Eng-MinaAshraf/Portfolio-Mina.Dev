// Vercel Serverless Function — Proxies contact form to Telegram Bot API
// Environment variables: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID

const RATE_LIMIT_MAP = new Map();
const RATE_LIMIT_WINDOW = 60000; // 60 seconds
const MAX_REQUESTS_PER_WINDOW = 3;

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

// Telegram text is sent without parse_mode, so no HTML escaping is needed (it would show as &lt;).
// Strip control characters and cap the length instead.
function sanitize(str) {
  if (typeof str !== 'string') return '';
  return str.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').slice(0, 5000);
}

module.exports = async function handler(req, res) {
  const origin = req.headers.origin || '';
  const allowedOrigins = [
    'http://localhost:3000',
    'http://localhost:5500',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:5500',
    'https://engminaashraf.vercel.app'
  ];
  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  // Browsers always send Origin on cross-origin POSTs: refuse any that is not ours.
  if (origin && !allowedOrigins.includes(origin)) {
    return res.status(403).json({ ok: false, error: 'Forbidden origin' });
  }
  if (!String(req.headers['content-type'] || '').toLowerCase().startsWith('application/json')) {
    return res.status(415).json({ ok: false, error: 'Unsupported media type' });
  }

  const ip = clientIp(req);
  if (rateLimit(ip)) {
    return res.status(429).json({ ok: false, error: 'Too many requests. Please try again later.' });
  }

  const { name, email, phone, message } = req.body || {};

  // Validation
  if (!name || typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 100) {
    return res.status(400).json({ ok: false, error: 'Invalid name' });
  }
  if (!email || typeof email !== 'string' || !/^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/.test(email.trim())) {
    return res.status(400).json({ ok: false, error: 'Invalid email' });
  }
  if (!phone || typeof phone !== 'string' || phone.trim().length < 4 || phone.trim().length > 32) {
    return res.status(400).json({ ok: false, error: 'Invalid phone' });
  }
  if (!message || typeof message !== 'string' || message.trim().length < 10 || message.trim().length > 2000) {
    return res.status(400).json({ ok: false, error: 'Invalid message' });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    console.error('Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID environment variables');
    return res.status(500).json({ ok: false, error: 'Server configuration error' });
  }

  const safeName = sanitize(name.trim());
  const safeEmail = sanitize(email.trim());
  const safePhone = sanitize(phone.trim());
  const safeMsg = sanitize(message.trim());

  const text = `📩 رسالة جديدة\n\n👤 الاسم: ${safeName}\n📧 الإيميل: ${safeEmail}\n📞 واتساب: ${safePhone}\n\n💬 الرسالة:\n${safeMsg}`;

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text: text })
    });

    const data = await response.json();

    if (!response.ok || !data.ok) {
      console.error('Telegram API error:', data);
      return res.status(502).json({ ok: false, error: 'Failed to send message' });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Telegram API fetch error:', err);
    return res.status(502).json({ ok: false, error: 'Failed to connect to messaging service' });
  }
};
