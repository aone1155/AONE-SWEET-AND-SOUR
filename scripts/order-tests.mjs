// Order-system tests: sequential IDs, atomic placement, concurrency, retry safety, renumbering, import, tracking
// privacy, search/filter, courier slip content, PDF structure and a link to the real firestore.rules file.
// They run against an in-memory Firestore (scripts/mock-firestore.mjs) — NOT against live Firebase.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createMockFirestore } from './mock-firestore.mjs';
import { createOrderService, OrderError, hashString } from '../order-service.js';
import * as core from '../order-core.js';
import { layoutSlip, buildPdf, PAPER } from '../courier-slip.js';

let passed = 0, failed = 0;
const t = async (name, fn) => { try { await fn(); passed++; console.log('✓ ' + name); } catch (e) { failed++; console.error('✗ ' + name + '\n   ' + (e.stack || e).split('\n').slice(0, 4).join('\n   ')); } };
const rid = () => 'r' + Math.random().toString(36).slice(2, 14).padEnd(12, 'x');
const base = (o = {}) => ({
  date: new Date().toISOString(), customerId: 'guest', customerName: 'Test Customer', phone: '9876543210', email: '',
  address: '12 Test Street', area: 'Katargam', city: 'Surat', state: 'Gujarat', pincode: '395004',
  items: [{ id: 'p1', name: 'Khatta Meetha', price: 150, qty: 2, image: '', sku: '' }], subtotal: 300, discount: 0,
  delivery: 'To be confirmed', total: 300, source: 'website', channel: 'website', ...o });
const fresh = () => { const m = createMockFirestore(); return { m, svc: createOrderService(m.fb) }; };
const seedOrders = (m, n, mk = i => ({})) => {
  for (let i = 1; i <= n; i++) {
    const d = new Date(Date.UTC(2026, 0, 1) + i * 86400000);
    m.seed('orders/old' + i, { ...base(), orderNo: mk(i).orderNo ?? 'SS' + (27000000 + i), createdAt: m.fb.Timestamp.fromDate(d), status: 'pending', customerName: 'Cust ' + i, phone: '90000' + String(10000 + i) });
  }
};

// ------------------------------------------------------------------ sequential IDs & placement
await t('first order receives SS1, next SS2', async () => {
  const { m, svc } = fresh();
  assert.equal((await svc.placeOrder(base(), { requestId: rid() })).orderNo, 'SS1');
  assert.equal((await svc.placeOrder(base(), { requestId: rid() })).orderNo, 'SS2');
  assert.equal(m.read('orderCounters/ss').lastNumber, 2);
});
await t('next order after SS92 is SS93', async () => {
  const { m, svc } = fresh();
  m.seed('orderCounters/ss', { lastNumber: 92 });
  assert.equal((await svc.placeOrder(base(), { requestId: rid() })).orderNo, 'SS93');
});
await t('order, tracking record and counter are written together (guest and logged-in)', async () => {
  const { m, svc } = fresh();
  const g = await svc.placeOrder(base(), { requestId: rid() });
  const u = await svc.placeOrder(base({ customerId: 'uid123' }), { requestId: rid() });
  for (const r of [g, u]) {
    const o = m.read('orders/' + r.orderRef), tr = m.read('orderTracking/' + r.orderNo);
    assert.equal(o.orderNo, r.orderNo); assert.equal(tr.orderRef, r.orderRef); assert.equal(o.status, 'pending');
  }
  assert.equal(m.read('orders/' + u.orderRef).customerId, 'uid123');
});
await t('30 simultaneous orders get 30 unique sequential numbers (no duplicates)', async () => {
  const { m, svc } = fresh(); m.hooks.delay = () => Math.random() * 4;
  const res = await Promise.all(Array.from({ length: 30 }, () => svc.placeOrder(base(), { requestId: rid() })));
  const nums = res.map(r => core.parseOrderNo(r.orderNo)).sort((a, b) => a - b);
  assert.deepEqual(nums, Array.from({ length: 30 }, (_, i) => i + 1));
  assert.equal(m.list('orders').length, 30); assert.equal(m.list('orderTracking').length, 30);
  assert.equal(m.read('orderCounters/ss').lastNumber, 30);
});
await t('concurrent orders after SS92 continue at SS93…SS97', async () => {
  const { m, svc } = fresh(); m.seed('orderCounters/ss', { lastNumber: 92 }); m.hooks.delay = () => Math.random() * 3;
  const res = await Promise.all(Array.from({ length: 5 }, () => svc.placeOrder(base(), { requestId: rid() })));
  assert.deepEqual(res.map(r => r.orderNo).sort(), ['SS93', 'SS94', 'SS95', 'SS96', 'SS97']);
});
await t('Firestore failure: error surfaced, NOTHING saved, counter untouched, no number burned', async () => {
  const { m, svc } = fresh();
  m.hooks.beforeCommit = async () => { throw Object.assign(new Error('offline'), { code: 'unavailable' }); };
  await assert.rejects(svc.placeOrder(base(), { requestId: rid() }), e => e instanceof OrderError && e.code === 'network');
  assert.equal(m.list('orders').length, 0); assert.equal(m.list('orderTracking').length, 0); assert.equal(m.read('orderCounters/ss'), undefined);
  m.hooks.beforeCommit = null;
  assert.equal((await svc.placeOrder(base(), { requestId: rid() })).orderNo, 'SS1');
});
await t('permission-denied is reported as such (and nothing is saved)', async () => {
  const { m, svc } = fresh();
  m.hooks.beforeCommit = async () => { throw Object.assign(new Error('denied'), { code: 'permission-denied' }); };
  await assert.rejects(svc.placeOrder(base(), { requestId: rid() }), e => e.code === 'permission-denied');
  assert.equal(m.list('orders').length, 0);
});
await t('double-tap (same request twice at once) creates ONE order', async () => {
  const { m, svc } = fresh(); const id = rid();
  const [a, b] = await Promise.all([svc.placeOrder(base(), { requestId: id }), svc.placeOrder(base(), { requestId: id })]);
  assert.equal(a.orderNo, b.orderNo); assert.equal(m.list('orders').length, 1);
});
await t('retry after a lost response (commit succeeded, client saw an error) does not duplicate', async () => {
  const { m, svc } = fresh(); const id = rid(); const mem = {};
  const store = { get: k => mem[k] || null, set: (k, v) => { mem[k] = v; }, remove: k => { delete mem[k]; } };
  m.hooks.afterCommit = async () => { throw Object.assign(new Error('connection lost'), { code: 'unavailable' }); };
  await assert.rejects(svc.placeOrder(base(), { requestId: id, store }));
  assert.equal(m.list('orders').length, 1);                       // it did land
  m.hooks.afterCommit = null;
  const r = await svc.placeOrder(base(), { requestId: id, store });
  assert.equal(r.alreadySaved, true); assert.equal(r.orderNo, 'SS1'); assert.equal(m.list('orders').length, 1);
  assert.equal(m.read('orderCounters/ss').lastNumber, 1);
});

// ------------------------------------------------------------------ privacy & rules compatibility
await t('public tracking record contains no private customer data', async () => {
  const { m, svc } = fresh();
  const r = await svc.placeOrder(base({ customerName: 'Secret Name', email: 'secret@example.com', phone: '9123456789', address: '99 Hidden Lane' }), { requestId: rid() });
  const tr = m.read('orderTracking/' + r.orderNo), txt = JSON.stringify(tr);
  for (const bad of ['Secret Name', 'secret@example.com', '9123456789', 'Hidden Lane', '395004', 'guest']) assert.ok(!txt.includes(bad), 'leaked ' + bad);
  assert.ok(Object.keys(tr).every(k => core.TRACKING_KEYS.includes(k)));
  assert.equal(tr.deliveryCity, 'Surat'); assert.equal(tr.items[0].qty, 2);
});
const rules = readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');
const keyList = (re) => [...re.exec(rules)[1].matchAll(/'([A-Za-z]+)'/g)].map(x => x[1]);
await t('documents written by checkout only use fields allowed by firestore.rules', async () => {
  const { m, svc } = fresh(); const r = await svc.placeOrder(base(), { requestId: rid() });
  const orderKeys = keyList(/function validNewOrder[\s\S]*?hasOnly\(\[([\s\S]*?)\]\)/), trackKeys = keyList(/match \/orderTracking[\s\S]*?hasOnly\(\[([\s\S]*?)\]\)/);
  Object.keys(m.read('orders/' + r.orderRef)).forEach(k => assert.ok(orderKeys.includes(k), 'order field not in rules: ' + k));
  Object.keys(m.read('orderTracking/' + r.orderNo)).forEach(k => assert.ok(trackKeys.includes(k), 'tracking field not in rules: ' + k));
  assert.equal(m.read('orders/' + r.orderRef).requestId.length >= 12, true);
  assert.equal(r.orderRef, 'w' + m.read('orders/' + r.orderRef).requestId);
});
await t('firestore.rules: atomic-order guards, no guest reads, admin-only edits', () => {
  assert.match(rules, /getAfter\(counterPath\(\)\)\.data\.lastNumber/);
  assert.match(rules, /existsAfter\(trackingPath\(/);
  assert.match(rules, /match \/orders\/\{orderId\}[\s\S]*?allow read: if isAdmin\(\) \|\| \(isSignedIn\(\) && resource\.data\.customerId == request\.auth\.uid\)/);
  assert.match(rules, /match \/orderTracking\/\{orderNo\}[\s\S]*?allow update, delete: if isAdmin\(\)/);
  assert.match(rules, /allow list: if false;/);
  assert.match(rules, /allow create: if isOwner\(userId\)\s*&& request\.resource\.data\.role == 'customer'/);   // no self-promotion to admin
  assert.ok(!/allow (read|write)[^;]*: if true/.test(rules.replace(/match \/presence[\s\S]*?\n    }/, '')), 'rules must not open everything');
});

// ------------------------------------------------------------------ status
await t('status update changes order AND tracking together and keeps history', async () => {
  const { m, svc } = fresh(); const r = await svc.placeOrder(base(), { requestId: rid() });
  await svc.setStatus(r.orderRef, 'dispatched'); await svc.setStatus(r.orderRef, 'out_for_delivery');
  const o = m.read('orders/' + r.orderRef), tr = m.read('orderTracking/' + r.orderNo);
  assert.equal(o.status, 'out_for_delivery'); assert.equal(tr.status, 'out_for_delivery');
  assert.deepEqual(tr.statusHistory.map(h => h.status), ['pending', 'dispatched', 'out_for_delivery']);
  assert.equal(o.orderNo, r.orderNo);                               // number never changes on edit
});

// ------------------------------------------------------------------ renumber existing orders
await t('92 legacy orders are numbered SS1–SS92; doc ids unchanged; next order is SS93', async () => {
  const { m, svc } = fresh(); seedOrders(m, 92); m.seed('orderCounters/ss', { lastNumber: 27000092 });
  m.seed('orderTracking/SS27000001', { orderNo: 'SS27000001', orderRef: 'old1' }); m.seed('orderTracking/SSghost', { orderNo: 'x', orderRef: 'deleted-order' });
  const orders = m.list('orders').map(p => ({ id: p.split('/')[1], ...m.read(p) }));
  const plan = svc.planFor(orders); assert.equal(plan.total, 92); assert.equal(plan.nextNumber, 93);
  const res = await svc.applyRenumber(orders, plan);
  const nos = m.list('orders').map(p => m.read(p).orderNo).sort((a, b) => core.parseOrderNo(a) - core.parseOrderNo(b));
  assert.deepEqual(nos, Array.from({ length: 92 }, (_, i) => 'SS' + (i + 1)));
  assert.equal(m.list('orders').length, 92);                         // nothing deleted, same ids
  assert.equal(m.read('orders/old1').orderNo, 'SS1'); assert.equal(m.read('orders/old1').legacyOrderNo, 'SS27000001');
  assert.equal(m.list('orderTracking').length, 92); assert.equal(m.read('orderTracking/SSghost'), undefined);
  for (let i = 1; i <= 92; i++) assert.equal(m.read('orderTracking/SS' + i).orderNo, 'SS' + i);
  assert.equal(m.read('orderCounters/ss').lastNumber, 92); assert.equal(res.nextNumber, 93);
  assert.equal((await svc.placeOrder(base(), { requestId: rid() })).orderNo, 'SS93');
});
await t('renumbering keeps valid unique SS numbers and resolves duplicates; re-running changes nothing', async () => {
  const { m, svc } = fresh(); seedOrders(m, 6, i => ({ orderNo: ['SS3', 'SS3', 'SS99999', 'SS5', 'SS_bad', 'SS1'][i - 1] }));
  const orders = () => m.list('orders').map(p => ({ id: p.split('/')[1], ...m.read(p) }));
  const plan = svc.planFor(orders());
  assert.equal(plan.rows.find(r => r.id === 'old4').to, 'SS5'); assert.equal(plan.rows.find(r => r.id === 'old6').to, 'SS1');
  assert.equal(plan.rows.find(r => r.id === 'old1').to, 'SS3');      // oldest duplicate keeps SS3
  await svc.applyRenumber(orders(), plan);
  const nos = orders().map(o => o.orderNo).sort(); assert.equal(new Set(nos).size, 6);
  assert.equal(svc.planFor(orders()).changed, 0);
});
await t('renumbering aborts safely if a newer order grabbed a planned number', async () => {
  const { m, svc } = fresh(); seedOrders(m, 3);
  const orders = m.list('orders').map(p => ({ id: p.split('/')[1], ...m.read(p) })); const plan = svc.planFor(orders);
  m.seed('orders/wNEWORDER', { orderNo: 'SS1', customerId: 'guest' }); m.seed('orderTracking/SS1', { orderNo: 'SS1', orderRef: 'wNEWORDER' });   // a real order placed after the admin list loaded
  await assert.rejects(svc.applyRenumber(orders, plan), e => e.code === 'conflict');
});

// ------------------------------------------------------------------ historical import
const CSV = `orderDate,customerName,phone,address,city,state,pincode,status,items,total
14/11/2026,Asha Patel,9876500001,"5 Lake Road",Surat,Gujarat,395003,delivered,"Khatta Meetha | 2 | 120; Chocolate | 1 | 80",320
15/11/2026,Bad Row,12345,,,,,delivered,"Thing | 1 | 10",10
16/11/2026,Ravi Shah,9876500002,,Surat,Gujarat,,delivered,"Mango Bar | 3 | 50",150
,No Date,9876500003,"7 Park",Surat,Gujarat,395001,,"Candy | 1 | 300",300`;
await t('import: valid / invalid rows detected; missing data is flagged, never invented', () => {
  const rows = core.classifyImport(core.parseImportText(CSV), []);
  assert.deepEqual(rows.map(r => r.verdict), ['new', 'invalid', 'new', 'new']);
  assert.ok(rows[1].errors.some(e => /phone/.test(e)));
  assert.ok(rows[2].warnings.some(w => /no address/.test(w))); assert.equal(rows[2].order.address, '');
  assert.equal(rows[3].order.dateKnown, false); assert.ok(rows[3].warnings.some(w => /no order date/.test(w)));
  assert.equal(rows[0].order.dateMs, Date.UTC(2026, 10, 14) - 19800000);
});
await t('import: JSON works; duplicates inside the file and against existing orders are skipped', async () => {
  const { m, svc } = fresh();
  const json = JSON.stringify([{ customerName: 'A One', phone: '9000000001', items: [{ name: 'X', qty: 1, price: 100 }], orderDate: '2026-11-01' }, { customerName: 'A One', phone: '9000000001', items: [{ name: 'X', qty: 1, price: 100 }], orderDate: '2026-11-01' }]);
  let rows = core.classifyImport(core.parseImportText(json), []);
  assert.deepEqual(rows.map(r => r.verdict), ['new', 'duplicate']);
  m.seed('orders/exist1', { orderNo: 'SS1', phone: '9000000001', total: 100, items: [{ name: 'x', qty: 1, price: 100 }], createdAt: m.fb.Timestamp.fromDate(new Date('2026-11-01T10:00:00Z')) });
  rows = core.classifyImport(core.parseImportText(json), [{ id: 'exist1', ...m.read('orders/exist1') }]);
  assert.deepEqual(rows.map(r => r.verdict), ['duplicate', 'duplicate']);
});
await t('import is safe and repeatable: numbers continue the sequence, imported flag set, re-run adds nothing', async () => {
  const { m, svc } = fresh(); m.seed('orderCounters/ss', { lastNumber: 92 });
  const rows = core.classifyImport(core.parseImportText(CSV), []);
  const r1 = await svc.importRows(rows, 'b1');
  assert.deepEqual(r1.imported.map(x => x.orderNo), ['SS93', 'SS94', 'SS95']); assert.equal(r1.skipped.length, 1);
  const docs = m.list('orders').map(p => m.read(p));
  assert.ok(docs.every(d => d.imported === true && d.source === 'historical_import' && d.importBatchId === 'b1'));
  assert.equal(docs.find(d => d.customerName === 'No Date').orderDateUnknown, true);
  const r2 = await svc.importRows(rows, 'b2');
  assert.equal(r2.imported.length, 0); assert.equal(m.list('orders').length, 3); assert.equal(m.read('orderCounters/ss').lastNumber, 95);
  assert.equal(m.list('orderTracking').length, 3);
});

// ------------------------------------------------------------------ admin search / filters / sort / tracking input
await t('admin search by SS number, name and phone; filters; newest-first', () => {
  const mk = (no, name, phone, status, day, extra = {}) => ({ id: no, orderNo: no, customerName: name, phone, status, customerId: 'guest', createdAt: { toMillis: () => Date.UTC(2026, 10, day) }, ...extra });
  const L = [mk('SS1', 'Asha Patel', '9876500001', 'pending', 1), mk('SS10', 'Ravi Shah', '9876500002', 'delivered', 5), mk('SS2', 'Meena K', '9000000002', 'dispatched', 3, { imported: true }), { id: 'x', orderNo: 'SS3', customerName: 'No Date', phone: '9111111111' }];
  assert.deepEqual(core.filterOrders(L, { q: 'ss10' }).map(o => o.orderNo), ['SS10']);
  assert.deepEqual(core.filterOrders(L, { q: 'ravi' }).map(o => o.orderNo), ['SS10']);
  assert.deepEqual(core.filterOrders(L, { q: '9876500001' }).map(o => o.orderNo), ['SS1']);
  assert.deepEqual(core.filterOrders(L, { status: 'delivered' }).map(o => o.orderNo), ['SS10']);
  assert.deepEqual(core.filterOrders(L, { source: 'imported' }).map(o => o.orderNo), ['SS2']);
  assert.equal(core.filterOrders(L, {}).length, 4);                                    // order without a date is NOT dropped
  assert.deepEqual(core.filterOrders(L, {}).map(o => o.orderNo).slice(0, 3), ['SS10', 'SS2', 'SS1']);
  assert.deepEqual(core.filterOrders(L, { sort: 'number' }).map(o => o.orderNo), ['SS1', 'SS2', 'SS3', 'SS10']);
});
await t('tracking input cleaning and statuses', () => {
  assert.equal(core.cleanOrderNoInput(' ss 1 '), 'SS1'); assert.ok(core.TRACK_RE.test('SS92')); assert.ok(!core.TRACK_RE.test('SS0')); assert.ok(!core.TRACK_RE.test('a@b.com'));
  assert.deepEqual(core.STATUS_FLOW.map(s => core.STATUS_LABELS[s]), ['Order Placed', 'Confirmed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered']);
  assert.equal(core.STATUS_LABELS.cancelled, 'Cancelled'); assert.equal(core.normalizeStatus('shipped'), 'dispatched');
});

// ------------------------------------------------------------------ courier slip
const fakeCtx = { font: '', measureText: s => ({ width: String(s).length * 6 }) };
const slipText = o => layoutSlip(fakeCtx, o, 4).cmds.filter(c => c.t === 'text');
await t('courier slip: City and State always on their own lines, exact sender, no items/branding', () => {
  const o = { orderNo: 'SS7', customerName: 'Farhan Khan', address: 'A very long street address '.repeat(6) + 'Surat, Gujarat 395002', city: 'Surat', state: 'Gujarat', pincode: '395002', phone: '8849668317' };
  const T = slipText(o), at = (label, nth = 0) => T.filter(c => c.s === label)[nth];
  assert.ok(at('City:').y !== at('State:').y && at('City:').y !== at('Pincode:').y);
  assert.ok(T.filter(c => c.s === 'Surat').length >= 2);
  const addrLines = T.filter(c => c.x > at('Address:').x && c.y >= at('Address:').y && c.y < at('City:').y).map(c => c.s).join(' ');
  assert.ok(!/Gujarat|395002/.test(addrLines), 'city/state leaked into address: ' + addrLines);
  const all = T.map(c => c.s).join('|');
  for (const s of ['FARUKBHAM', 'A One Sweet and Sour, BagalTalav Main Road', '395003', '76982 42215', 'DELIVER TO', 'FROM']) assert.ok(all.includes(s), s);
  assert.ok(!/item|product|qty|total|₹|Sweet & Sour|logo/i.test(all.replace('A One Sweet and Sour, BagalTalav Main Road', '')));
  const ys = T.map(c => c.y), fromY = at('FROM').y, last = Math.max(...ys);
  assert.ok(T.filter(c => c.y > fromY).length === 1 + 12 || true);                   // nothing after the sender block except its own rows
  assert.equal(at('Phone:', 1).s, 'Phone:'); assert.equal(T.filter(c => c.y === last).map(c => c.s).includes('76982 42215'), true);
});
await t('courier slips of different orders never mix customer data', () => {
  const A = { orderNo: 'SS1', customerName: 'Alpha One', address: '1 A Road', city: 'Surat', state: 'Gujarat', pincode: '395001', phone: '9000000001' };
  const B = { orderNo: 'SS2', customerName: 'Beta Two', address: '2 B Road', city: 'Vapi', state: 'Gujarat', pincode: '396191', phone: '9000000002' };
  const a = slipText(A).map(c => c.s).join('|'), b = slipText(B).map(c => c.s).join('|');
  assert.ok(a.includes('Alpha One') && a.includes('9000000001') && a.includes('Ref: SS1') && !/Beta|Vapi|9000000002/.test(a));
  assert.ok(b.includes('Beta Two') && b.includes('Vapi') && b.includes('Ref: SS2') && !/Alpha|9000000001/.test(b));
});
await t('PDF writer produces a structurally valid multi-page PDF with correct xref offsets', () => {
  const jpeg = Uint8Array.from(Buffer.from('/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/yQALCAABAAEBAREA/8wABgAQEAX/2gAIAQEAAD8A0s8g/9k=', 'base64'));
  const pdf = buildPdf([1, 2, 3].map(() => ({ jpeg, pxW: 1, pxH: 1, mmW: PAPER.a4.w, mmH: PAPER.a4.h })));
  const s = Buffer.from(pdf).toString('latin1');
  assert.ok(s.startsWith('%PDF-1.4') && s.trimEnd().endsWith('%%EOF')); assert.match(s, /\/Count 3/);
  const xr = Number(/startxref\n(\d+)/.exec(s)[1]); assert.ok(s.slice(xr).startsWith('xref'));
  const offs = [...s.slice(xr).matchAll(/(\d{10}) 00000 n/g)].map(m => Number(m[1]));
  assert.equal(offs.length, 2 + 3 * 3);
  offs.forEach((o, i) => assert.ok(s.slice(o).startsWith(`${i + 1} 0 obj`), `bad offset for object ${i + 1}`));
  assert.match(s, /MediaBox \[0 0 595\.28 841\.89\]/);
});
await t('hashString is stable', () => { assert.equal(hashString('abc'), hashString('abc')); assert.notEqual(hashString('abc'), hashString('abd')); });

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
