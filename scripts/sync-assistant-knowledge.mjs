import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PORTFOLIO } from '../src/data/portfolio.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const backend = path.resolve(root, '../portfolio-assistant-backend');

try {
  await fs.access(path.join(backend, 'package.json'));
} catch {
  console.log('Portfolio data ready; sibling assistant repository is not present.');
  process.exit(0);
}

const outputs = [
  [path.join(backend, 'knowledge/portfolio.json'), JSON.stringify(PORTFOLIO, null, 2) + '\n'],
  [path.join(backend, 'src/services/portfolioKnowledge.shared.js'), '// Generated from morden-portfolio/src/lib/portfolioKnowledge.js. Run npm run sync:assistant in the frontend to update.\n' + await fs.readFile(path.join(root, 'src/lib/portfolioKnowledge.js'), 'utf8')],
];
for (const [filename, content] of outputs) {
  let previous;
  try { previous = await fs.readFile(filename, 'utf8'); } catch { /* First generation. */ }
  if (previous === content) continue;
  const temporary = filename + '.tmp';
  await fs.writeFile(temporary, content);
  await fs.rename(temporary, filename);
}
console.log(`Assistant knowledge synced: ${PORTFOLIO.projects.length} projects, ${PORTFOLIO.certifications.length} certifications, and confirmed profile facts.`);
