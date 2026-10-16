const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = 3000;
const ROOT = path.join(__dirname, '..');
const VERCEL_JSON = path.join(ROOT, 'vercel.json');
const ENV_LOCAL = path.join(ROOT, '.env.local');

// Load environment variables from .env.local if present
if (fs.existsSync(ENV_LOCAL)) {
  const envContent = fs.readFileSync(ENV_LOCAL, 'utf8');
  for (const line of envContent.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx !== -1) {
      const key = trimmed.slice(0, eqIdx).trim();
      const val = trimmed.slice(eqIdx + 1).trim();
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  }
}

let vercelConfig = {};
try {
  vercelConfig = JSON.parse(fs.readFileSync(VERCEL_JSON, 'utf8'));
} catch (e) {
  console.error('Error reading vercel.json:', e);
}

const mimeTypes = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json'
};

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  let urlPath = parsedUrl.pathname;
  if (urlPath === '/') urlPath = '/index.html';

  // Support Vercel API functions locally
  if (urlPath.startsWith('/api/')) {
    const apiName = urlPath.replace('/api/', '');
    const apiFile = path.join(ROOT, 'api', apiName + '.js');
    if (fs.existsSync(apiFile)) {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', async () => {
        try {
          if (body) {
            try { req.body = JSON.parse(body); } catch (e) { req.body = body; }
          }
          req.query = parsedUrl.query;
          const handler = require(apiFile);
          res.status = (code) => { res.statusCode = code; return res; };
          res.json = (data) => {
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(data));
            return res;
          };
          await handler(req, res);
        } catch (e) {
          console.error(`API Error in ${apiName}:`, e);
          if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: false, error: 'Internal server error' }));
          }
        }
      });
      return;
    }
  }

  const filePath = path.join(ROOT, urlPath);

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }

    const ext = path.extname(filePath);
    res.setHeader('Content-Type', mimeTypes[ext] || 'application/octet-stream');

    // Apply vercel.json headers
    if (vercelConfig.headers) {
      for (const rule of vercelConfig.headers) {
        const regex = new RegExp('^' + rule.source.replace(/\(\.\*\)/g, '.*') + '$');
        if (regex.test(urlPath)) {
          for (const header of rule.headers) {
            res.setHeader(header.key, header.value);
          }
        }
      }
    }

    const stream = fs.createReadStream(filePath);
    stream.pipe(res);
  });
});

server.listen(PORT, () => {
  console.log(`Local dev server running at http://localhost:${PORT}`);
});
