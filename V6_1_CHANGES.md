# Sweet & Sour v6.1 – themes, carousel, footer

Built on top of v6 (same plain HTML/JS + Firebase architecture). **This is NOT the React + Node.js migration** – see "Not done" below.

## Done and tested
1. **11 new themes** (admin → Appearance & Themes): Special Pastel Theme (exact colours #FFFDF5 / #F5F9D9 / #FFF0DF / #E8F5FC / #25211E; lime = Best Sellers & New Arrivals, orange = Offers & Wholesale, sky = Featured, Why Choose Us & Reviews), Premium Royal Burgundy, Fresh Pistachio, Peach Blossom, Lavender Cream, Ocean Breeze, Cocoa & Caramel, Strawberry Milk, Mint & Vanilla, Midnight Luxury (dark), Classic Elegant.
   The "Current Design" and the three v6 themes stay available (under "Earlier themes") so a theme you already published keeps working; delete them from `THEMES` in `storefront-config.js` if you don't want them.
   Admin: preview (desktop/mobile toggle, on the real homepage), select, **Set default**, save/publish, **Restore previous theme**, Reset to default (goes to your chosen default).
   Applies to homepage, header, cards, categories, buttons, banners, footer, cart, checkout, login/signup, account and the other customer pages. **Admin panel receives the theme's accent colours (buttons, highlights) but keeps light surfaces for readability** – a fully dark admin is not implemented.
2. **Infinite category carousel**: seamless loop (3 copies, position wraps invisibly), slow auto-motion, pauses on hover / touch / drag / focus, resumes smoothly, mouse drag + touch swipe, selecting a category scrolls it to the first visible slot, selection is by category id (no duplicate-selection bug), clones hidden from keyboard/screen readers. With few categories that already fit the screen the row stays static (no clones, no motion). Reduced-motion users get no auto-motion.
   Also fixed a v6 bug: the old `.category-slider` CSS made the row as wide as all its items, so it never scrolled by itself.
3. **Footer**: `© 2026 Sweet & Sour. All Rights Reserved.` on the left, `Created by Farhan` on the extreme right, same line (desktop and 390 px; wraps only below 340 px). Farhan WhatsApp link + prefilled message kept (tooltip "Tap to Contact"). The year follows the current year.
4. Smaller fixes: logo on inner pages (cart/orders/…) was unconstrained and could render huge – now sized; hero button no longer has a blue glow under non-default themes; login/signup text readable on dark themes.

## Not done in this package (be aware)
- **React + Node.js/Express migration** of all pages and the admin.
- **Firebase Storage + Node upload API** (ImgBB is still used), image optimisation/WebP, drag-and-drop uploader, Firebase Admin token verification, rate limiting.
- Extra admin work (global search/filtering, richer notifications) and the Node.js Hindi setup/deployment guides.
Reason: the build environment had no access to the npm registry, so React, Vite, Express and firebase-admin could not be installed, and a migration of ~20 pages plus the admin cannot be compiled, run or tested here. Delivering it unbuilt would mean shipping code I could not verify.

## Not verified
Real Firebase, real touch/iPhone momentum scrolling on the looping carousel (tested in desktop and mobile-sized Chromium with mouse/auto only), Safari/Firefox, audible sound, theme appearance on every page (homepage, login and cart screenshots were reviewed).
