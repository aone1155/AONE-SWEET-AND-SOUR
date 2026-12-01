# Testing Report (update)
Method: headless Chromium (Playwright) against real site files with in-memory Firebase mock; Node unit tests.
Results: browser 51 pass / 0 fail; unit 12 pass; `npm run check` and `npm run build` clean.

Covered: Enquire below Add (same width); popup image/name/price/info; qty total; blocked <₹250 and invalid mobile; WhatsApp number/message fields; cart <₹250 accepted but checkout disabled; ₹250 exact enables; direct /checkout.html blocked <₹250; tampered localStorage price ignored; cart checkout needs login; guest Buy Now ≥₹250 works, <₹250 shows add-more options; viewer open/next/prev/double-tap/pan/pinch/wheel/close; footer logo+tagline; Enquire on products page; splash removed; no "FREE"/₹49/₹99.
Not covered (needs real environment): live Firebase auth/rules, admin UI click-through (revenue logic unit-tested), APK/WebView, real-device touch.
