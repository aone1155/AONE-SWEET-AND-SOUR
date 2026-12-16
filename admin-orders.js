/* admin-orders.js — the Admin Panel "Orders" tab.
   Search/filter/sort, SS order numbers, selection + bulk courier slips, status updates (atomic, mirrored to the
   public tracking record), historical import (CSV/JSON) and the one-time "assign SS numbers" tool.
   Every value coming from an order is HTML-escaped (guest checkout data is untrusted). */
import {
  ALL_STATUSES, STATUS_LABELS, STATUS_TEXT, PAYMENT_STATUSES, PAYMENT_LABELS, normalizeStatus, orderMillis, formatDate,
  filterOrders, orderSource, deliverTo, parseImportText, classifyImport, normalizeImportRow, IMPORT_TEMPLATE_CSV, planRenumber
} from './order-core.js';
import { openSlipViewer, downloadBlob } from './courier-slip.js';

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inr = v => '₹' + Math.round(Number(v) || 0).toLocaleString('en-IN');
const PAGE = 50;

const CSS = `
.ao-top{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;justify-content:space-between;margin-bottom:.8rem}
.ao-tools{display:flex;flex-wrap:wrap;gap:.5rem}
.ao-filters{display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:.5rem;margin-bottom:.6rem}
.ao-filters input,.ao-filters select{padding:.6rem .7rem;border:1px solid var(--gray-300,#ccc);border-radius:10px;font:inherit;font-size:.88rem;min-width:0;width:100%}
.ao-sel{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;padding:.6rem .7rem;background:var(--gray-50,#f8f8f8);border-radius:10px;margin-bottom:.7rem;font-size:.85rem}
.ao-sel .sp{flex:1}
.ao-no{font-weight:800;font-size:1.02rem;color:var(--dark-text,#1a1a1a);letter-spacing:.2px;white-space:nowrap}
.ao-sub{font-size:.74rem;color:var(--gray-500,#777)}
.ao-badge{display:inline-block;font-size:.65rem;font-weight:700;padding:.1rem .45rem;border-radius:20px;background:#eef2ff;color:#3730a3;margin-left:.3rem;vertical-align:middle}
.ao-table{width:100%;border-collapse:collapse}
.ao-table th{font-size:.72rem;text-transform:uppercase;letter-spacing:.4px;color:var(--gray-500,#777);text-align:left;padding:.5rem .6rem;border-bottom:2px solid var(--gray-200,#e5e5e5)}
.ao-table td{padding:.65rem .6rem;border-bottom:1px solid var(--gray-100,#eee);vertical-align:middle;font-size:.88rem}
.ao-table tbody tr{transition:background .15s}.ao-table tbody tr:hover{background:var(--gray-50,#fafafa)}
.ao-table tbody tr.sel{background:#fff7ed}
.ao-act{display:flex;flex-wrap:wrap;gap:.3rem}
.ao-state{padding:2rem 1rem;text-align:center;color:var(--gray-500,#777)}
.ao-state.err{color:#b42318;background:#fef3f2;border-radius:12px}
.ao-spin{width:26px;height:26px;border:3px solid #ddd;border-top-color:#888;border-radius:50%;animation:aoSp .8s linear infinite;margin:0 auto .6rem}@keyframes aoSp{to{transform:rotate(360deg)}}
.ao-chk{width:20px;height:20px;cursor:pointer}
.ao-tl{list-style:none;margin:.4rem 0 0;padding:0}.ao-tl li{padding:.35rem 0 .35rem 1.1rem;position:relative;font-size:.82rem}
.ao-tl li:before{content:"";position:absolute;left:0;top:.75rem;width:8px;height:8px;border-radius:50%;background:#6b7280}
.ao-grid2{display:grid;grid-template-columns:1fr 1fr;gap:1rem}
.ao-card{background:var(--gray-50,#f8f8f8);border-radius:12px;padding:1rem}
.ao-card h4{margin:0 0 .5rem;font-size:.9rem}
.ao-card p{margin:.25rem 0;font-size:.85rem}
.ao-imp textarea{width:100%;min-height:120px;font:12px/1.4 ui-monospace,monospace;padding:.6rem;border:1px solid #ccc;border-radius:10px}
.ao-imp table{width:100%;font-size:.78rem;border-collapse:collapse;margin-top:.6rem}.ao-imp td,.ao-imp th{padding:.3rem .4rem;border-bottom:1px solid #eee;text-align:left;vertical-align:top}
.v-new{color:#067647;font-weight:700}.v-duplicate{color:#b54708;font-weight:700}.v-invalid{color:#b42318;font-weight:700}
@media(max-width:760px){
 .ao-filters{grid-template-columns:1fr 1fr}.ao-filters input{grid-column:1/-1}
 .ao-grid2{grid-template-columns:1fr}
 .ao-table thead{display:none}
 .ao-table,.ao-table tbody,.ao-table tr,.ao-table td{display:block;width:100%}
 .ao-table tr{border:1px solid var(--gray-200,#e5e5e5);border-radius:14px;padding:.7rem .8rem;margin-bottom:.7rem;background:#fff;position:relative}
 .ao-table td{border:0;padding:.25rem 0;display:flex;justify-content:space-between;gap:.6rem;align-items:center}
 .ao-table td[data-l]:before{content:attr(data-l);font-size:.68rem;text-transform:uppercase;color:var(--gray-500,#777);flex:0 0 72px}
 .ao-table td.pick{position:absolute;right:.7rem;top:.7rem;width:auto;padding:0}
 .ao-table td.pick:before{content:none}
 .ao-table td.numc{justify-content:flex-start}.ao-table td.numc:before{content:none}
}`;

export function createAdminOrders(deps) {
  const { service, getOrders, getState, showToast, openModal, closeModal, renderLayout } = deps;
  const ui = { q: '', status: 'all', source: 'all', sort: 'newest', shown: PAGE, selected: new Set() };
  let timer = null;

  const byId = id => getOrders().find(o => o.id === id);
  const filtered = () => filterOrders(getOrders(), ui);

  /* ---------------------------------------------------------------- list */
  function rowHtml(o) {
    const st = normalizeStatus(o.status);
    const src = orderSource(o);
    const done = st === 'delivered' || st === 'cancelled';
    const sel = ui.selected.has(o.id);
    return `<tr class="${sel ? 'sel' : ''}" data-row="${esc(o.id)}">
      <td class="pick"><input type="checkbox" class="ao-chk ao-pick" data-id="${esc(o.id)}" ${sel ? 'checked' : ''} aria-label="Select order ${esc(o.orderNo)}"></td>
      <td class="numc"><div><span class="ao-no">${esc(o.orderNo || '—')}</span>${src === 'imported' ? '<span class="ao-badge">Imported</span>' : src === 'guest' ? '<span class="ao-badge" style="background:#f3f4f6;color:#374151">Guest</span>' : ''}
        <div class="ao-sub">${esc(formatDate(orderMillis(o), true))}</div></div></td>
      <td data-l="Customer"><div style="text-align:right;min-width:0"><b>${esc(o.customerName || o.customer || 'N/A')}</b><div class="ao-sub">${esc(o.phone || '')}</div></div></td>
      <td data-l="Total"><b>${inr(o.total)}</b></td>
      <td data-l="Status"><select class="ao-status" data-id="${esc(o.id)}" aria-label="Order status for ${esc(o.orderNo)}">
        ${ALL_STATUSES.map(s => `<option value="${s}" ${s === st ? 'selected' : ''}>${esc(STATUS_LABELS[s])}</option>`).join('')}</select></td>
      <td data-l="Actions"><div class="ao-act">
        <button class="btn-sm btn-view ao-view" data-id="${esc(o.id)}">View</button>
        <button class="btn-sm ao-print" data-id="${esc(o.id)}" title="Courier slip"><i class="fas fa-print"></i> Print</button>
        <button class="btn-sm btn-wa ao-wa" data-id="${esc(o.id)}" title="Send status on WhatsApp" style="background:#25D366;color:#fff" aria-label="WhatsApp customer"><i class="fab fa-whatsapp"></i></button>
        ${!done && st !== 'dispatched' && st !== 'out_for_delivery' ? `<button class="btn-sm ao-ship" data-id="${esc(o.id)}">Ship</button>` : ''}
        ${!done ? `<button class="btn-sm ao-deliver" data-id="${esc(o.id)}">Delivered</button><button class="btn-sm ao-cancel" data-id="${esc(o.id)}" style="color:#b42318">Cancel</button>` : ''}
      </div></td></tr>`;
  }

  function listHtml() {
    const s = getState();
    if (s.error) {
      const denied = s.error.code === 'permission-denied';
      return `<div class="ao-state err" role="alert"><b>Orders could not be loaded.</b><p style="margin:.4rem 0 .8rem">${denied
        ? 'Firebase denied permission. Make sure your <code>users/{your uid}</code> document has <code>role = admin</code> and <code>status = active</code>, and that the latest <code>firestore.rules</code> are published.'
        : esc(s.error.message || 'Network or database error.')}</p><button class="btn-secondary" id="aoRetry" type="button">Try again</button></div>`;
    }
    if (s.loading) return '<div class="ao-state" role="status"><div class="ao-spin"></div>Loading orders…</div>';
    const all = getOrders();
    if (!all.length) return '<div class="ao-state"><i class="fas fa-box-open" style="font-size:2rem;margin-bottom:.5rem"></i><p>No orders yet. New website orders appear here automatically.</p></div>';
    const list = filtered();
    if (!list.length) return '<div class="ao-state">No orders match your search or filters.</div>';
    const page = list.slice(0, ui.shown);
    return `<div style="overflow-x:auto"><table class="ao-table"><thead><tr><th>Select</th><th>Order</th><th>Customer</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead>
      <tbody>${page.map(rowHtml).join('')}</tbody></table></div>
      ${list.length > page.length ? `<div style="text-align:center;margin-top:.8rem"><button class="btn-secondary" id="aoMore" type="button">Show more (${list.length - page.length} left)</button></div>` : ''}`;
  }

  function selectionBar() {
    const n = ui.selected.size, f = filtered().length;
    return `<div class="ao-sel">
      <label style="display:flex;gap:.4rem;align-items:center;cursor:pointer"><input type="checkbox" id="aoAll" class="ao-chk" ${f && f === [...ui.selected].filter(id => filtered().some(o => o.id === id)).length ? 'checked' : ''}> Select all (${f})</label>
      <button class="btn-secondary" id="aoClear" type="button" ${n ? '' : 'disabled'}>Clear selection</button>
      <b id="aoCount" aria-live="polite">${n} selected</b><span class="sp"></span>
      <button class="btn-primary" id="aoBulk" type="button" ${n ? '' : 'disabled'}><i class="fas fa-file-pdf"></i> Generate &amp; Share Courier Slips${n ? ' (' + n + ')' : ''}</button></div>`;
  }

  function refresh() {                                   // called on every Firestore snapshot
    if (!document.getElementById('aoList')) return false;
    paintList();
    return true;
  }
  function paintList() {
    const host = document.getElementById('aoList'); if (!host) return;
    host.innerHTML = listHtml();
    const sb = document.getElementById('aoSelBar'); if (sb) sb.innerHTML = selectionBar();
    const t = document.getElementById('aoTitle'); if (t) t.textContent = `Orders (${getOrders().length})`;
    bindList();
  }

  function render() {
    if (!document.getElementById('ao-css')) { const st = document.createElement('style'); st.id = 'ao-css'; st.textContent = CSS; document.head.appendChild(st); }
    renderLayout(`<div class="admin-panel">
      <div class="ao-top"><div class="panel-title" style="margin:0"><i class="fas fa-shopping-bag"></i> <span id="aoTitle">Orders (${getOrders().length})</span></div>
        <div class="ao-tools">
          <button class="btn-secondary" id="aoNumber" type="button"><i class="fas fa-sort-numeric-down"></i> Assign SS Numbers</button>
          <button class="btn-secondary" id="aoImport" type="button"><i class="fas fa-file-import"></i> Import Orders</button>
          <button class="btn-primary" id="aoAdd" type="button"><i class="fab fa-whatsapp"></i> Add WhatsApp Order</button>
        </div></div>
      <div class="ao-filters">
        <input id="aoQ" type="search" placeholder="Search SS number, name or phone…" value="${esc(ui.q)}" aria-label="Search orders">
        <select id="aoStatus" aria-label="Filter by status"><option value="all">All statuses</option>${ALL_STATUSES.map(s => `<option value="${s}" ${ui.status === s ? 'selected' : ''}>${esc(STATUS_LABELS[s])}</option>`).join('')}</select>
        <select id="aoSource" aria-label="Filter by source"><option value="all">All sources</option><option value="customer" ${ui.source === 'customer' ? 'selected' : ''}>Logged-in</option><option value="guest" ${ui.source === 'guest' ? 'selected' : ''}>Guest</option><option value="imported" ${ui.source === 'imported' ? 'selected' : ''}>Imported</option></select>
        <select id="aoSort" aria-label="Sort orders"><option value="newest" ${ui.sort === 'newest' ? 'selected' : ''}>Newest first</option><option value="oldest" ${ui.sort === 'oldest' ? 'selected' : ''}>Oldest first</option><option value="number" ${ui.sort === 'number' ? 'selected' : ''}>SS number</option></select>
      </div>
      <div id="aoSelBar"></div><div id="aoList"></div></div>`);
    const q = document.getElementById('aoQ');
    q.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => { ui.q = q.value; ui.shown = PAGE; paintList(); }, 150); });
    [['aoStatus', 'status'], ['aoSource', 'source'], ['aoSort', 'sort']].forEach(([id, k]) => document.getElementById(id).addEventListener('change', e => { ui[k] = e.target.value; ui.shown = PAGE; paintList(); }));
    document.getElementById('aoNumber').addEventListener('click', openNumbering);
    document.getElementById('aoImport').addEventListener('click', openImport);
    document.getElementById('aoAdd').addEventListener('click', openManualAdd);
    paintList();
  }

  function bindList() {
    const $$ = s => document.querySelectorAll(s);
    document.getElementById('aoRetry')?.addEventListener('click', () => deps.retry && deps.retry());
    document.getElementById('aoMore')?.addEventListener('click', () => { ui.shown += PAGE; paintList(); });
    const syncBar = () => { const sb = document.getElementById('aoSelBar'); if (sb) { sb.innerHTML = selectionBar(); bindBar(); } };
    $$('.ao-pick').forEach(c => c.addEventListener('change', () => {
      c.checked ? ui.selected.add(c.dataset.id) : ui.selected.delete(c.dataset.id);
      c.closest('tr')?.classList.toggle('sel', c.checked); syncBar();
    }));
    $$('.ao-status').forEach(sel => sel.addEventListener('change', () => { const w = blankWin(); changeStatus(sel.dataset.id, sel.value, w, sel); }));
    $$('.ao-view').forEach(b => b.addEventListener('click', () => showDetail(b.dataset.id)));
    $$('.ao-print').forEach(b => b.addEventListener('click', () => { const o = byId(b.dataset.id); if (o) openSlipViewer([o], { showToast }); }));
    $$('.ao-wa').forEach(b => b.addEventListener('click', () => { const o = byId(b.dataset.id); if (o) whatsapp(o); }));
    $$('.ao-ship').forEach(b => b.addEventListener('click', () => { const w = blankWin(); changeStatus(b.dataset.id, 'dispatched', w); }));
    $$('.ao-deliver').forEach(b => b.addEventListener('click', () => { const w = blankWin(); changeStatus(b.dataset.id, 'delivered', w); }));
    $$('.ao-cancel').forEach(b => b.addEventListener('click', () => confirmCancel(b.dataset.id)));
    bindBar();
  }
  function bindBar() {
    document.getElementById('aoAll')?.addEventListener('change', e => {
      const list = filtered(); e.target.checked ? list.forEach(o => ui.selected.add(o.id)) : list.forEach(o => ui.selected.delete(o.id)); paintList();
    });
    document.getElementById('aoClear')?.addEventListener('click', () => { ui.selected.clear(); paintList(); });
    document.getElementById('aoBulk')?.addEventListener('click', () => {
      // keep the order of the on-screen list; never mix customers: each slip is rendered from its own order object
      const chosen = filtered().filter(o => ui.selected.has(o.id));
      if (!chosen.length) return showToast('Select at least one order', 'error');
      openSlipViewer(chosen, { showToast });
    });
  }

  /* ---------------------------------------------------------------- status + WhatsApp */
  const blankWin = () => { try { return window.open('about:blank', '_blank'); } catch { return null; } };
  const waNumber = raw => { let d = String(raw || '').replace(/\D/g, ''); if (d.length === 11 && d.startsWith('0')) d = d.slice(1); if (d.length === 10) d = '91' + d; return d.length >= 11 ? d : ''; };
  function statusMessage(o) {
    const st = normalizeStatus(o.status);
    return `Hello ${o.customerName || 'Customer'},\n\n*Sweet & Sour* - Order Update\nOrder ID: *${o.orderNo || o.id}*\nStatus: *${STATUS_LABELS[st]}*\nTotal: Rs. ${o.total || 0}\n\n${STATUS_TEXT[st]}\n\nTrack your order any time with just your Order ID on our website (Track Order).\nThank you!`;
  }
  function whatsapp(o, win) {
    const n = waNumber(o.phone);
    if (!n) { if (win && !win.closed) win.close(); return showToast('Customer phone number is missing or invalid', 'error'); }
    const url = `https://wa.me/${n}?text=${encodeURIComponent(statusMessage(o))}`;
    if (win && !win.closed) { win.location.href = url; return; }
    const w = window.open(url, '_blank'); if (!w) window.location.href = url;
  }
  async function changeStatus(id, next, win, select) {
    const o = byId(id); if (!o) { if (win && !win.closed) win.close(); return showToast('Order not found', 'error'); }
    if (select) select.disabled = true;
    try {
      await service.setStatus(id, next);
      o.status = next;
      showToast(`${o.orderNo || ''} → ${STATUS_LABELS[normalizeStatus(next)]} (tracking updated)`, 'success');
      whatsapp(o, win);
      paintList();
    } catch (e) {
      console.error(e); if (win && !win.closed) win.close();
      showToast(e.code === 'permission-denied' || (e.cause && e.cause.code === 'permission-denied')
        ? 'Permission denied: your user needs role=admin and status=active, and the latest firestore.rules must be published.'
        : 'Could not update order: ' + (e.message || e.code), 'error');
      if (select) { select.disabled = false; select.value = normalizeStatus(o.status); }
    }
  }
  function confirmCancel(id) {
    const o = byId(id); if (!o) return;
    openModal('Cancel order', `<div style="text-align:center;padding:1rem 0"><h3 style="font-size:1.05rem;margin:0 0 .4rem">Cancel order ${esc(o.orderNo)}?</h3>
      <p style="color:var(--gray-500);font-size:.9rem">${esc(o.customerName || 'Customer')} · ${inr(o.total)}</p>
      <div style="display:flex;gap:.8rem;justify-content:center;margin-top:1rem"><button class="btn-secondary" id="aoNo">No, keep order</button><button class="btn-primary" id="aoYes" style="background:#D32F2F">Yes, cancel order</button></div></div>`);
    document.getElementById('aoNo').onclick = closeModal;
    document.getElementById('aoYes').onclick = () => { const w = blankWin(); closeModal(); changeStatus(id, 'cancelled', w); };
  }

  /* ---------------------------------------------------------------- order detail */
  function showDetail(id) {
    const o = byId(id); if (!o) return showToast('Order not found', 'error');
    const st = normalizeStatus(o.status), P = deliverTo(o);
    const items = (o.items || []).map(i => `<div style="display:flex;gap:.7rem;padding:.55rem 0;border-bottom:1px solid var(--gray-100,#eee);align-items:center">
      <img src="${esc(i.image || 'placeholder-product.svg')}" alt="" style="width:52px;height:52px;object-fit:contain;background:var(--gray-100,#f3f3f3);border-radius:6px;padding:4px" onerror="this.src='placeholder-product.svg'">
      <div style="flex:1;min-width:0"><div style="font-weight:600;font-size:.9rem">${esc(i.name || 'Product')}</div><div class="ao-sub">${i.sku ? 'SKU ' + esc(i.sku) + ' · ' : ''}Qty ${esc(i.qty || 1)} × ${inr(i.price)}</div></div>
      <b>${inr((Number(i.price) || 0) * (Number(i.qty) || 1))}</b></div>`).join('') || '<p class="ao-sub">No items recorded</p>';
    const hist = (o.statusHistory || []).map(h => `<li><b>${esc(STATUS_LABELS[normalizeStatus(h.status)])}</b> <span class="ao-sub">${esc(h.at ? new Date(h.at).toLocaleString('en-IN') : '')}</span></li>`).join('');
    const pay = o.paymentStatus && PAYMENT_STATUSES.includes(o.paymentStatus) ? o.paymentStatus : '';
    openModal(`Order ${esc(o.orderNo || o.id)}`, `
      <div style="display:flex;justify-content:space-between;gap:.6rem;flex-wrap:wrap;align-items:center;margin-bottom:.8rem">
        <div><div class="ao-no" style="font-size:1.5rem">${esc(o.orderNo || '—')}</div><div class="ao-sub">${esc(formatDate(orderMillis(o), true))}${o.orderDateUnknown ? ' (original date unknown)' : ''}${o.legacyOrderNo ? ' · earlier ID ' + esc(o.legacyOrderNo) : ''}</div></div>
        <span class="status-badge ${esc(st)}">${esc(STATUS_LABELS[st])}</span></div>
      <div class="ao-grid2">
        <div class="ao-card"><h4>Customer &amp; delivery</h4>
          <p><b>${esc(P.name)}</b></p><p>${esc(P.phone)}</p>${o.email ? `<p>${esc(o.email)}</p>` : ''}
          <p>${esc(P.address)}</p><p>${esc(P.city)}, ${esc(P.state)} – ${esc(P.pincode)}</p></div>
        <div class="ao-card"><h4>Payment</h4>
          <p>Total: <b>${inr(o.total)}</b></p>${o.discount ? `<p>Discount: −${inr(o.discount)}</p>` : ''}
          <p>Delivery: ${esc(typeof o.delivery === 'number' ? inr(o.delivery) : (o.delivery || 'To be confirmed'))}</p>
          <label class="ao-sub" for="aoPay">Payment status</label>
          <select id="aoPay" style="width:100%;padding:.5rem;border:1px solid #ccc;border-radius:8px"><option value="">Not set</option>${PAYMENT_STATUSES.map(p => `<option value="${p}" ${pay === p ? 'selected' : ''}>${esc(PAYMENT_LABELS[p])}</option>`).join('')}</select></div>
      </div>
      <h4 style="margin:1rem 0 .3rem">Products (${(o.items || []).length})</h4>${items}
      ${hist ? `<h4 style="margin:1rem 0 .2rem">Status timeline</h4><ul class="ao-tl">${hist}</ul>` : ''}
      <div style="display:flex;gap:.5rem;flex-wrap:wrap;margin-top:1rem"><button class="btn-primary" id="aoDetPrint"><i class="fas fa-print"></i> Print courier slip</button></div>`);
    document.getElementById('aoDetPrint').onclick = () => { closeModal(); openSlipViewer([o], { showToast }); };
    document.getElementById('aoPay').onchange = async e => {
      try { await service.setPayment(o.id, e.target.value || null); o.paymentStatus = e.target.value || null; showToast('Payment status saved', 'success'); }
      catch (err) { showToast('Could not save payment status: ' + (err.message || err.code), 'error'); }
    };
  }

  /* ---------------------------------------------------------------- assign SS numbers */
  function downloadBackup() {
    const data = getOrders().map(o => JSON.parse(JSON.stringify(o, (k, v) => (v && typeof v.toDate === 'function') ? v.toDate().toISOString() : v)));
    downloadBlob(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), `orders-backup-${new Date().toISOString().slice(0, 10)}.json`);
  }
  function openNumbering() {
    if (getState().loading || getState().error) return showToast('Wait until orders have loaded', 'error');
    const orders = getOrders(); if (!orders.length) return showToast('No orders to number', 'error');
    const plan = planRenumber(orders), changes = plan.rows.filter(r => r.changed);
    openModal('Assign sequential SS order numbers', `<div class="ao-imp">
      <p style="font-size:.9rem"><b>${plan.total}</b> orders will be numbered <b>SS1 – SS${plan.total}</b>. Existing valid SS numbers are kept; the rest are filled in oldest-first. <b>${changes.length}</b> order${changes.length === 1 ? '' : 's'} will change. The next new order will be <b>SS${plan.nextNumber}</b>.</p>
      ${changes.length ? `<p class="ao-sub">Old IDs are kept on each order as “earlier ID” and are searchable here. Customers holding an old ID will need the new SS number. Do this while no customer is placing an order.</p>
      <div style="max-height:200px;overflow:auto"><table><thead><tr><th>Earlier ID</th><th>New</th></tr></thead><tbody>${changes.slice(0, 150).map(r => `<tr><td>${esc(r.from || '—')}</td><td><b>${esc(r.to)}</b></td></tr>`).join('')}</tbody></table>${changes.length > 150 ? `<p class="ao-sub">…and ${changes.length - 150} more</p>` : ''}</div>` : '<p class="v-new">All orders already have correct sequential numbers.</p>'}
      <div style="display:flex;gap:.5rem;flex-wrap:wrap;margin-top:1rem"><button class="btn-secondary" id="aoBackup" type="button">Download backup (JSON)</button><button class="btn-primary" id="aoApply" type="button">${changes.length ? 'Apply numbering' : 'Verify tracking records'}</button></div>
      <p id="aoProg" class="ao-sub" role="status" style="margin-top:.6rem"></p></div>`);
    document.getElementById('aoBackup').onclick = downloadBackup;
    document.getElementById('aoApply').onclick = async e => {
      e.target.disabled = true; const prog = document.getElementById('aoProg');
      try {
        const r = await service.applyRenumber(orders, plan, (phase, d, n) => { prog.textContent = `${phase === 'release' ? 'Releasing old numbers' : 'Assigning numbers'}… ${d}/${n}`; });
        prog.textContent = `Done. ${r.renumbered} changed. Next order: SS${r.nextNumber}.` + (r.orphansRemoved ? ` ${r.orphansRemoved} stale tracking record(s) removed.` : '');
        showToast(`Numbering complete. Next order will be SS${r.nextNumber}.`, 'success');
      } catch (err) {
        console.error(err); e.target.disabled = false;
        prog.textContent = '';
        showToast((err.code === 'permission-denied' || (err.cause && err.cause.code === 'permission-denied'))
          ? 'Permission denied — publish the latest firestore.rules (they add admin access to order tracking) and make sure you are signed in as an active admin.'
          : 'Numbering stopped: ' + (err.message || err.code) + ' — nothing is lost; run it again.', 'error');
      }
    };
  }

  /* ---------------------------------------------------------------- import */
  function openImport() {
    openModal('Import historical orders', `<div class="ao-imp">
      <p style="font-size:.86rem">Import orders from an approved source (a CSV/JSON export or your own records). Nothing is read from WhatsApp automatically, and missing details are never invented. Duplicates are detected and skipped; re-running the same file is safe.</p>
      <div style="display:flex;gap:.5rem;flex-wrap:wrap;margin:.5rem 0"><input type="file" id="aoFile" accept=".csv,.json,text/csv,application/json"><button class="btn-secondary" type="button" id="aoTpl">Download CSV template</button></div>
      <textarea id="aoText" placeholder="…or paste CSV / JSON here" aria-label="Paste CSV or JSON"></textarea>
      <div style="margin-top:.6rem"><button class="btn-primary" id="aoPreview" type="button">Preview import</button></div><div id="aoImpOut"></div></div>`);
    document.getElementById('aoTpl').onclick = () => downloadBlob(new Blob([IMPORT_TEMPLATE_CSV], { type: 'text/csv' }), 'order-import-template.csv');
    document.getElementById('aoFile').onchange = async e => { const f = e.target.files[0]; if (f) document.getElementById('aoText').value = await f.text(); };
    document.getElementById('aoPreview').onclick = () => {
      const out = document.getElementById('aoImpOut');
      let rows;
      try { rows = classifyImport(parseImportText(document.getElementById('aoText').value), getOrders()); }
      catch (err) { out.innerHTML = `<p class="v-invalid">Could not read the data: ${esc(err.message)}</p>`; return; }
      if (!rows.length) { out.innerHTML = '<p class="v-invalid">No rows found.</p>'; return; }
      const nNew = rows.filter(r => r.verdict === 'new').length;
      out.innerHTML = `<p style="margin-top:.7rem"><b>${nNew}</b> new · ${rows.filter(r => r.verdict === 'duplicate').length} duplicate · ${rows.filter(r => r.verdict === 'invalid').length} invalid</p>
        <div style="max-height:240px;overflow:auto"><table><thead><tr><th>#</th><th>Customer</th><th>Total</th><th>Result</th></tr></thead><tbody>${rows.map(r => `<tr><td>${r.line}</td><td>${esc(r.order.customerName)}<div class="ao-sub">${esc(r.order.phone)}</div></td><td>${inr(r.order.total)}</td>
        <td><span class="v-${r.verdict}">${r.verdict}</span>${r.errors.length ? `<div class="ao-sub">${esc(r.errors.join('; '))}</div>` : ''}${r.warnings.length ? `<div class="ao-sub">${esc(r.warnings.join('; '))}</div>` : ''}</td></tr>`).join('')}</tbody></table></div>
        <button class="btn-primary" id="aoGo" type="button" style="margin-top:.7rem" ${nNew ? '' : 'disabled'}>Import ${nNew} new order${nNew === 1 ? '' : 's'}</button><p id="aoProg" class="ao-sub" role="status"></p>`;
      document.getElementById('aoGo')?.addEventListener('click', async e => {
        e.target.disabled = true; const prog = document.getElementById('aoProg');
        try {
          const res = await service.importRows(rows, 'imp-' + Date.now().toString(36), (d, n) => { prog.textContent = `Importing… ${d}/${n}`; });
          prog.innerHTML = `<b class="v-new">${res.imported.length} imported</b>${res.skipped.length ? ` · ${res.skipped.length} skipped` : ''}${res.failed.length ? ` · <span class="v-invalid">${res.failed.length} failed</span> (${esc(res.failed.slice(0, 3).map(f => 'row ' + f.line + ': ' + f.error).join(', '))})` : ''}${res.imported.length ? `<br>Assigned ${esc(res.imported[0].orderNo)} – ${esc(res.imported[res.imported.length - 1].orderNo)}` : ''}`;
          showToast(`${res.imported.length} order(s) imported`, res.failed.length ? 'error' : 'success');
        } catch (err) { e.target.disabled = false; showToast('Import failed: ' + (err.message || err.code), 'error'); }
      });
    };
  }

  function openManualAdd() {
    openModal('Add a WhatsApp order', `<form id="aoForm" class="ao-imp" style="display:grid;gap:.6rem">
      <p style="font-size:.84rem;margin:0">For one order received on WhatsApp. It gets the next SS number and appears in tracking. Enter only what the customer actually sent.</p>
      <label>Customer name<input id="mfName" required maxlength="100" class="form-control"></label>
      <label>10-digit phone<input id="mfPhone" required inputmode="numeric" maxlength="14" class="form-control"></label>
      <label>Address<textarea id="mfAddr" required maxlength="500" class="form-control" rows="2"></textarea></label>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:.5rem"><label>Area<input id="mfArea" class="form-control"></label><label>City<input id="mfCity" class="form-control" value="Surat"></label>
        <label>State<input id="mfState" class="form-control" value="Gujarat"></label><label>Pincode<input id="mfPin" inputmode="numeric" maxlength="6" class="form-control"></label></div>
      <label>Products — one per line: name | quantity | unit price<textarea id="mfItems" required class="form-control" rows="4" placeholder="Khatta Meetha | 2 | 120"></textarea></label>
      <label>Order date<input id="mfDate" type="datetime-local" class="form-control"></label>
      <label>Status<select id="mfStatus" class="form-control">${ALL_STATUSES.map(s => `<option value="${s}" ${s === 'pending' ? 'selected' : ''}>${esc(STATUS_LABELS[s])}</option>`).join('')}</select></label>
      <button class="btn-primary" id="mfSave" type="submit">Save order</button></form>`);
    document.getElementById('aoForm').addEventListener('submit', async ev => {
      ev.preventDefault();
      const btn = document.getElementById('mfSave'); if (btn.disabled) return;
      const v = id => document.getElementById(id).value.trim();
      const items = v('mfItems').split('\n').map(x => x.trim()).filter(Boolean).join(';');
      const row = normalizeImportRow({
        orderdate: v('mfDate'), customername: v('mfName'), phone: v('mfPhone'), address: v('mfAddr'),
        area: v('mfArea'), city: v('mfCity'), state: v('mfState'), pincode: v('mfPin'), status: v('mfStatus'), items
      }, 1);
      const [c] = classifyImport([row], getOrders());
      if (c.verdict === 'invalid') return showToast('Please fix: ' + c.errors.join('; '), 'error');
      if (c.verdict === 'duplicate') return showToast('This looks like an order that already exists (same phone, items, total and day).', 'error');
      btn.disabled = true; btn.textContent = 'Saving…';
      try {
        const r = await service.importRows([c], 'manual-' + Date.now().toString(36));
        if (r.failed.length) throw new Error(r.failed[0].error);
        closeModal(); showToast(`Saved as ${r.imported[0].orderNo}`, 'success');
      } catch (err) { btn.disabled = false; btn.textContent = 'Save order'; showToast('Could not save: ' + (err.message || err.code), 'error'); }
    });
  }

  return { render, refresh, ui };
}
