import { cp, mkdir, readFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Export browser assets only into a checkout of the personal website.
const checkout = process.argv[2];
if (!checkout) throw new Error('Usage: node site/export.mjs /path/to/robin-na.github.io');
const root = resolve(checkout);
const config = await readFile(join(root, '.git/config'), 'utf8');
if (!/robin-na\/robin-na\.github\.io(?:\.git)?\s/.test(config)) {
  throw new Error('Destination must be a checkout of robin-na/robin-na.github.io.');
}
const source = fileURLToPath(new URL('.', import.meta.url));
const destination = join(root, 'projects/behavioral-profiles');
await mkdir(destination, { recursive: true });
for (const name of ['index.html', 'style.css', 'app.js', 'assets']) {
  await cp(join(source, name), join(destination, name), { recursive: true });
}
console.log(`Exported project page to ${destination}`);
