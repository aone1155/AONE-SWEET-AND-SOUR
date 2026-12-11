import React, { useEffect, useState } from 'react';

const CART_KEY = 'ss_cart_v1';
function readCart() { try { return JSON.parse(localStorage.getItem(CART_KEY) || '[]'); } catch { return []; } }
function countCart(cart) { return cart.reduce((n, item) => n + Math.max(0, Number(item.qty) || 1), 0); }

/** React runtime mounted on every legacy route. Existing Firebase page modules remain intact while
 * shared cart state and navigation accessibility are coordinated through React. */
export default function App() {
  const [cartCount, setCartCount] = useState(() => countCart(readCart()));
  useEffect(() => {
    const sync = () => { const count = countCart(readCart()); setCartCount(count); document.querySelectorAll('#cartBadge,#bottomCartBadge').forEach(el => { el.textContent = String(count); el.style.display = count ? '' : 'none'; }); };
    const onStorage = e => { if (!e.key || e.key === CART_KEY) sync(); };
    window.addEventListener('storage', onStorage); window.addEventListener('ss:cart-updated', sync);
    sync();
    document.querySelectorAll('.menu-toggle,[aria-controls="mobileMenu"],[aria-controls="mobile-menu"]').forEach(btn => {
      if (btn.dataset.reactA11y) return; btn.dataset.reactA11y = '1';
      btn.addEventListener('click', () => { const expanded = btn.getAttribute('aria-expanded') === 'true'; btn.setAttribute('aria-expanded', String(!expanded)); });
    });
    return () => { window.removeEventListener('storage', onStorage); window.removeEventListener('ss:cart-updated', sync); };
  }, []);
  return <span className="aone-react-runtime" data-cart-count={cartCount} aria-hidden="true" />;
}
