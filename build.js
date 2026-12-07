const fs = require('fs');
const path = require('path');

const rootDir = __dirname;
const outDir = path.join(rootDir, 'public');

const CLIENT_FILES = [
  'index.html',
  'home.html',
  'login.html',
  'directory.html',
  'issues.html',
  'blood.html',
  'jobs.html',
  'admin.html',
  'style.css',
  'app.js',
  'auth.js'
];

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

for (const file of CLIENT_FILES) {
  const src = path.join(rootDir, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(outDir, file));
  }
}

console.log(`Built ${CLIENT_FILES.length} static files into public/`);
