# Update Notes (Dec 2026)

## New files
- `order-rules.js` – single source for MIN_ORDER (₹250), validators, delivery message, WhatsApp link (number from `site-config.js`).
- `enquire.js` – Enquire Now button + popup (no login).
- `image-viewer.js` – full-screen viewer: pinch, double-tap, pan, wheel zoom, prev/next, close.
- `package.json`, `scripts/` (dev server, check, build, unit tests), `.gitignore`.
- `SETUP_GUIDE_TERMUX_HINDI.md`, `tests/run-v7-updates.py`.

## Changed files
- `home-ui.js`, `products.html`, `product.html` – Enquire Now under/at bottom of product cards; new Buy Now logic + viewer.
- `cart.html`, `app.js` – no delivery price/free-delivery; ₹250 gate; total = product total.
- `checkout.html` – guest allowed only for direct Buy Now; min-order screen; live Firestore price/availability re-check; no artificial delays.
- `order-details.html`, `admin.html` – "FREE" delivery label removed.
- `admin-extensions.js` – revenue cards count Delivered orders only.
- `site-footer.js` – brand name removed, tagline beside logo.
- `index.html` – decorative splash and fake timers removed.
- `firestore.rules` – orders need total and subtotal >= 250. **Deploy rules.**
- `firebase.json` – tooling files excluded from hosting. `site-config.js` – comment only.

## Limitations / decisions
- No React/Vite: the site uses CDN import maps that a bundler would break; no performance gain justified a rewrite. Existing lazy-loading and image optimizer kept.
- Guest Buy Now orders go to WhatsApp + the device only (Firestore rules require sign-in).
- Cart page is not login-gated (as before); adding to cart and checkout are.
- Fixed old bug: discount was subtracted twice from totals.
- Not tested: live Firebase, APK/WebView, real phones. Wishlist rows have no Enquire button.
- JS/CSS cache is 7 days; hard-refresh after deploy.
- No Firestore schema change; no migration needed.
