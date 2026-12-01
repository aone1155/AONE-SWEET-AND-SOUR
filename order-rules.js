/* Shared order rules for Sweet & Sour (classic script, no build step needed).
   - MIN_ORDER (Rs 250) is defined ONCE here and reused by cart, checkout, Buy Now and Enquire Now.
   - WhatsApp number comes from site-config.js (window.SITE.whatsapp). Nothing is invented here.
   - Delivery charges are never calculated on the site; they are shared on WhatsApp. */
(function () {
  'use strict';
  var S = window.SITE || {};
  var MIN_ORDER = 250;
  var DELIVERY_MSG = 'Delivery charges will be shared on WhatsApp after you send your order.';
  // Same number the checkout page has always used; site-config.js is the single source of truth.
  var WHATSAPP = String(S.whatsapp || '917698242215').replace(/\D/g, '');

  function num(v) { v = Number(v); return isFinite(v) ? v : 0; }
  function inr(v) { return '\u20B9' + Math.round(num(v)).toLocaleString('en-IN'); }
  function lineTotal(price, qty) { return num(price) * Math.max(0, Math.floor(num(qty))); }
  function itemsSubtotal(items) {
    return (items || []).reduce(function (s, i) { return s + lineTotal(i.price, i.qty || 1); }, 0);
  }
  function remaining(total) { return Math.max(0, MIN_ORDER - num(total)); }
  function meetsMinimum(total) { return num(total) >= MIN_ORDER; }
  function validName(n) { return /^[A-Za-z\u0900-\u097F\u0A80-\u0AFF][A-Za-z\u0900-\u097F\u0A80-\u0AFF .'\-]{1,59}$/.test(String(n || '').trim()); }
  function validMobile(m) { return /^[6-9][0-9]{9}$/.test(String(m || '').replace(/[\s\-]/g, '').replace(/^(\+?91|0)(?=[0-9]{10}$)/, '')); }
  function cleanMobile(m) { return String(m || '').replace(/[\s\-]/g, '').replace(/^(\+?91|0)(?=[0-9]{10}$)/, ''); }
  function validQty(q) { q = Number(q); return Number.isInteger(q) && q >= 1 && q <= 999; }
  function productUrl(id) {
    var base = (S.domain || (location.origin || '')).replace(/\/+$/, '');
    return base + '/product.html?id=' + encodeURIComponent(id);
  }
  function waLink(text) { return 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(text); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }

  window.SSOrder = {
    MIN_ORDER: MIN_ORDER, DELIVERY_MSG: DELIVERY_MSG, WHATSAPP: WHATSAPP,
    inr: inr, lineTotal: lineTotal, itemsSubtotal: itemsSubtotal, remaining: remaining, meetsMinimum: meetsMinimum,
    validName: validName, validMobile: validMobile, cleanMobile: cleanMobile, validQty: validQty,
    productUrl: productUrl, waLink: waLink, esc: esc
  };
})();
