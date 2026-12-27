import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
// Fișierul worker-ului MSW nu are ce căuta în build-ul de producție.
const FORBIDDEN_FILENAME_PATTERNS = [/mockServiceWorker/i];
// Codul bibliotecii MSW conține „msw”; în main.tsx rămâne doar șirul de dezînregistrare a worker-ului.
const FORBIDDEN_CONTENT_PATTERNS = [/\bmsw\b/i];

if (!existsSync(distDir)) {
  console.error('Lipsește build-ul (dist/). Rulează mai întâi `npm run build`.');
  process.exit(1);
}

function listFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(dir, entry.name);
    return entry.isDirectory() ? listFiles(fullPath) : [fullPath];
  });
}

const offenders = [];

for (const file of listFiles(distDir)) {
  const relativePath = path.relative(distDir, file);

  if (FORBIDDEN_FILENAME_PATTERNS.some((pattern) => pattern.test(relativePath))) {
    offenders.push(`${relativePath} (nume fișier)`);
    continue;
  }

  if (/\.(js|mjs|html|css|json|map)$/i.test(file)) {
    const content = readFileSync(file, 'utf8');
    if (FORBIDDEN_CONTENT_PATTERNS.some((pattern) => pattern.test(content))) {
      offenders.push(`${relativePath} (conținut)`);
    }
  }
}

if (offenders.length > 0) {
  console.error('Build-ul de producție conține cod MSW:');
  for (const offender of offenders) {
    console.error(`  - ${offender}`);
  }
  process.exit(1);
}

console.log('Build-ul de producție nu conține MSW: OK');
