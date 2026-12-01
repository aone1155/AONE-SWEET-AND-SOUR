// Production build: copies the static site into dist/ (no bundling – the site is plain HTML/JS using Firebase CDN modules).
import { cp, rm, mkdir, readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const dist = join(root, 'dist');
const exclude = new Set(['node_modules', 'dist', 'tests', 'scripts', '.git', 'package.json', 'package-lock.json', '.gitignore']);
const excludeExt = ['.md', '.zip'];

await rm(dist, { recursive: true, force: true });
await mkdir(dist);
let n = 0;
for (const f of await readdir(root)) {
  if (exclude.has(f) || excludeExt.some(e => f.endsWith(e)) || f === 'DEPLOYMENT_NOTES.txt') continue;
  await cp(join(root, f), join(dist, f), { recursive: true }); n++;
}
console.log(`✓ Build complete: ${n} files/folders copied to dist/  (deploy the dist folder)`);
