const fs = require('fs');
const path = require('path');
const { minify } = require('terser');
const CleanCSS = require('clean-css');

async function minifyFiles() {
  const jsDir = path.join(__dirname, 'js');
  const cssDir = path.join(__dirname, 'styles');

  // Minify JS
  if (fs.existsSync(jsDir)) {
    const jsFiles = fs.readdirSync(jsDir).filter(f => f.endsWith('.js'));
    for (const file of jsFiles) {
      const filePath = path.join(jsDir, file);
      const code = fs.readFileSync(filePath, 'utf8');
      try {
        const result = await minify(code);
        fs.writeFileSync(filePath, result.code, 'utf8');
        console.log(`Minified JS: ${file}`);
      } catch (e) {
        console.error(`Error minifying ${file}:`, e);
      }
    }
  }

  // Minify CSS
  if (fs.existsSync(cssDir)) {
    const cssFiles = fs.readdirSync(cssDir).filter(f => f.endsWith('.css'));
    const cleaner = new CleanCSS({ returnPromise: true });
    for (const file of cssFiles) {
      const filePath = path.join(cssDir, file);
      const code = fs.readFileSync(filePath, 'utf8');
      try {
        const result = await cleaner.minify(code);
        fs.writeFileSync(filePath, result.styles, 'utf8');
        console.log(`Minified CSS: ${file}`);
      } catch (e) {
        console.error(`Error minifying ${file}:`, e);
      }
    }
  }
}

minifyFiles();
