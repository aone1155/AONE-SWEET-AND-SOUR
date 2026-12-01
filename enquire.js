/* Enquire Now: button + popup for product cards. Requires order-rules.js and site-config.js.
   Public API:  SSEnquire.button(product) -> <button>,  SSEnquire.open(product)
   No login needed. Opens the business WhatsApp chat (number from site-config.js). */
(function () {
  'use strict';
  var R = window.SSOrder;
  if (!R || window.SSEnquire) return;

  var css = [
    '.ss-enquire{margin-top:.4rem;border:0;border-radius:var(--ss-btn-radius,10px);background:transparent;color:var(--ss-primary,var(--primary-blue,#0F4C81));box-shadow:inset 0 0 0 1.5px var(--ss-primary,var(--primary-blue,#0F4C81));font:600 .82rem Poppins,sans-serif;padding:.55rem .6rem;cursor:pointer;width:100%;display:flex;align-items:center;justify-content:center;gap:.4rem;-webkit-tap-highlight-color:transparent}',
    '.ss-enquire:active{transform:scale(.97)}.ss-enquire[disabled]{opacity:.55;cursor:default}',
    '.product-card>.ss-enquire{margin-top:.5rem}',
    '.sse-back{position:fixed;inset:0;z-index:10050;background:rgba(0,0,0,.55);display:none;align-items:flex-end;justify-content:center;padding:0;overscroll-behavior:contain}',
    '.sse-back.open{display:flex}',
    '.sse-box{background:var(--white,#fff);color:var(--dark-text,#25211E);width:100%;max-width:480px;max-height:94vh;max-height:94dvh;overflow-y:auto;border-radius:18px 18px 0 0;padding:1rem 1rem calc(1rem + env(safe-area-inset-bottom,0px));font-family:Poppins,sans-serif;position:relative;-webkit-overflow-scrolling:touch}',
    '@media(min-width:600px){.sse-back{align-items:center;padding:1rem}.sse-box{border-radius:18px}}',
    '.sse-head{display:flex;align-items:center;justify-content:space-between;gap:.6rem;margin-bottom:.7rem}',
    '.sse-head img{height:38px;width:auto;object-fit:contain}',
    '.sse-x{border:0;background:var(--gray-100,#f3f4f6);width:36px;height:36px;border-radius:50%;font-size:1rem;cursor:pointer;color:inherit}',
    '.sse-prod{display:flex;gap:.8rem;align-items:flex-start}',
    '.sse-img{flex:0 0 96px;width:96px;height:96px;border-radius:12px;background:var(--gray-100,#f3f4f6);object-fit:contain}',
    '.sse-name{font-weight:700;font-size:1rem;line-height:1.3;margin:0 0 .2rem;word-break:break-word}',
    '.sse-price{font-weight:700;color:var(--primary-blue,#0F4C81);font-size:1.05rem}',
    '.sse-old{text-decoration:line-through;opacity:.55;font-weight:400;font-size:.85rem;margin-left:.4rem}',
    '.sse-desc{font-size:.8rem;opacity:.85;margin:.6rem 0 0;line-height:1.5;max-height:5.4em;overflow-y:auto;word-break:break-word}',
    '.sse-info{display:flex;flex-wrap:wrap;gap:.35rem;margin:.6rem 0 0;font-size:.72rem}',
    '.sse-info span{background:var(--gray-100,#f3f4f6);border-radius:999px;padding:.2rem .6rem}',
    '.sse-row{display:flex;align-items:center;justify-content:space-between;gap:.6rem;margin-top:.9rem}',
    '.sse-qty{display:inline-flex;align-items:center;border:1.5px solid var(--gray-200,#e5e7eb);border-radius:999px;overflow:hidden}',
    '.sse-qty button{width:38px;height:38px;border:0;background:transparent;font-size:1rem;cursor:pointer;color:inherit}',
    '.sse-qty button[disabled]{opacity:.35}.sse-qty span{min-width:2.2rem;text-align:center;font-weight:700}',
    '.sse-total{text-align:right;font-size:.75rem;opacity:.8}.sse-total b{display:block;font-size:1.2rem;opacity:1;color:var(--primary-blue,#0F4C81)}',
    '.sse-min{margin-top:.7rem;padding:.6rem .75rem;border-radius:10px;font-size:.8rem;line-height:1.4;background:#FFF4E5;color:#8a4b00;border:1px solid #F5C98A}',
    '.sse-min.ok{background:#EAF8EF;color:#14532d;border-color:#9ad8b0}',
    '.sse-f{display:block;margin-top:.7rem;font-size:.78rem;font-weight:600}',
    '.sse-f input{display:block;width:100%;box-sizing:border-box;margin-top:.25rem;padding:.65rem .75rem;border:1.5px solid var(--gray-200,#e5e7eb);border-radius:10px;font:400 16px Poppins,sans-serif;background:var(--white,#fff);color:inherit}',
    '.sse-f input.bad{border-color:#dc2626}.sse-err{display:none;color:#dc2626;font-size:.72rem;font-weight:400;margin-top:.2rem}.sse-f input.bad+.sse-err{display:block}',
    '.sse-wa{margin-top:1rem;width:100%;border:0;border-radius:var(--ss-btn-radius,10px);background:#25D366;color:#fff;font:700 .95rem Poppins,sans-serif;padding:.8rem;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:.5rem}',
    '.sse-wa[disabled]{background:#9aa3a0;cursor:not-allowed}',
    '.sse-note{font-size:.7rem;opacity:.75;margin:.6rem 0 0;text-align:center}'
  ].join('');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var back, box, cur, qty = 1, lastFocus;

  function norm(p) {
    var imgs = (p.images || []).map(function (i) { return i && i.url; }).filter(Boolean);
    var img = p.thumbnail || imgs[0] || p.image || 'placeholder-product.svg';
    var abs = img; try { abs = new URL(img, location.href).href; } catch (e) {}
    return {
      id: p.id, name: String(p.name || 'Product'), price: Number(p.price) || 0, oldPrice: Number(p.oldPrice) || 0,
      img: img, imgAbs: abs, desc: String(p.description || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(),
      category: p.categoryName || p.category || '', sku: p.sku || '', brand: p.brand || '',
      flavours: Array.isArray(p.flavours) ? p.flavours : [], inStock: p.inStock !== false
    };
  }

  function build() {
    back = document.createElement('div'); back.className = 'sse-back';
    back.innerHTML = '<div class="sse-box" role="dialog" aria-modal="true" aria-labelledby="sseName">' +
      '<div class="sse-head"><img src="logo.png" alt="Sweet &amp; Sour" onerror="this.style.display=\'none\'"><button type="button" class="sse-x" aria-label="Close">&times;</button></div>' +
      '<div class="sse-prod"><img class="sse-img" alt=""><div><h3 class="sse-name" id="sseName"></h3><div class="sse-price"></div></div></div>' +
      '<p class="sse-desc"></p><div class="sse-info"></div>' +
      '<div class="sse-row"><div class="sse-qty"><button type="button" class="sse-m" aria-label="Decrease quantity">&minus;</button><span class="sse-q" aria-live="polite">1</span><button type="button" class="sse-p" aria-label="Increase quantity">+</button></div>' +
      '<div class="sse-total">Total amount<b class="sse-t"></b></div></div>' +
      '<div class="sse-min" role="status"></div>' +
      '<label class="sse-f">Your name<input type="text" class="sse-n" autocomplete="name" maxlength="60" placeholder="Enter your name"><span class="sse-err">Please enter a valid name.</span></label>' +
      '<label class="sse-f">Mobile number<input type="tel" class="sse-mb" inputmode="numeric" autocomplete="tel" maxlength="20" placeholder="10-digit mobile number"><span class="sse-err">Please enter a valid 10-digit mobile number.</span></label>' +
      '<button type="button" class="sse-wa"><i class="fab fa-whatsapp"></i> Enquire on WhatsApp</button>' +
      '<p class="sse-note"></p></div>';
    document.body.appendChild(back);
    box = back.firstChild;
    back.addEventListener('click', function (e) { if (e.target === back) close(); });
    box.querySelector('.sse-x').addEventListener('click', close);
    box.querySelector('.sse-m').addEventListener('click', function () { if (qty > 1) { qty--; refresh(); } });
    box.querySelector('.sse-p').addEventListener('click', function () { if (qty < 999) { qty++; refresh(); } });
    box.querySelector('.sse-n').addEventListener('input', refresh);
    box.querySelector('.sse-mb').addEventListener('input', refresh);
    box.querySelector('.sse-wa').addEventListener('click', send);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && back.classList.contains('open')) close(); });
    box.querySelector('.sse-note').textContent = R.DELIVERY_MSG;
  }

  function refresh(touched) {
    var total = R.lineTotal(cur.price, qty), ok = R.meetsMinimum(total);
    box.querySelector('.sse-q').textContent = qty;
    box.querySelector('.sse-m').disabled = qty <= 1;
    box.querySelector('.sse-t').textContent = R.inr(total);
    var m = box.querySelector('.sse-min');
    m.className = 'sse-min' + (ok ? ' ok' : '');
    m.textContent = ok ? 'Minimum order of ' + R.inr(R.MIN_ORDER) + ' met. You can send your enquiry.'
      : 'Minimum order value is ' + R.inr(R.MIN_ORDER) + '. Add ' + R.inr(R.remaining(total)) + ' more (increase quantity) to continue.';
    var n = box.querySelector('.sse-n'), mb = box.querySelector('.sse-mb');
    var nOk = R.validName(n.value), mOk = R.validMobile(mb.value);
    n.classList.toggle('bad', !!n.value && !nOk); mb.classList.toggle('bad', !!mb.value && !mOk);
    box.querySelector('.sse-wa').disabled = !(ok && nOk && mOk && cur.inStock && cur.price > 0);
  }

  function open(p) {
    cur = norm(p || {});
    if (!cur.id && !cur.name) return;
    if (!back) build();
    qty = 1; lastFocus = document.activeElement;
    var img = box.querySelector('.sse-img');
    img.onerror = function () { img.onerror = null; img.src = 'placeholder-product.svg'; };
    img.src = cur.img; img.alt = cur.name;
    box.querySelector('.sse-name').textContent = cur.name;
    var pr = box.querySelector('.sse-price');
    pr.textContent = R.inr(cur.price);
    if (cur.oldPrice > cur.price) { var o = document.createElement('span'); o.className = 'sse-old'; o.textContent = R.inr(cur.oldPrice); pr.appendChild(o); }
    var d = box.querySelector('.sse-desc'); d.textContent = cur.desc; d.style.display = cur.desc ? '' : 'none';
    var info = box.querySelector('.sse-info'); info.textContent = '';
    [cur.category && 'Category: ' + cur.category, cur.brand && 'Brand: ' + cur.brand, cur.sku && 'SKU: ' + cur.sku,
      cur.flavours.length && 'Flavours: ' + cur.flavours.join(', '), cur.inStock ? 'In stock' : 'Out of stock']
      .filter(Boolean).forEach(function (t) { var s = document.createElement('span'); s.textContent = t; info.appendChild(s); });
    box.querySelector('.sse-n').value = ''; box.querySelector('.sse-mb').value = '';
    refresh();
    back.classList.add('open'); document.body.style.overflow = 'hidden';
    setTimeout(function () { box.querySelector('.sse-x').focus(); }, 0);
  }

  function close() {
    if (!back) return;
    back.classList.remove('open'); document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (e) {}
  }

  function send() {
    var n = box.querySelector('.sse-n').value.trim(), mb = R.cleanMobile(box.querySelector('.sse-mb').value);
    var total = R.lineTotal(cur.price, qty);
    // Re-validate at the moment of sending (never rely on the button state alone).
    if (!R.validName(n) || !R.validMobile(mb) || !R.validQty(qty) || !cur.inStock || !(cur.price > 0) || !R.meetsMinimum(total)) { refresh(); return; }
    var msg = 'Hello Sweet & Sour, I would like to enquire about this product.\n\n' +
      'Name: ' + n + '\nMobile: ' + mb + '\n\n' +
      'Product: ' + cur.name + '\nImage: ' + cur.imgAbs + '\nPrice: ' + R.inr(cur.price) + '\nQuantity: ' + qty + '\n' +
      'Total product amount: ' + R.inr(total) + '\nProduct link: ' + R.productUrl(cur.id) + '\n\n' +
      'Please share the delivery charges and confirm the delivery details for my address.';
    var url = R.waLink(msg);
    var w = window.open(url, '_blank', 'noopener');
    if (!w) location.href = url;   // WebView / popup-blocked fallback
    close();
  }

  function button(p) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'ss-enquire';
    b.innerHTML = '<i class="fab fa-whatsapp" aria-hidden="true"></i> Enquire Now';
    if (p && p.inStock === false) { b.disabled = true; b.textContent = 'Out of stock'; }
    b.addEventListener('click', function (e) { e.stopPropagation(); e.preventDefault(); open(p); });
    return b;
  }

  window.SSEnquire = { open: open, close: close, button: button };
})();
