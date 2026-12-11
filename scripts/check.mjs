// Pre-build safety checks: JS syntax (files + inline scripts), local asset references, and key business rules.
import { readdir, readFile } from 'node:fs/promises';
import { join, resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { writeFileSync, mkdtempSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const skip = new Set(['node_modules', 'dist', 'tests', 'scripts', '.git']);
let errors = 0;
const fail = m => { errors++; console.error('✗ ' + m); };

const files = (await readdir(root)).filter(f => !skip.has(f));
const tmp = mkdtempSync(join(tmpdir(), 'ss-'));
function syntax(code, label, module) {
  const f = join(tmp, Math.random().toString(36).slice(2) + (module ? '.mjs' : '.js'));
  writeFileSync(f, code);
  try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }); }
  catch (e) { fail(`Syntax error in ${label}: ${String(e.stderr).split('\n').slice(0, 4).join(' | ')}`); }
}
for (const f of files) {
  const ext = extname(f), src = await readFile(join(root, f), 'utf8').catch(() => null);
  if (src == null) continue;
  if (ext === '.js') syntax(src, f, /^\s*(import|export)\s/m.test(src));
  if (ext === '.html') {
    let m, n = 0;
    const rx = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
    while ((m = rx.exec(src))) {
      n++;
      const attrs = m[1], body = m[2];
      if (/\bsrc=/.test(attrs) || /application\/(ld\+json)|importmap/.test(attrs) || !body.trim()) continue;
      syntax(body, `${f} inline script #${n}`, /type=["']module["']/.test(attrs));
    }
    const refs = [...src.matchAll(/(?:src|href)=["']([^"'#?:]+\.[a-z0-9]+)(?:\?[^"']*)?["']/gi)].map(x => x[1]);
    for (const r of refs) if (!/[${}+]/.test(r) && !r.startsWith('//') && !r.startsWith('http') && !existsSync(join(root, r))) fail(`${f} references missing file: ${r}`);
  }
}

// Business-rule guards
const read = f => readFile(join(root, f), 'utf8');
const cart = await read('cart.html'), checkout = await read('checkout.html'), appjs = await read('app.js');
for (const [n, t] of [['cart.html', cart], ['checkout.html', checkout], ['app.js', appjs]])
  if (/FREE delivery|499/.test(t)) fail(`${n} still contains free-delivery wording/threshold`);
if (!/total >= 250/.test(await read('firestore.rules'))) fail('firestore.rules is missing the ₹250 minimum');
if (/appleLoginBtn|Continue with Apple/.test(await read('login.html'))) fail('login.html still exposes Apple sign-in');
if (/appleSignupBtn|Continue with Apple/.test(await read('signup.html'))) fail('signup.html still exposes Apple sign-in');
if (/if \(!currentUser && !isBuyNowMode\)/.test(checkout)) fail('checkout.html still blocks guest checkout');
if (!/categoryId/.test(await read('product.html'))) fail('product.html is missing category-scoped related products');
if (!/src\/main\.js/.test(await read('index.html'))) fail('index.html is missing the React runtime entry');

if (errors) { console.error(`\n${errors} problem(s) found.`); process.exit(1); }
console.log('✓ All checks passed');
