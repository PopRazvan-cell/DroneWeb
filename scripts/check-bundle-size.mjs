import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

const LIMIT_BYTES = 500 * 1024;
const distDir = resolve('dist');
const assetsDir = join(distDir, 'assets');
const indexPath = join(distDir, 'index.html');

if (!existsSync(indexPath) || !existsSync(assetsDir)) {
  console.error('Lipsește build-ul (dist/). Rulează mai întâi `npm run build`.');
  process.exit(1);
}

const html = readFileSync(indexPath, 'utf8');
const entryScripts = [...html.matchAll(/<script[^>]+src="\/assets\/([^"]+\.js)"/g)].map(
  (match) => match[1],
);

if (entryScripts.length === 0) {
  console.error('Nu am găsit niciun script de intrare în dist/index.html.');
  process.exit(1);
}

let failed = false;

for (const file of entryScripts) {
  const content = readFileSync(join(assetsDir, file));
  const gzipBytes = gzipSync(content, { level: 9 }).length;
  const gzipKb = (gzipBytes / 1024).toFixed(2);
  console.log(`${file}: ${gzipKb} kB gzip`);

  if (gzipBytes > LIMIT_BYTES) {
    console.error(`EROARE: ${file} depășește limita de 500 kB gzip (${gzipKb} kB).`);
    failed = true;
  }
}

if (failed) {
  process.exit(1);
}

console.log('Bundle principal sub 500 kB gzip: OK');
