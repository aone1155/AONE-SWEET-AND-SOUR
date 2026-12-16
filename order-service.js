/* order-service.js — every privileged order operation, written against an injected Firestore API
   (`fb` = { db, doc, collection, runTransaction, getDocs, Timestamp }).
   The browser binds it to the real Firebase SDK in order-utils.js; the Node tests bind it to an in-memory
   Firestore that implements transaction retry semantics.

   Atomicity guarantee: the sequence counter, the order document and the public tracking document are written in
   ONE Firestore transaction. Either all three exist (order saved with a unique SS number) or none do. */
import {
  buildTrackingRecord, normalizeStatus, parseOrderNo, formatOrderNo, planRenumber, orderMillis, toMillis
} from './order-core.js';

export const COUNTER_PATH = ['orderCounters', 'ss'];

export function hashString(s) {                       // two FNV-1a variants -> 16 hex chars (stable, non-crypto)
  let a = 0x811c9dc5, b = 0x01000193;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    a ^= c; a = Math.imul(a, 0x01000193) >>> 0;
    b = Math.imul(b ^ c, 0x85ebca6b) >>> 0; b ^= b >>> 13;
  }
  return a.toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0');
}

export class OrderError extends Error {
  constructor(code, message, cause) { super(message); this.code = code; this.cause = cause; }
}

export function describeFirebaseError(e) {
  const c = e && e.code ? String(e.code) : '';
  if (c.includes('permission-denied')) return 'permission-denied';
  if (c.includes('unavailable') || c.includes('network') || c.includes('deadline')) return 'network';
  if (c.includes('aborted') || c.includes('failed-precondition')) return 'contention';
  return 'unknown';
}

export function createOrderService(fb) {
  const { db, doc, collection, runTransaction, getDocs, Timestamp } = fb;
  const nowIso = () => new Date().toISOString();
  const counterRef = () => doc(db, ...COUNTER_PATH);

  /* ---------------------------------------------------------------- place a customer order */
  /* data: validated order fields from checkout (no orderNo/createdAt). opts.store: {get,set,remove} for
     the pending-request record (sessionStorage in the browser). Returns { orderNo, orderRef, alreadySaved }. */
  const inflight = new Map();                       // requestId -> promise: identical concurrent calls share ONE save
  function placeOrder(data, opts = {}) {
    const key = String(opts.requestId || '');
    if (inflight.has(key)) return inflight.get(key);
    const p = placeOrderOnce(data, opts).finally(() => inflight.delete(key));
    inflight.set(key, p);
    return p;
  }
  async function placeOrderOnce(data, opts = {}) {
    const requestId = String(opts.requestId || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 32);
    if (requestId.length < 12) throw new OrderError('bad-request', 'Missing request id');
    const orderDocId = 'w' + requestId;
    const store = opts.store || { get() { return null; }, set() {}, remove() {} };

    // Retry after an ambiguous failure (e.g. connection dropped after commit): did the first attempt land?
    const pending = store.get(requestId);
    if (pending && pending.orderNo) {
      try {
        const t = await fb.getDoc(doc(db, 'orderTracking', pending.orderNo));
        if (t.exists() && t.data().orderRef === orderDocId) { store.remove(requestId); return { orderNo: pending.orderNo, orderRef: orderDocId, alreadySaved: true }; }
      } catch { /* fall through and try a normal save */ }
    }

    let orderNo = null;
    try {
      await runTransaction(db, async tx => {
        const snap = await tx.get(counterRef());
        const last = snap.exists() ? Math.floor(Number(snap.data().lastNumber)) || 0 : 0;
        const next = last + 1;
        orderNo = formatOrderNo(next);
        const created = opts.createdAt || Timestamp.now();
        const order = { ...data, orderNo, requestId, status: 'pending', createdAt: created, updatedAt: created };
        const tracking = buildTrackingRecord({ ...order, createdAt: nowIso() }, orderDocId);
        tx.set(counterRef(), { lastNumber: next, updatedAt: nowIso() });
        tx.set(doc(db, 'orders', orderDocId), order);
        tx.set(doc(db, 'orderTracking', orderNo), tracking);
        if (store.set) store.set(requestId, { orderNo, at: Date.now() });   // runs again on each retry; last value wins
      });
    } catch (e) {
      throw new OrderError(describeFirebaseError(e), e && e.message ? e.message : 'Order could not be saved', e);
    }
    store.remove(requestId);
    return { orderNo, orderRef: orderDocId, alreadySaved: false };
  }

  /* ---------------------------------------------------------------- status / payment (admin) */
  async function setStatus(orderId, nextStatus) {
    const status = normalizeStatus(nextStatus);
    return runTransaction(db, async tx => {
      const oRef = doc(db, 'orders', orderId);
      const oSnap = await tx.get(oRef);
      if (!oSnap.exists()) throw new OrderError('not-found', 'Order not found');
      const o = { id: orderId, ...oSnap.data() };
      const no = o.orderNo;
      const tRef = no ? doc(db, 'orderTracking', no) : null;
      const tSnap = tRef ? await tx.get(tRef) : null;
      const at = nowIso();
      const prev = (tSnap && tSnap.exists() && tSnap.data().statusHistory) || o.statusHistory || [{ status: normalizeStatus(o.status), at: nowIso() }];
      const history = [...prev, { status, at }].slice(-30);
      tx.update(oRef, { status, statusHistory: history, updatedAt: Timestamp.now() });
      if (tRef) {
        if (tSnap.exists()) tx.update(tRef, { status, statusHistory: history, updatedAt: at });
        else tx.set(tRef, { ...buildTrackingRecord({ ...o, status, statusHistory: history }, orderId, at) });
      }
      return { orderNo: no, status };
    });
  }

  async function setPayment(orderId, paymentStatus) {
    return runTransaction(db, async tx => {
      const oRef = doc(db, 'orders', orderId);
      const oSnap = await tx.get(oRef);
      if (!oSnap.exists()) throw new OrderError('not-found', 'Order not found');
      const no = oSnap.data().orderNo;
      const tRef = no ? doc(db, 'orderTracking', no) : null;
      const tSnap = tRef ? await tx.get(tRef) : null;
      tx.update(oRef, { paymentStatus, updatedAt: Timestamp.now() });
      if (tSnap && tSnap.exists()) tx.update(tRef, { paymentStatus, updatedAt: nowIso() });
    });
  }

  /* ---------------------------------------------------------------- renumber existing orders (admin) */
  function planFor(orders) { return planRenumber(orders); }

  async function applyRenumber(orders, plan, onProgress = () => {}) {
    const byId = new Map(orders.map(o => [o.id, o]));
    const known = new Set(orders.map(o => o.id));
    // Phase 0 — remove orphan public tracking docs (their order no longer exists) so numbers can never clash.
    let orphans = 0;
    const tSnap = await getDocs(collection(db, 'orderTracking'));
    const stale = [];
    tSnap.forEach(d => { const r = d.data().orderRef; if (!r || !known.has(r)) stale.push({ id: d.id, ref: r || null }); });
    for (let i = 0; i < stale.length; i += 100) {
      await runTransaction(db, async tx => {
        // Only delete when the referenced order truly does not exist (it may be a brand-new order the admin list has not loaded yet).
        const part = stale.slice(i, i + 100);
        const refs = await Promise.all(part.map(x => (x.ref ? tx.get(doc(db, 'orders', x.ref)) : null)));
        let n = 0;
        part.forEach((x, k) => { if (!refs[k] || !refs[k].exists()) { tx.delete(doc(db, 'orderTracking', x.id)); n++; } });
        return n;
      }).then(n => { orphans += n; });
    }
    // Phase 1 — release the old tracking number of every order that is changing.
    const changing = plan.rows.filter(r => r.changed);
    for (let i = 0; i < changing.length; i += 120) {
      const part = changing.slice(i, i + 120).filter(r => r.from);
      await runTransaction(db, async tx => {
        const snaps = await Promise.all(part.map(r => tx.get(doc(db, 'orderTracking', r.from))));
        snaps.forEach((s, k) => { if (s.exists() && s.data().orderRef === part[k].id) tx.delete(doc(db, 'orderTracking', part[k].from)); });
      });
      onProgress('release', Math.min(i + 120, changing.length), changing.length);
    }
    // Phase 2 — assign the new numbers (+ create/refresh the public tracking record). Aborts on any clash.
    const rows = plan.rows;
    let done = 0;
    for (let i = 0; i < rows.length; i += 100) {
      const part = rows.slice(i, i + 100);
      await runTransaction(db, async tx => {
        const tr = await Promise.all(part.map(r => tx.get(doc(db, 'orderTracking', r.to))));
        const os = await Promise.all(part.map(r => tx.get(doc(db, 'orders', r.id))));
        part.forEach((r, k) => {
          if (!os[k].exists()) throw new OrderError('conflict', `Order ${r.id} disappeared during renumbering — run again`);
          if (tr[k].exists() && tr[k].data().orderRef !== r.id)
            throw new OrderError('conflict', `${r.to} was taken by a newer order while renumbering — run again`);
        });
        part.forEach((r, k) => {
          const o = { id: r.id, ...os[k].data() };
          const patch = { orderNo: r.to, updatedAt: Timestamp.now() };
          if (r.changed && r.from && !o.legacyOrderNo) patch.legacyOrderNo = r.from;
          if (!o.createdAt && o.date) patch.createdAt = Timestamp.fromDate(new Date(o.date));
          tx.update(doc(db, 'orders', r.id), patch);
          tx.set(doc(db, 'orderTracking', r.to), buildTrackingRecord({ ...o, orderNo: r.to }, r.id));
        });
      });
      done += part.length; onProgress('assign', done, rows.length);
    }
    // Phase 3 — counter = number of orders, unless newer orders already exist beyond it.
    const N = plan.total;
    await runTransaction(db, async tx => {
      const cs = await tx.get(counterRef());
      const cur = cs.exists() ? Math.floor(Number(cs.data().lastNumber)) || 0 : 0;
      let target = N;
      if (cur > N) {
        const t = await tx.get(doc(db, 'orderTracking', formatOrderNo(cur)));
        if (t.exists()) target = cur;                       // a real order already holds a number above N
      }
      tx.set(counterRef(), { lastNumber: target, updatedAt: nowIso() });
    });
    return { renumbered: changing.length, total: N, orphansRemoved: orphans, nextNumber: N + 1, byId: byId.size };
  }

  /* ---------------------------------------------------------------- import historical orders (admin) */
  /* rows: classified import rows with verdict 'new'. Each row is its own transaction so a failure never
     leaves a half-written order; the document id is derived from the fingerprint, so re-running is harmless. */
  async function importRows(rows, batchId, onProgress = () => {}) {
    const out = { imported: [], skipped: [], failed: [] };
    let i = 0;
    for (const r of rows) {
      i++;
      if (r.verdict !== 'new') { out.skipped.push({ line: r.line, reason: r.verdict }); continue; }
      const docId = 'imp' + hashString(r.fingerprint);
      try {
        const res = await runTransaction(db, async tx => {
          const oRef = doc(db, 'orders', docId);
          const existing = await tx.get(oRef);
          if (existing.exists()) return { skipped: true };
          const cs = await tx.get(counterRef());
          const next = (cs.exists() ? Math.floor(Number(cs.data().lastNumber)) || 0 : 0) + 1;
          const orderNo = formatOrderNo(next);
          const o = r.order;
          const created = o.dateKnown ? Timestamp.fromDate(new Date(o.dateMs)) : Timestamp.now();
          const order = {
            orderNo, date: created.toDate().toISOString(), status: o.status, customerId: 'historical-import',
            customerName: o.customerName, phone: o.phone, email: o.email || '', address: o.address, area: o.area,
            city: o.city, state: o.state, pincode: o.pincode, items: o.items, subtotal: o.subtotal, discount: 0,
            delivery: 'To be confirmed', total: o.total, createdAt: created, updatedAt: Timestamp.now(),
            source: 'historical_import', channel: 'import', imported: true, importBatchId: batchId,
            importKey: r.fingerprint, importedAt: Timestamp.now(), orderDateUnknown: !o.dateKnown
          };
          if (o.legacyRef) order.legacyOrderNo = o.legacyRef;
          tx.set(counterRef(), { lastNumber: next, updatedAt: nowIso() });
          tx.set(oRef, order);
          tx.set(doc(db, 'orderTracking', orderNo), buildTrackingRecord(order, docId));
          return { orderNo };
        });
        if (res.skipped) out.skipped.push({ line: r.line, reason: 'already imported' });
        else out.imported.push({ line: r.line, orderNo: res.orderNo });
      } catch (e) {
        out.failed.push({ line: r.line, error: e && (e.code || e.message) });
      }
      onProgress(i, rows.length);
    }
    return out;
  }

  return { placeOrder, setStatus, setPayment, planFor, applyRenumber, importRows, normalizeStatus, parseOrderNo, orderMillis, toMillis };
}
