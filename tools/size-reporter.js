const fs = require('fs');
const zlib = require('zlib');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const dirsToScan = ['css', 'js', 'styles'];

function getSizes(filePath) {
  const content = fs.readFileSync(filePath);
  const rawSize = content.length;
  const gzipSize = zlib.gzipSync(content).length;
  const brotliSize = zlib.brotliCompressSync(content).length;
  return { rawSize, gzipSize, brotliSize };
}

function formatBytes(bytes) {
  return (bytes / 1024).toFixed(2) + ' KB';
}

console.log('File'.padEnd(30) + 'Raw'.padStart(10) + 'Gzip'.padStart(10) + 'Brotli'.padStart(10));
console.log('-'.repeat(60));

dirsToScan.forEach(dir => {
  const fullPath = path.join(ROOT, dir);
  if (!fs.existsSync(fullPath)) return;
  
  const files = fs.readdirSync(fullPath).filter(f => f.endsWith('.js') || f.endsWith('.css'));
  files.forEach(file => {
    const filePath = path.join(fullPath, file);
    const sizes = getSizes(filePath);
    console.log(
      `${dir}/${file}`.padEnd(30) +
      formatBytes(sizes.rawSize).padStart(10) +
      formatBytes(sizes.gzipSize).padStart(10) +
      formatBytes(sizes.brotliSize).padStart(10)
    );
  });
});
