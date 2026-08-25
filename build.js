const fs = require('fs-extra');
const path = require('path');
const { minify } = require('terser');
const CleanCSS = require('clean-css');

async function buildProject() {
  const rootDir = __dirname;
  const outDir = path.join(rootDir, 'public');

  console.log('Cleaning output directory...');
  if (fs.existsSync(outDir)) {
    fs.removeSync(outDir);
  }
  fs.mkdirSync(outDir);

  console.log('Copying files to output directory...');
  const excludeList = ['node_modules', '.git', 'public', 'build.js', 'package.json', 'package-lock.json', '.gitignore', 'minify.js', '.env', '.env.example'];
  
  const items = fs.readdirSync(rootDir);
  for (const item of items) {
    if (!excludeList.includes(item)) {
      const src = path.join(rootDir, item);
      const dest = path.join(outDir, item);
      fs.copySync(src, dest);
    }
  }

  console.log('Minifying JS and CSS in output directory...');
  const jsDir = path.join(outDir, 'js');
  const cssDir = path.join(outDir, 'styles');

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

  console.log('Build completed successfully!');
}

buildProject();
