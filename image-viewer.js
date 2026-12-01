/* Full-screen product image viewer (classic script).  SSViewer.open(urls, startIndex, altText)
   Pinch-zoom + drag-pan (touch), double-tap / double-click zoom, mouse wheel zoom, arrows & swipe to
   switch images, close button / Esc. Loads the original (full-size) image URL passed in. */
(function () {
  'use strict';
  if (window.SSViewer) return;
  var MAX = 5, MIN = 1;
  var css = [
    '.ssv{position:fixed;inset:0;z-index:10100;background:rgba(0,0,0,.96);display:none;touch-action:none;user-select:none;-webkit-user-select:none;overscroll-behavior:contain}',
    '.ssv.open{display:block}',
    '.ssv-stage{position:absolute;inset:0;overflow:hidden;display:flex;align-items:center;justify-content:center}',
    '.ssv-img{max-width:100%;max-height:100%;object-fit:contain;transform-origin:50% 50%;will-change:transform;-webkit-user-drag:none;pointer-events:none}',
    '.ssv-btn{position:absolute;z-index:2;border:0;border-radius:50%;width:44px;height:44px;background:rgba(255,255,255,.18);color:#fff;font-size:1.15rem;cursor:pointer;display:flex;align-items:center;justify-content:center;-webkit-tap-highlight-color:transparent}',
    '.ssv-btn:hover{background:rgba(255,255,255,.32)}',
    '.ssv-x{top:calc(12px + env(safe-area-inset-top,0px));right:12px}',
    '.ssv-prev{left:10px;top:50%;margin-top:-22px}.ssv-next{right:10px;top:50%;margin-top:-22px}',
    '.ssv-count{position:absolute;z-index:2;top:calc(20px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);color:#fff;font:600 .85rem Poppins,sans-serif;background:rgba(255,255,255,.15);border-radius:999px;padding:.15rem .7rem}',
    '.ssv-hint{position:absolute;z-index:2;bottom:calc(14px + env(safe-area-inset-bottom,0px));left:0;right:0;text-align:center;color:rgba(255,255,255,.7);font:.72rem Poppins,sans-serif;pointer-events:none}',
    '.ssv-load{position:absolute;width:34px;height:34px;border:3px solid rgba(255,255,255,.3);border-top-color:#fff;border-radius:50%;animation:ssvSpin .8s linear infinite;display:none}',
    '.ssv-load.on{display:block}@keyframes ssvSpin{to{transform:rotate(360deg)}}',
    '.ssv.single .ssv-prev,.ssv.single .ssv-next,.ssv.single .ssv-count{display:none}'
  ].join('');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var root, stage, img, loader, urls = [], idx = 0, alt = '';
  var s = 1, tx = 0, ty = 0;
  var pts = new Map(), startDist = 0, startScale = 1, startMid = null, startT = null;
  var dragStart = null, moved = false, lastTap = 0, lastTapX = 0, lastTapY = 0, lastFocus;

  function build() {
    root = document.createElement('div'); root.className = 'ssv';
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Product image viewer');
    root.innerHTML = '<div class="ssv-stage"><div class="ssv-load"></div><img class="ssv-img" alt="" draggable="false"></div>' +
      '<div class="ssv-count"></div>' +
      '<button type="button" class="ssv-btn ssv-x" aria-label="Close image viewer"><i class="fas fa-times"></i></button>' +
      '<button type="button" class="ssv-btn ssv-prev" aria-label="Previous image"><i class="fas fa-chevron-left"></i></button>' +
      '<button type="button" class="ssv-btn ssv-next" aria-label="Next image"><i class="fas fa-chevron-right"></i></button>' +
      '<div class="ssv-hint">Pinch or double-tap to zoom &middot; drag to move</div>';
    document.body.appendChild(root);
    stage = root.querySelector('.ssv-stage'); img = root.querySelector('.ssv-img'); loader = root.querySelector('.ssv-load');
    root.querySelector('.ssv-x').addEventListener('click', close);
    root.querySelector('.ssv-prev').addEventListener('click', function (e) { e.stopPropagation(); go(-1); });
    root.querySelector('.ssv-next').addEventListener('click', function (e) { e.stopPropagation(); go(1); });
    root.querySelectorAll('.ssv-btn').forEach(function (b) { b.addEventListener('pointerdown', function (e) { e.stopPropagation(); }); });
    stage.addEventListener('pointerdown', down); stage.addEventListener('pointermove', move);
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    stage.addEventListener('wheel', wheel, { passive: false });
    stage.addEventListener('dblclick', function (e) { if (e.pointerType !== 'touch') toggleZoom(e.clientX, e.clientY); });
    document.addEventListener('keydown', function (e) {
      if (!root.classList.contains('open')) return;
      if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') go(-1); else if (e.key === 'ArrowRight') go(1);
      else if (e.key === '+' || e.key === '=') zoomAt(innerWidth / 2, innerHeight / 2, s * 1.4); else if (e.key === '-') zoomAt(innerWidth / 2, innerHeight / 2, s / 1.4);
    });
    window.addEventListener('resize', function () { if (root.classList.contains('open')) { clamp(); apply(); } });
  }

  function apply() { img.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + s + ')'; img.style.cursor = s > 1 ? 'grab' : ''; }
  function clamp() {
    var W = stage.clientWidth, H = stage.clientHeight, w = img.offsetWidth * s, h = img.offsetHeight * s;
    var mx = Math.max(0, (w - W) / 2), my = Math.max(0, (h - H) / 2);
    tx = Math.min(mx, Math.max(-mx, tx)); ty = Math.min(my, Math.max(-my, ty));
    if (s <= 1) { tx = 0; ty = 0; }
  }
  // zoom keeping the screen point (cx, cy) fixed
  function zoomAt(cx, cy, ns) {
    ns = Math.min(MAX, Math.max(MIN, ns));
    var r = stage.getBoundingClientRect(), px = cx - (r.left + r.width / 2), py = cy - (r.top + r.height / 2);
    var ix = (px - tx) / s, iy = (py - ty) / s;
    s = ns; tx = px - ix * s; ty = py - iy * s; clamp(); apply();
  }
  function toggleZoom(cx, cy) { zoomAt(cx, cy, s > 1.05 ? 1 : 2.5); }
  function wheel(e) { e.preventDefault(); zoomAt(e.clientX, e.clientY, s * (e.deltaY < 0 ? 1.15 : 1 / 1.15)); }

  function down(e) {
    try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    moved = false;
    if (pts.size === 2) {
      var a = Array.from(pts.values());
      startDist = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); startScale = s;
      startMid = { x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2 }; dragStart = null;
    } else if (pts.size === 1) { dragStart = { x: e.clientX, y: e.clientY, tx: tx, ty: ty }; }
  }
  function move(e) {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2 && startDist) {
      var a = Array.from(pts.values()), d = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y);
      zoomAt((a[0].x + a[1].x) / 2, (a[0].y + a[1].y) / 2, startScale * d / startDist); moved = true;
    } else if (pts.size === 1 && dragStart) {
      var dx = e.clientX - dragStart.x, dy = e.clientY - dragStart.y;
      if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
      if (s > 1) { tx = dragStart.tx + dx; ty = dragStart.ty + dy; clamp(); apply(); }
    }
  }
  function up(e) {
    var had = pts.has(e.pointerId), p = pts.get(e.pointerId);
    pts.delete(e.pointerId);
    if (!had) return;
    if (pts.size < 2) startDist = 0;
    if (pts.size === 1) { var r = Array.from(pts.values())[0]; dragStart = { x: r.x, y: r.y, tx: tx, ty: ty }; return; }
    if (pts.size === 0 && dragStart && p && e.type === 'pointerup') {
      var dx = e.clientX - dragStart.x, dy = e.clientY - dragStart.y;
      if (s <= 1.02 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) { go(dx < 0 ? 1 : -1); dragStart = null; return; }
      if (!moved && e.pointerType !== 'mouse') {          // touch double-tap
        var now = Date.now();
        if (now - lastTap < 320 && Math.hypot(e.clientX - lastTapX, e.clientY - lastTapY) < 40) { toggleZoom(e.clientX, e.clientY); lastTap = 0; }
        else { lastTap = now; lastTapX = e.clientX; lastTapY = e.clientY; }
      }
    }
    dragStart = null;
  }

  function show() {
    s = 1; tx = 0; ty = 0; apply();
    var url = urls[idx];
    root.classList.toggle('single', urls.length < 2);
    root.querySelector('.ssv-count').textContent = (idx + 1) + ' / ' + urls.length;
    loader.classList.add('on'); img.style.opacity = '.0';
    var tmp = new Image();
    tmp.onload = tmp.onerror = function () {
      if (urls[idx] !== url) return;
      img.src = tmp.naturalWidth ? url : 'placeholder-product.svg'; img.alt = alt + ' (' + (idx + 1) + ' of ' + urls.length + ')';
      img.style.opacity = '1'; loader.classList.remove('on');
    };
    tmp.src = url;
    [idx - 1, idx + 1].forEach(function (i) { if (urls[i]) { var pre = new Image(); pre.src = urls[i]; } });
  }
  function go(d) { if (urls.length < 2) return; idx = (idx + d + urls.length) % urls.length; show(); }

  function open(list, start, altText) {
    urls = (list || []).filter(Boolean); if (!urls.length) return;
    if (!root) build();
    idx = Math.min(Math.max(0, start || 0), urls.length - 1); alt = altText || 'Product image';
    lastFocus = document.activeElement; pts.clear();
    root.classList.add('open'); document.body.style.overflow = 'hidden';
    show(); root.querySelector('.ssv-x').focus();
  }
  function close() {
    if (!root) return; root.classList.remove('open'); document.body.style.overflow = ''; pts.clear();
    if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (e) {}
  }
  window.SSViewer = { open: open, close: close };
})();
