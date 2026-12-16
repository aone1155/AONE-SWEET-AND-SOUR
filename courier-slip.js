/* courier-slip.js — minimal, ink-efficient courier slips (print / PDF / share, single or bulk).
   - drawing code is canvas based (works for English, Hindi and Gujarati names using system fonts)
   - the PDF is written by a tiny built-in writer (one JPEG page per slip, exact page size) → no external libraries
   - the same renderer drives the preview, the PDF and the print job, so they always match. */
import { deliverTo, SENDER } from './order-core.js';

export const PAPER = {
  a4:       { label: 'A4 (210 × 297 mm)',            w: 210,   h: 297,   dpi: 150, boxW: 170, margin: 14 },
  a6:       { label: 'A6 (105 × 148 mm)',            w: 105,   h: 148,   dpi: 200, boxW: 97,  margin: 4 },
  label4x6: { label: 'Thermal label 4 × 6 in',       w: 101.6, h: 152.4, dpi: 203, boxW: 94,  margin: 3.5 }
};
const FONT = '"Noto Sans","Noto Sans Devanagari","Noto Sans Gujarati","Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif';
const INK = '#222222', INK_SOFT = '#444444', HEAD = '#2b2b2b', RULE = '#8a8a8a';

/* ---------- layout: returns draw commands in local units + the height of the slip box ---------- */
function wrap(ctx, text, maxW) {
  const out = [];
  String(text).split(/\r?\n/).forEach(par => {
    let line = '';
    par.split(/\s+/).filter(Boolean).forEach(word => {
      const tryLine = line ? line + ' ' + word : word;
      if (ctx.measureText(tryLine).width <= maxW) { line = tryLine; return; }
      if (line) { out.push(line); line = ''; }
      if (ctx.measureText(word).width <= maxW) { line = word; return; }
      let chunk = '';                                           // very long token: break by characters
      for (const ch of word) {
        if (ctx.measureText(chunk + ch).width > maxW && chunk) { out.push(chunk); chunk = ch; } else chunk += ch;
      }
      line = chunk;
    });
    out.push(line || '');
  });
  return out.length ? out : [''];
}

export function layoutSlip(ctx, order, u) {
  const P = deliverTo(order);
  const pad = 5 * u, W = 100 * u, labelW = 19 * u, valW = W - 2 * pad - labelW;
  const f = { head: 3.4 * u, label: 3.1 * u, value: 3.7 * u, ref: 2.8 * u };
  const font = (px, weight) => `${weight} ${px}px ${FONT}`;
  const cmds = [];
  let y = pad;
  const text = (x, yy, s, px, weight, color, align = 'left') => cmds.push({ t: 'text', x, y: yy, s, font: font(px, weight), color, align });
  const line = (yy, color, w) => cmds.push({ t: 'line', x1: pad, x2: W - pad, y: yy, color, w });

  const heading = (title, ref) => {
    text(pad, y + f.head, title, f.head, 700, HEAD);
    if (ref) text(W - pad, y + f.head, ref, f.ref, 500, INK_SOFT, 'right');
    y += f.head * 1.55; line(y, RULE, 0.3 * u); y += 2.6 * u;
  };
  const field = (label, value, bold) => {
    ctx.font = font(f.value, bold ? 700 : 400);
    const lines = wrap(ctx, value, valW);
    const lh = f.value * 1.42;
    text(pad, y + f.value, label, f.label, 600, INK_SOFT);
    lines.forEach((ln, i) => text(pad + labelW, y + f.value + i * lh, ln, f.value, bold ? 700 : 400, INK));
    y += lines.length * lh + 1.5 * u;
  };

  heading('DELIVER TO', order.orderNo ? 'Ref: ' + order.orderNo : '');
  field('Name:', P.name, true);
  field('Address:', P.address);
  field('City:', P.city);            // City and State are ALWAYS separate lines, never merged into the address
  field('State:', P.state);
  field('Pincode:', P.pincode);
  field('Phone:', P.phone, true);

  y += 2.2 * u; line(y, RULE, 0.3 * u); y += 4.6 * u;

  heading('FROM');
  field('Name:', SENDER.name, true);
  field('Address:', SENDER.address);
  field('Pincode:', SENDER.pincode);
  field('City:', SENDER.city);
  field('State:', SENDER.state);
  field('Phone:', SENDER.phone, true);

  return { cmds, width: W, height: y + 2.2 * u };
}

/* Draw one slip on a (new or reused) canvas of the paper size. Works with browser canvas and @napi-rs/canvas. */
export function renderSlip(canvas, order, paperKey = 'a4', dpiOverride) {
  const p = PAPER[paperKey] || PAPER.a4;
  const dpi = dpiOverride || p.dpi;
  const pxmm = dpi / 25.4;
  canvas.width = Math.round(p.w * pxmm); canvas.height = Math.round(p.h * pxmm);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.textBaseline = 'alphabetic';
  let u = (p.boxW * pxmm) / 100;
  let lay = layoutSlip(ctx, order, u);
  const availH = (p.h - 2 * p.margin) * pxmm;
  for (let i = 0; i < 3 && lay.height > availH; i++) { u *= (availH / lay.height) * 0.995; lay = layoutSlip(ctx, order, u); }
  const ox = (canvas.width - lay.width) / 2, oy = p.margin * pxmm;
  ctx.strokeStyle = RULE; ctx.lineWidth = Math.max(1, 0.3 * u);
  ctx.strokeRect(ox, oy, lay.width, lay.height);
  lay.cmds.forEach(c => {
    if (c.t === 'line') { ctx.strokeStyle = c.color; ctx.lineWidth = Math.max(1, c.w); ctx.beginPath(); ctx.moveTo(ox + c.x1, oy + c.y); ctx.lineTo(ox + c.x2, oy + c.y); ctx.stroke(); }
    else { ctx.font = c.font; ctx.fillStyle = c.color; ctx.textAlign = c.align; ctx.fillText(c.s, ox + c.x, oy + c.y); }
  });
  return { widthMm: p.w, heightMm: p.h };
}

/* ---------- PDF writer: pages = [{ jpeg: Uint8Array, pxW, pxH, mmW, mmH }] ---------- */
export function buildPdf(pages) {
  if (!pages.length) throw new Error('No pages to write');
  const enc = s => { const a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i) & 255; return a; };
  const chunks = []; let off = 0; const offsets = {};
  const push = u8 => { chunks.push(u8); off += u8.length; };
  const text = s => push(enc(s));
  const obj = (n, body) => { offsets[n] = off; text(`${n} 0 obj\n${body}\nendobj\n`); };
  const num = v => (Math.round(v * 100) / 100).toString();
  text('%PDF-1.4\n'); push(new Uint8Array([0x25, 0xE2, 0xE3, 0xCF, 0xD3, 0x0A]));
  const kids = pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ');
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, `<< /Type /Pages /Kids [${kids}] /Count ${pages.length} >>`);
  pages.forEach((pg, i) => {
    const w = pg.mmW * 72 / 25.4, h = pg.mmH * 72 / 25.4;
    const pageN = 3 + i * 3, contentN = pageN + 1, imgN = pageN + 2;
    obj(pageN, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${num(w)} ${num(h)}] /Resources << /XObject << /Im0 ${imgN} 0 R >> /ProcSet [/PDF /ImageC] >> /Contents ${contentN} 0 R >>`);
    const content = `q ${num(w)} 0 0 ${num(h)} 0 0 cm /Im0 Do Q`;
    obj(contentN, `<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
    offsets[imgN] = off;
    text(`${imgN} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${pg.pxW} /Height ${pg.pxH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${pg.jpeg.length} >>\nstream\n`);
    push(pg.jpeg); text('\nendstream\nendobj\n');
  });
  const total = 2 + pages.length * 3;
  const xrefAt = off;
  let xref = `xref\n0 ${total + 1}\n0000000000 65535 f \n`;
  for (let n = 1; n <= total; n++) xref += String(offsets[n]).padStart(10, '0') + ' 00000 n \n';
  text(xref + `trailer\n<< /Size ${total + 1} /Root 1 0 R >>\nstartxref\n${xrefAt}\n%%EOF\n`);
  const out = new Uint8Array(off); let p = 0; chunks.forEach(c => { out.set(c, p); p += c.length; });
  return out;
}

/* ---------- browser UI ---------- */
const CSS = `
.cs-ov{position:fixed;inset:0;z-index:100000;background:rgba(20,20,20,.55);display:flex;align-items:stretch;justify-content:center;font-family:Poppins,system-ui,sans-serif}
.cs-box{background:#fff;width:100%;max-width:760px;display:flex;flex-direction:column;max-height:100dvh}
.cs-head{display:flex;align-items:center;justify-content:space-between;gap:.5rem;padding:.8rem 1rem;border-bottom:1px solid #e5e5e5}
.cs-head h2{font-size:1rem;margin:0;font-weight:600;color:#222}
.cs-x{border:0;background:none;font-size:1.5rem;line-height:1;cursor:pointer;padding:.2rem .5rem;color:#444}
.cs-bar{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;padding:.7rem 1rem;border-bottom:1px solid #eee;background:#fafafa}
.cs-bar select{padding:.5rem;border:1px solid #bbb;border-radius:8px;font:inherit;font-size:.85rem;max-width:100%}
.cs-btn{border:1px solid #bbb;background:#fff;color:#222;border-radius:8px;padding:.55rem .9rem;font:inherit;font-size:.85rem;font-weight:600;cursor:pointer;min-height:40px}
.cs-btn.pri{background:#222;color:#fff;border-color:#222}
.cs-btn:disabled{opacity:.5;cursor:default}
.cs-btn:focus-visible,.cs-x:focus-visible,.cs-bar select:focus-visible{outline:2px solid #1a56db;outline-offset:2px}
.cs-status{font-size:.8rem;color:#555;margin-left:auto}
.cs-prev{overflow:auto;padding:1rem;background:#ececec;flex:1}
.cs-page{background:#fff;margin:0 auto 1rem;max-width:100%;box-shadow:0 1px 4px rgba(0,0,0,.2)}
.cs-page canvas{display:block;width:100%;height:auto}
.cs-cap{font-size:.72rem;color:#666;text-align:center;margin:.2rem 0 .4rem}
@media(max-width:520px){.cs-bar .cs-btn{flex:1 1 30%}.cs-status{width:100%;margin:0}}
`;
function ensureCss() {
  if (document.getElementById('cs-css')) return;
  const s = document.createElement('style'); s.id = 'cs-css'; s.textContent = CSS; document.head.appendChild(s);
}
const tick = () => new Promise(r => setTimeout(r, 0));
const canvasToJpeg = (canvas, q = 0.92) => new Promise((res, rej) => canvas.toBlob(async b => {
  if (!b) return rej(new Error('Could not encode slip image'));
  res(new Uint8Array(await b.arrayBuffer()));
}, 'image/jpeg', q));

export function slipFileName(orders) {
  if (orders.length === 1) return `Courier-Slip-${orders[0].orderNo || orders[0].id}.pdf`;
  return `Courier-Slips-${orders.length}-orders.pdf`;
}

export async function makePdfBlob(orders, paperKey, onProgress = () => {}) {
  const p = PAPER[paperKey] || PAPER.a4, pages = [];
  for (let i = 0; i < orders.length; i++) {
    const c = document.createElement('canvas');
    renderSlip(c, orders[i], paperKey);
    pages.push({ jpeg: await canvasToJpeg(c), pxW: c.width, pxH: c.height, mmW: p.w, mmH: p.h });
    c.width = c.height = 1;                                  // release memory early
    onProgress(i + 1, orders.length); await tick();
  }
  return new Blob([buildPdf(pages)], { type: 'application/pdf' });
}

export function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

export function openSlipViewer(orders, { showToast = () => {} } = {}) {
  if (!orders || !orders.length) { showToast('Select at least one order', 'error'); return; }
  ensureCss();
  const prevFocus = document.activeElement;
  const ov = document.createElement('div'); ov.className = 'cs-ov';
  ov.innerHTML = `<div class="cs-box" role="dialog" aria-modal="true" aria-label="Courier slip">
    <div class="cs-head"><h2>${orders.length === 1 ? 'Courier slip · ' + (orders[0].orderNo || '') : orders.length + ' courier slips'}</h2><button class="cs-x" aria-label="Close">×</button></div>
    <div class="cs-bar">
      <label class="sr-only" for="csPaper" style="position:absolute;left:-9999px">Paper size</label>
      <select id="csPaper">${Object.entries(PAPER).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join('')}</select>
      <button class="cs-btn pri" data-a="pdf">Download PDF</button>
      <button class="cs-btn" data-a="share">Share</button>
      <button class="cs-btn" data-a="print">Direct Print</button>
      <span class="cs-status" aria-live="polite"></span>
    </div>
    <div class="cs-prev"></div></div>`;
  document.body.appendChild(ov);
  document.body.style.overflow = 'hidden';
  const $ = s => ov.querySelector(s);
  const prev = $('.cs-prev'), status = $('.cs-status'), sel = $('#csPaper');
  const btns = [...ov.querySelectorAll('.cs-btn')];
  let pdfBlob = null, pdfFor = '', busy = false, closed = false;

  const setBusy = (b, msg = '') => { busy = b; btns.forEach(x => x.disabled = b); status.textContent = msg; };
  const close = () => { closed = true; ov.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', onKey); if (prevFocus && prevFocus.focus) prevFocus.focus(); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  $('.cs-x').addEventListener('click', close);
  ov.addEventListener('click', e => { if (e.target === ov) close(); });

  async function renderPreview() {
    prev.innerHTML = ''; const key = sel.value;
    setBusy(true, 'Preparing preview…');
    for (let i = 0; i < orders.length && !closed; i++) {
      const wrapEl = document.createElement('div');
      const c = document.createElement('canvas'); renderSlip(c, orders[i], key, 72);
      const cap = document.createElement('div'); cap.className = 'cs-cap'; cap.textContent = `${orders[i].orderNo || ''} · page ${i + 1} of ${orders.length}`;
      const pg = document.createElement('div'); pg.className = 'cs-page';
      pg.style.maxWidth = Math.min(560, 150 + (PAPER[key].w / 210) * 410) + 'px'; pg.appendChild(c);
      wrapEl.append(pg, cap); prev.appendChild(wrapEl);
      if (i % 5 === 4) await tick();
    }
    setBusy(false, `${orders.length} slip${orders.length > 1 ? 's' : ''} ready`);
  }
  async function getPdf() {
    const key = sel.value;
    if (pdfBlob && pdfFor === key) return pdfBlob;
    setBusy(true, 'Creating PDF…');
    try { pdfBlob = await makePdfBlob(orders, key, (d, n) => { status.textContent = `Creating PDF… ${d}/${n}`; }); pdfFor = key; return pdfBlob; }
    finally { setBusy(false, 'PDF ready'); }
  }
  sel.addEventListener('change', () => { pdfBlob = null; renderPreview(); });

  ov.querySelectorAll('.cs-btn').forEach(b => b.addEventListener('click', async () => {
    if (busy) return;
    const a = b.dataset.a;
    try {
      if (a === 'pdf') { downloadBlob(await getPdf(), slipFileName(orders)); showToast('PDF downloaded', 'success'); }
      else if (a === 'share') {
        const blob = await getPdf(), file = new File([blob], slipFileName(orders), { type: 'application/pdf' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try { await navigator.share({ files: [file], title: orders.length === 1 ? 'Courier slip ' + (orders[0].orderNo || '') : orders.length + ' courier slips' }); }
          catch (e) {
            if (e && e.name === 'AbortError') return;                       // user closed the share sheet
            if (e && e.name === 'NotAllowedError') { showToast('PDF is ready — tap Share once more', 'error'); return; }
            throw e;
          }
        } else { downloadBlob(blob, file.name); showToast('Sharing files is not supported in this browser — PDF downloaded instead', 'success'); }
      } else if (a === 'print') await directPrint();
    } catch (err) { console.error(err); showToast('Could not complete: ' + (err.message || err), 'error'); setBusy(false, ''); }
  }));

  async function directPrint() {
    const key = sel.value, p = PAPER[key];
    setBusy(true, 'Preparing print…');
    const urls = [];
    for (let i = 0; i < orders.length; i++) {
      const c = document.createElement('canvas'); renderSlip(c, orders[i], key);
      urls.push(URL.createObjectURL(new Blob([await canvasToJpeg(c, 0.9)], { type: 'image/jpeg' })));
      c.width = c.height = 1; await tick();
    }
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>Courier slips</title><style>
      @page{size:${p.w}mm ${p.h}mm;margin:0}html,body{margin:0;padding:0;background:#fff}
      img{display:block;width:${p.w}mm;height:${p.h}mm;page-break-after:always;break-after:page}img:last-child{page-break-after:auto;break-after:auto}
      </style></head><body>${urls.map(u => `<img src="${u}" alt="Courier slip">`).join('')}</body></html>`;
    const f = document.createElement('iframe');
    f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
    document.body.appendChild(f);
    f.srcdoc = html;
    await new Promise(res => { f.onload = res; });
    const imgs = [...f.contentDocument.images];
    await Promise.all(imgs.map(im => im.complete ? 1 : new Promise(r => { im.onload = im.onerror = r; })));
    setBusy(false, 'Print dialog opened');
    f.contentWindow.focus(); f.contentWindow.print();
    setTimeout(() => { f.remove(); urls.forEach(u => URL.revokeObjectURL(u)); }, 120000);
  }

  renderPreview();
  $('.cs-btn.pri').focus();
}
