/* order-core.js — pure order logic (no Firebase, no DOM).
   Used by checkout, Admin Panel, tracking, courier slips and the Node test-suite.
   Keep this file free of imports so it runs in browsers and in `npm test`. */

// ---------------------------------------------------------------- statuses
export const STATUS_FLOW = ['pending', 'confirmed', 'processing', 'dispatched', 'out_for_delivery', 'delivered'];
export const ALL_STATUSES = [...STATUS_FLOW, 'cancelled'];
export const STATUS_LABELS = {
  pending: 'Order Placed',
  confirmed: 'Confirmed',
  processing: 'Processing',
  dispatched: 'Shipped',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled'
};
export const STATUS_TEXT = {
  pending: 'We have received your order and will confirm it shortly.',
  confirmed: 'Your order is confirmed. We are getting it ready.',
  processing: 'Your order is being prepared.',
  dispatched: 'Your order has been shipped and is on its way.',
  out_for_delivery: 'Your order is out for delivery today.',
  delivered: 'Your order has been delivered. Thank you for shopping with us!',
  cancelled: 'Your order has been cancelled. Please message us if you have any questions.'
};
export const PAYMENT_STATUSES = ['pending', 'paid', 'cod'];
export const PAYMENT_LABELS = { pending: 'Payment pending', paid: 'Paid', cod: 'Cash on delivery' };

export function normalizeStatus(s) {
  const v = String(s || 'pending').trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (v === 'shipped') return 'dispatched';
  if (v === 'placed' || v === 'order_placed') return 'pending';
  return ALL_STATUSES.includes(v) ? v : 'pending';
}

// ---------------------------------------------------------------- dates
export function toMillis(v) {
  if (v == null || v === '') return 0;
  if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
  if (typeof v.toMillis === 'function') { try { return v.toMillis(); } catch { /* fall through */ } }
  if (typeof v.toDate === 'function') { try { return v.toDate().getTime(); } catch { /* fall through */ } }
  if (typeof v === 'object' && typeof v.seconds === 'number') return v.seconds * 1000 + Math.floor((v.nanoseconds || 0) / 1e6);
  const t = new Date(v).getTime();
  return Number.isFinite(t) ? t : 0;
}
export function orderMillis(o) { return toMillis(o && o.createdAt) || toMillis(o && o.date) || 0; }
export function formatDate(ms, withTime = false) {
  if (!ms) return '—';
  const d = new Date(ms);
  const opts = withTime
    ? { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }
    : { day: '2-digit', month: 'short', year: 'numeric' };
  return d.toLocaleString('en-IN', opts);
}

// ---------------------------------------------------------------- order numbers
export const SEQ_RE = /^SS[1-9][0-9]{0,5}$/;          // SS1 … SS999999 are "sequential" numbers
export const TRACK_RE = /^SS[1-9][0-9]*$/;             // anything a customer may type
export const formatOrderNo = n => 'SS' + Math.floor(Number(n));
export function parseOrderNo(s) {
  const m = /^SS([1-9][0-9]*)$/.exec(String(s || '').trim().toUpperCase());
  return m ? Number(m[1]) : null;
}
export function cleanOrderNoInput(s) {
  return String(s || '').trim().toUpperCase().replace(/[\s#\-_]/g, '');
}

/* Build the renumbering plan for existing orders.
   - Valid unique SS numbers that fit inside 1..N are PRESERVED (customers may already hold them).
   - Duplicates: the oldest order keeps the number, the others are reassigned.
   - Every other order receives the smallest unused number, oldest order first.
   The result is a permutation of SS1..SSN, so the next new order is SS(N+1). */
export function planRenumber(orders) {
  const list = orders.map(o => ({ id: o.id, orderNo: String(o.orderNo || '').trim().toUpperCase(), ms: orderMillis(o) }));
  const N = list.length;
  const byAge = (a, b) => (a.ms - b.ms) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  const taken = new Map();                              // number -> order id that keeps it
  [...list].sort(byAge).forEach(o => {
    const n = SEQ_RE.test(o.orderNo) ? parseOrderNo(o.orderNo) : null;
    if (n && n <= N && !taken.has(n)) taken.set(n, o.id);
  });
  const keepers = new Set(taken.values());
  const free = [];
  for (let n = 1; n <= N; n++) if (!taken.has(n)) free.push(n);
  const toAssign = list.filter(o => !keepers.has(o.id)).sort(byAge);
  const assigned = new Map();
  toAssign.forEach((o, i) => assigned.set(o.id, free[i]));
  const rows = list.map(o => {
    const n = keepers.has(o.id) ? parseOrderNo(o.orderNo) : assigned.get(o.id);
    return { id: o.id, from: o.orderNo || '', to: formatOrderNo(n), changed: formatOrderNo(n) !== o.orderNo };
  }).sort((a, b) => parseOrderNo(a.to) - parseOrderNo(b.to));
  return { rows, total: N, changed: rows.filter(r => r.changed).length, nextNumber: N + 1 };
}

// ---------------------------------------------------------------- safe public tracking record
const clip = (v, n) => String(v == null ? '' : v).slice(0, n);
export const TRACKING_KEYS = ['orderNo', 'orderRef', 'status', 'createdAt', 'updatedAt', 'total', 'items',
  'paymentStatus', 'deliveryCity', 'deliveryState', 'statusHistory'];

/* The ONLY data that is publicly readable. No name, phone, e-mail, street address, pincode or user id. */
export function buildTrackingRecord(order, orderRef, nowIso = new Date().toISOString()) {
  const status = normalizeStatus(order.status);
  const created = orderMillis(order);
  const createdIso = created ? new Date(created).toISOString() : nowIso;
  const rec = {
    orderNo: String(order.orderNo).trim().toUpperCase(),
    orderRef: String(orderRef),
    status,
    createdAt: createdIso,
    updatedAt: nowIso,
    total: Number(order.total) || 0,
    items: (order.items || []).slice(0, 50).map(i => ({
      name: clip(i.name || 'Product', 120),
      qty: Math.max(1, Math.floor(Number(i.qty) || 1)),
      price: Number(i.price) || 0
    })),
    deliveryCity: clip(order.city, 60),
    deliveryState: clip(order.state, 60),
    statusHistory: Array.isArray(order.statusHistory) && order.statusHistory.length
      ? order.statusHistory.slice(-30).map(h => ({ status: normalizeStatus(h.status), at: clip(h.at, 40) }))
      : [{ status, at: createdIso }]
  };
  if (order.paymentStatus && PAYMENT_STATUSES.includes(order.paymentStatus)) rec.paymentStatus = order.paymentStatus;
  return rec;
}

// ---------------------------------------------------------------- admin list helpers
export function orderSource(o) {
  if (o.imported || o.source === 'historical_import' || o.source === 'whatsapp_manual_import' || o.channel === 'whatsapp') return 'imported';
  if (o.customerId === 'guest') return 'guest';
  return 'customer';
}
export function filterOrders(orders, { q = '', status = 'all', source = 'all', sort = 'newest' } = {}) {
  const needle = String(q || '').trim().toLowerCase();
  const digits = needle.replace(/\D/g, '');
  let out = orders.filter(o => {
    if (status !== 'all' && normalizeStatus(o.status) !== status) return false;
    if (source !== 'all' && orderSource(o) !== source) return false;
    if (!needle) return true;
    const no = String(o.orderNo || '').toLowerCase();
    const legacy = String(o.legacyOrderNo || '').toLowerCase();
    const name = String(o.customerName || o.customer || '').toLowerCase();
    const phone = String(o.phone || '').replace(/\D/g, '');
    return no === needle || no.includes(needle) || legacy.includes(needle) || name.includes(needle) ||
      (digits.length >= 3 && phone.includes(digits));
  });
  out = out.slice().sort((a, b) => {
    const d = orderMillis(b) - orderMillis(a);
    if (sort === 'oldest') return -d || cmpNo(a, b);
    if (sort === 'number') return cmpNo(a, b);
    return d || cmpNo(b, a);
  });
  return out;
}
function cmpNo(a, b) {
  const x = parseOrderNo(a.orderNo) ?? Infinity, y = parseOrderNo(b.orderNo) ?? Infinity;
  return x - y;
}

// ---------------------------------------------------------------- courier slip data
function stripTail(address, parts) {
  let s = String(address || '').trim();
  let changed = true;
  while (changed && s) {
    changed = false;
    for (const p of parts) {
      if (!p) continue;
      const re = new RegExp('[\\s,\\-–]*\\b' + String(p).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*[.,]?\\s*$', 'i');
      const next = s.replace(re, '').trim();
      if (next !== s && next) { s = next; changed = true; }
    }
  }
  return s.replace(/[\s,]+$/, '');
}
export const SENDER = Object.freeze({
  name: 'FARUKBHAM',
  address: 'A One Sweet and Sour, BagalTalav Main Road',
  pincode: '395003',
  city: 'Surat',
  state: 'Gujarat',
  phone: '76982 42215'
});
/* City and State are returned as separate fields so the slip always prints them on their own lines. */
export function deliverTo(order) {
  const city = String(order.city || '').trim();
  const state = String(order.state || '').trim();
  const pin = String(order.pincode || '').trim();
  const street = stripTail(order.address, [pin, state, city]);
  const area = String(order.area || '').trim();
  const address = [street, area && !street.toLowerCase().includes(area.toLowerCase()) ? area : ''].filter(Boolean).join(', ');
  return {
    name: String(order.customerName || order.customer || '').trim() || '—',
    address: address || '—',
    city: city || '—',
    state: state || '—',
    pincode: pin || '—',
    phone: String(order.phone || '').trim() || '—'
  };
}

// ---------------------------------------------------------------- historical import
export function cleanPhone(p) { return String(p || '').replace(/[\s\-()]/g, '').replace(/^(\+?91|0)(?=[0-9]{10}$)/, ''); }
const dayKey = ms => (ms ? new Date(ms + 19800000).toISOString().slice(0, 10) : '');   // IST calendar day
const normName = s => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
export function fingerprint(o, withDate = true) {
  const items = (o.items || []).map(i => `${normName(i.name)}:${Math.floor(Number(i.qty) || 0)}:${Number(i.price) || 0}`).sort().join(',');
  return [cleanPhone(o.phone), Number(o.total) || 0, items, withDate ? dayKey(orderMillis(o)) : ''].join('|');
}

export function parseCsv(text) {
  const rows = []; let row = [], cell = '', q = false;
  const s = String(text || '').replace(/^\uFEFF/, '');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) {
      if (c === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && s[i + 1] === '\n') i++; row.push(cell); cell = ''; if (row.some(x => x.trim() !== '')) rows.push(row); row = []; }
    else cell += c;
  }
  row.push(cell); if (row.some(x => x.trim() !== '')) rows.push(row);
  if (!rows.length) return [];
  const head = rows[0].map(h => h.trim().toLowerCase().replace(/[^a-z0-9]/g, ''));
  return rows.slice(1).map(r => Object.fromEntries(head.map((h, i) => [h, (r[i] || '').trim()])));
}

const ALIASES = {
  date: ['orderdate', 'date', 'createdat', 'datetime'],
  name: ['customername', 'name', 'customer'],
  phone: ['phone', 'mobile', 'mobilenumber', 'phonenumber'],
  email: ['email'],
  address: ['address', 'street', 'streetaddress'],
  area: ['area', 'locality'],
  city: ['city'], state: ['state'], pincode: ['pincode', 'pin', 'zip', 'postalcode'],
  status: ['status', 'orderstatus'],
  items: ['items', 'products', 'orderitems'],
  total: ['total', 'amount', 'ordertotal'],
  ref: ['orderno', 'orderid', 'reference', 'ref', 'legacyorderno']
};
function pick(row, key) {
  for (const a of ALIASES[key]) if (row[a] != null && String(row[a]).trim() !== '') return row[a];
  return '';
}
function parseItems(v) {
  if (Array.isArray(v)) return v.map(i => ({ name: clip(i.name, 120), qty: Number(i.qty ?? i.quantity), price: Number(i.price) }));
  return String(v || '').split(/\r?\n|;/).map(x => x.trim()).filter(Boolean).map(line => {
    const p = line.split('|').map(x => x.trim());
    return { name: clip(p[0], 120), qty: Number(p[1]), price: Number(p[2]) };
  });
}
export function parseDateInput(v) {
  const s = String(v || '').trim(); if (!s) return 0;
  const dmy = /^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})(?:[ T](\d{1,2}):(\d{2}))?$/.exec(s);   // DD/MM/YYYY (India)
  if (dmy) { const t = Date.UTC(+dmy[3], +dmy[2] - 1, +dmy[1], +(dmy[4] || 0), +(dmy[5] || 0)) - 19800000; return Number.isFinite(t) ? t : 0; }
  return toMillis(s);
}

/* Accepts JSON text (array, or {orders:[…]}) or CSV text. Returns normalised rows with validation. */
export function parseImportText(text) {
  const t = String(text || '').trim();
  if (!t) return [];
  let rows;
  if (t[0] === '[' || t[0] === '{') {
    const j = JSON.parse(t);
    const arr = Array.isArray(j) ? j : (Array.isArray(j.orders) ? j.orders : []);
    rows = arr.map(r => Object.fromEntries(Object.entries(r).map(([k, v]) => [k.toLowerCase().replace(/[^a-z0-9]/g, ''), v])));
  } else rows = parseCsv(t);
  return rows.map((r, i) => normalizeImportRow(r, i + 1));
}
export function normalizeImportRow(r, line) {
  const errors = [], warnings = [];
  const items = parseItems(pick(r, 'items'));
  const name = String(pick(r, 'name')).trim();
  const phone = cleanPhone(pick(r, 'phone'));
  if (name.length < 2) errors.push('customer name missing');
  if (!/^[6-9][0-9]{9}$/.test(phone)) errors.push('valid 10-digit phone missing');
  if (!items.length) errors.push('no products');
  items.forEach((it, k) => {
    if (!it.name) errors.push(`product ${k + 1}: name missing`);
    if (!Number.isInteger(it.qty) || it.qty < 1 || it.qty > 999) errors.push(`product ${k + 1}: quantity must be a whole number`);
    if (!Number.isFinite(it.price) || it.price < 0) errors.push(`product ${k + 1}: price missing`);
  });
  const sum = items.reduce((s, i) => s + (Number.isFinite(i.qty * i.price) ? i.qty * i.price : 0), 0);
  const givenTotal = String(pick(r, 'total')).replace(/[₹,\s]|rs\.?/gi, '');
  let total = sum;
  if (givenTotal !== '') {
    const g = Number(givenTotal);
    if (Number.isFinite(g) && g >= 0) { total = g; if (Math.abs(g - sum) > 0.5) warnings.push(`total ₹${g} differs from product sum ₹${sum}`); }
    else errors.push('total is not a number');
  }
  const dateRaw = pick(r, 'date');
  const ms = parseDateInput(dateRaw);
  if (dateRaw && !ms) errors.push('order date not understood (use DD/MM/YYYY or YYYY-MM-DD)');
  if (!dateRaw) warnings.push('no order date supplied — import time will be used and flagged as unknown');
  const pincode = String(pick(r, 'pincode')).trim();
  if (pincode && !/^[0-9]{6}$/.test(pincode)) errors.push('pincode must be 6 digits');
  const address = String(pick(r, 'address')).trim();
  if (!address) warnings.push('no address — courier slip will show “—”');
  const order = {
    customerName: clip(name, 100), phone, email: clip(pick(r, 'email'), 120).toLowerCase(),
    address: clip(address, 500), area: clip(pick(r, 'area'), 100), city: clip(pick(r, 'city'), 60),
    state: clip(pick(r, 'state'), 60), pincode,
    items: items.map(i => ({ id: 'historical-import', name: i.name, qty: i.qty, price: i.price, sku: '', image: '' })),
    subtotal: sum, discount: 0, total,
    status: normalizeStatus(pick(r, 'status') || 'delivered'),
    dateMs: ms, dateKnown: !!ms,
    legacyRef: clip(pick(r, 'ref'), 60)
  };
  if (!pick(r, 'status')) warnings.push('no status supplied — imported as Delivered');
  return { line, order, errors, warnings, fingerprint: errors.length ? '' : fingerprint({ ...order, createdAt: ms }, !!ms) };
}

/* Marks each row new / duplicate / invalid against existing orders and earlier rows of the same file. */
export function classifyImport(rows, existingOrders) {
  const have = new Set(), haveNoDate = new Set();
  existingOrders.forEach(o => { if (o.importKey) have.add(o.importKey); have.add(fingerprint(o, true)); haveNoDate.add(fingerprint(o, false)); });
  const seen = new Set();
  return rows.map(r => {
    if (r.errors.length) return { ...r, verdict: 'invalid' };
    const k = r.fingerprint;
    const noDate = fingerprint({ ...r.order, createdAt: r.order.dateMs }, false);
    const dup = have.has(k) || seen.has(k) || (!r.order.dateKnown && haveNoDate.has(noDate));
    seen.add(k);
    return { ...r, verdict: dup ? 'duplicate' : 'new' };
  });
}
export const IMPORT_TEMPLATE_CSV =
  'orderDate,customerName,phone,address,area,city,state,pincode,status,items,total\n' +
  '14/11/2026,Example Customer,9876543210,"12 Example Street",Katargam,Surat,Gujarat,395004,delivered,"Khatta Meetha | 2 | 120; Chocolate | 1 | 80",320\n';
