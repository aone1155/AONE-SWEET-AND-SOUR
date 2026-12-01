/* Shared dropdown (accordion) footer with animation – injected on all customer pages. */
(() => {
  const S = window.SITE || {};
  const css = `
  .ssf{position:relative;margin-top:2rem;background:#FAF8EA;color:#25211E;overflow:hidden;font-family:Poppins,sans-serif}
  .ssf:before{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at 12% 15%,rgba(210,219,81,.16),transparent 32%),radial-gradient(circle at 88% 80%,rgba(240,144,54,.12),transparent 30%)}
  .ssf-in{position:relative;max-width:900px;margin:0 auto;padding:1.6rem 1rem 5.5rem;animation:ssfUp .7s ease both}
  @keyframes ssfUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}
  .ssf-brand{display:flex;align-items:center;justify-content:center;gap:1.1rem;text-align:left;margin:0 auto 1.35rem;flex-wrap:nowrap;max-width:560px;padding:.35rem 0 .9rem;border-bottom:1px solid rgba(37,33,30,.14)}
  .ssf-brand img{width:132px;height:112px;flex:0 0 132px;border-radius:0;background:transparent!important;padding:0;object-fit:contain;filter:drop-shadow(0 8px 14px rgba(37,33,30,.12))}
  .ssf-brand h4{font-size:1.65rem;margin:0;line-height:1.15}.ssf-brand .a{color:#D2DB51}.ssf-brand .b{color:#25211E}.ssf-brand .c{color:#F09036}
  .ssf-brand p{font-family:'Playfair Display',Poppins,serif;font-size:1.12rem;font-weight:600;opacity:1;margin:0;color:#25211E;letter-spacing:.01em;line-height:1.35}
  .ssf-acc{border:1px solid #D99F00;border-radius:14px;margin:.55rem 0;background:#FDC204;backdrop-filter:blur(6px);transition:background .3s,border-color .3s}
  .ssf-acc.open{background:#FDC204;border-color:#C98F00}
  .ssf-hd{width:100%;display:flex;align-items:center;justify-content:space-between;gap:.6rem;background:none;border:0;color:#25211E;font:600 .9rem Poppins,sans-serif;padding:.85rem 1rem;cursor:pointer;text-align:left}
  .ssf-hd i.l{width:22px;text-align:center;margin-right:.55rem;color:#F09036}
  .ssf-hd .chev{transition:transform .35s cubic-bezier(.4,0,.2,1);font-size:.8rem;opacity:.85}
  .ssf-acc.open .chev{transform:rotate(180deg)}
  .ssf-bd{display:grid;grid-template-rows:0fr;transition:grid-template-rows .4s cubic-bezier(.4,0,.2,1)}
  .ssf-acc.open .ssf-bd{grid-template-rows:1fr}
  .ssf-bd>div{overflow:hidden;min-height:0}
  .ssf-bd a,.ssf-bd span{display:block;color:rgba(37,33,30,.82);font-size:.82rem;padding:.38rem 1rem .38rem 2.6rem;text-decoration:none;opacity:0;transform:translateX(-10px);transition:opacity .35s ease,transform .35s ease,color .2s}
  .ssf-acc.open .ssf-bd a,.ssf-acc.open .ssf-bd span{opacity:1;transform:none}
  .ssf-acc.open .ssf-bd>div>*:nth-child(1){transition-delay:.05s}.ssf-acc.open .ssf-bd>div>*:nth-child(2){transition-delay:.1s}.ssf-acc.open .ssf-bd>div>*:nth-child(3){transition-delay:.15s}.ssf-acc.open .ssf-bd>div>*:nth-child(4){transition-delay:.2s}.ssf-acc.open .ssf-bd>div>*:nth-child(5){transition-delay:.25s}.ssf-acc.open .ssf-bd>div>*:nth-child(6){transition-delay:.3s}
  .ssf-bd a:hover{color:#D2A92B;text-decoration:underline;text-underline-offset:3px}.ssf-bd>div>*:last-child{margin-bottom:.5rem}
  /* bottom bar: rights left, creator right, one line (wraps only when the screen is too narrow) */
  .ssf-fssai{text-align:center;font-size:.72rem;opacity:.7;margin-top:1rem}
  .ssf-bottom{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.35rem .9rem;border-top:1px solid rgba(37,33,30,.18);margin-top:1.1rem;padding-top:.85rem;font-size:.74rem}
  .ssf-rights{opacity:.78;min-width:0}
  .ssf-creator{display:inline-flex;align-items:center;gap:.4rem;margin-left:auto;padding:.28rem .7rem;border:1px solid rgba(37,33,30,.24);border-radius:999px;background:rgba(255,255,255,.5);color:#25211E;text-decoration:none;font:600 .74rem Poppins,sans-serif;white-space:nowrap;transition:background .25s}
  .ssf-creator:hover{background:rgba(210,219,81,.35)}.ssf-creator i{color:#25D366;font-size:.9rem}
  @media(max-width:480px){.ssf-brand{justify-content:flex-start;gap:.75rem}.ssf-brand img{width:104px;height:92px;flex-basis:104px}.ssf-brand p{font-size:.95rem}.ssf-bottom{flex-wrap:nowrap;gap:.5rem;font-size:.68rem}.ssf-rights{flex:1 1 auto}.ssf-creator{flex:0 0 auto;padding:0;border:0;background:none;font-size:.7rem;text-decoration:underline;text-underline-offset:3px}.ssf-creator i{display:none}}
  @media(max-width:340px){.ssf-bottom{flex-wrap:wrap;justify-content:center;text-align:center}.ssf-creator{margin:0 auto}}
  .ssf-brand h4{font-family:'Playfair Display',Poppins,serif;font-size:1.3rem;letter-spacing:.01em}
  @media(min-width:900px){.ssf-in{padding-bottom:2rem}}
  @media(prefers-reduced-motion:reduce){.ssf-in,.ssf-bd,.ssf-bd a,.ssf-bd span,.chev{animation:none!important;transition:none!important}}`;
  const a = (h, t, ext) => `<a href="${h}"${ext ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`;
  const sec = (icon, title, body, open) => `<div class="ssf-acc${open ? ' open' : ''}"><button type="button" class="ssf-hd" aria-expanded="${!!open}"><span><i class="fas ${icon} l"></i>${title}</span><i class="fas fa-chevron-down chev"></i></button><div class="ssf-bd"><div>${body}</div></div></div>`;
  const addr = [S.address, S.pincode].filter(Boolean).join(' – ');
  const contact = [
    S.phone && a('tel:' + S.phone, 'Call: ' + (S.phoneDisplay || S.phone)),
    S.whatsapp && a('https://wa.me/' + S.whatsapp, 'WhatsApp us', 1),
    S.email && a('mailto:' + S.email, S.email),
    addr && `<span>${addr}</span>`, S.hours && `<span>${S.hours}</span>`,
    S.delivery && `<span>${S.delivery}</span>`,
    S.instagram && a(S.instagram, 'Instagram', 1), S.facebook && a(S.facebook, 'Facebook', 1)
  ].filter(Boolean).join('');
  const html = `<footer class="ssf" id="mainFooter"><div class="ssf-in">
    <div class="ssf-brand"><img src="logo.png" alt="Sweet &amp; Sour transparent brand logo" loading="lazy"><div class="ssf-brand-copy"><p>Authentic Khattu Kharu · Crafted with Tradition Since 1998</p></div></div>
    ${sec('fa-link', 'Explore Sweet & Sour', a('index.html', 'Home') + a('categories.html', 'Categories') + a('products.html', 'Products') + a('contact.html', 'Contact'))}
    ${sec('fa-user', 'My Account', a('account.html', 'My Account') + a('orders.html', 'My Orders') + a('wishlist.html', 'Wishlist') + a('cart.html', 'Cart'))}
    ${sec('fa-headset', 'Help & Information', a('about.html', 'About Us') + a('privacy-policy.html', 'Privacy Policy') + a('refund-shipping-policy.html', 'Refund &amp; Shipping Policy') + a('contact.html', 'Contact Us'))}
    ${sec('fa-location-dot', 'Visit & Get in Touch', contact)}
    ${S.fssai ? '<div class="ssf-fssai">FSSAI Lic. No: ' + S.fssai + '</div>' : ''}
    <div class="ssf-bottom">
      <span class="ssf-rights">&copy; ${new Date().getFullYear()} Sweet &amp; Sour. All Rights Reserved.</span>
      <a class="ssf-creator" id="ssfCreator" href="#" target="_blank" rel="noopener noreferrer" aria-label="Created by Farhan – tap to contact on WhatsApp" title="Tap to Contact"><i class="fab fa-whatsapp" aria-hidden="true"></i><span>Created by Farhan</span></a>
    </div>
  </div></footer>`;
  function mount() {
    if (document.querySelector('.ssf')) return;
    document.querySelectorAll('footer.footer, .site-policy-links').forEach(n => n.remove());
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    const host = document.createElement('div'); host.innerHTML = html;
    const f = host.firstElementChild;
    const anchor = document.querySelector('#toast, .toast-container');
    document.body.insertBefore(f, document.body.querySelector('script') || null);
    try {
      const c = JSON.parse(localStorage.getItem('ss_storefront_cfg_v1') || 'null'), ft = c && c.footer;
      if (ft && ft.tagline) { const t = f.querySelector('.ssf-brand p'); if (t) t.textContent = String(ft.tagline).slice(0, 60); }
      if (ft && /^#[0-9a-f]{6}$/i.test(ft.bg || '')) f.style.background = ft.bg;
    } catch (_) {}
    const cr = f.querySelector('#ssfCreator');
    if (cr) cr.href = 'https://wa.me/918849668317?text=' + encodeURIComponent('Hello Farhan, I visited the Sweet & Sour website and would like to connect with you.');
    f.addEventListener('click', e => {
      const b = e.target.closest('.ssf-hd'); if (!b) return;
      const acc = b.parentElement, open = !acc.classList.contains('open');
      f.querySelectorAll('.ssf-acc.open').forEach(x => { x.classList.remove('open'); x.firstElementChild.setAttribute('aria-expanded', 'false'); });
      if (open) { acc.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  // Google Analytics (only if ID provided)
  if (S.gaId) { const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + S.gaId; document.head.appendChild(s); window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); }; gtag('js', new Date()); gtag('config', S.gaId); }
})();
