const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const ROOT = path.join(__dirname, '..');
const VERCEL_JSON = path.join(ROOT, 'vercel.json');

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
  '.woff2': 'font/woff2'
};

const server = http.createServer((req, res) => {
  let urlPath = req.url.split('?')[0];
  if (urlPath === '/') urlPath = '/index.html';
  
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
