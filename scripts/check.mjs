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
const rules = await read('firestore.rules'), admin = await read('admin.html');
const orders = await read('order-service.js'), orgs = await read('orders.html'), core = await read('order-core.js');
if (!/getAfter\(counterPath\(\)\)/.test(rules) || !/existsAfter\(trackingPath/.test(rules)) fail('firestore.rules does not tie order creation to the atomic counter + tracking write');
if (!/!isSignedIn\(\) && d\.customerId == 'guest'/.test(rules)) fail('firestore.rules does not permit validated guest order creation');
if (/orderNo is string && request\.resource\.data\.orderNo\.size\(\) <= 80/.test(rules)) fail('firestore.rules still accepts arbitrary order numbers');
if (!/orderService\.placeOrder\(/.test(checkout)) fail('checkout does not save orders through the atomic order service');
if (/allocateOrderNumber|setDoc\(doc\(db, 'orders'/.test(checkout)) fail('checkout still uses the old non-atomic order save');
if (!/runTransaction\(db/.test(orders) || !/orderCounters/.test(orders)) fail('order-service.js is missing the transactional counter');
if (!/Import Orders/.test(await read('admin-orders.js')) || !/historical_import/.test(orders)) fail('admin order import workflow missing');
if (/type=\"email\"|trackingEmail|name=\"email\"/.test(orgs.slice(orgs.indexOf('publicTrackingPanel'), orgs.indexOf('</section>', orgs.indexOf('publicTrackingPanel'))))) fail('tracking form must not ask for e-mail');
if (!/Track Your Order/.test(orgs) || !/Enter your Order ID/.test(orgs)) fail('tracking page is missing the Order-ID-only form');
for (const f of ['order-core.js', 'order-service.js', 'courier-slip.js', 'admin-orders.js'])
  if (!existsSync(join(root, f))) fail('missing ' + f);
if (!/FARUKBHAM/.test(core) || !/A One Sweet and Sour, BagalTalav Main Road/.test(core) || !/76982 42215/.test(core)) fail('courier sender details are wrong');
if (/appleLoginBtn|Continue with Apple/.test(await read('login.html'))) fail('login.html still exposes Apple sign-in');
if (/appleSignupBtn|Continue with Apple/.test(await read('signup.html'))) fail('signup.html still exposes Apple sign-in');
if (/if \(!currentUser && !isBuyNowMode\)/.test(checkout)) fail('checkout.html still blocks guest checkout');
if (!/categoryId/.test(await read('product.html'))) fail('product.html is missing category-scoped related products');
if (!/src\/main\.js/.test(await read('index.html'))) fail('index.html is missing the React runtime entry');

if (errors) { console.error(`\n${errors} problem(s) found.`); process.exit(1); }
console.log('✓ All checks passed');
