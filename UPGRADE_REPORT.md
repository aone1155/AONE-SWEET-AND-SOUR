# A-One Sweet & Sour – Upgrade Report

## Scope and preserved architecture
- Updated the existing static HTML/CSS/JavaScript project in place; no framework migration or new runtime dependency was introduced.
- Preserved the existing Firebase integration files, Firestore/Storage rules, page URLs, product and order code paths, and original assets.
- Original uploaded ZIP is preserved separately as `Sweet-And-Sour-v6.1-original-backup.zip`.
- Existing pages found in the archive: 21 HTML files.
- Existing project files were extracted and retained; the upgrade changes are limited to the existing storefront theme/configuration, Admin editor, banner renderer, shared footer and storefront styles.

## Implemented in this update
1. Theme catalogue is now exactly four themes: existing Default, Lime Green, Orange and Sky Blue.
2. The three new themes use the supplied pastel background colours and A-One foreground palette.
3. Previously selected legacy theme identifiers are normalized to a supported theme when the published configuration is loaded.
4. Added reusable synchronized colour picker + HEX input fields to the storefront appearance editor and product-card colour controls. `#RGB` and `#RRGGBB` are accepted and normalized; invalid values show validation feedback.
5. Added product-card appearance configuration for title/price/old-price, discount badge, cart button, wishlist icon, image background, shadow and spacing, with CSS variables applied to storefront cards.
6. Added banner image zoom, horizontal/vertical focal-point controls, draggable preview, reset control, and persisted per-banner adjustment values. The original image file is uploaded unchanged; display positioning is applied at render time.
7. Homepage banner rendering now reads saved scale and focal-point settings.
8. Updated shared footer branding to place the original transparent logo and brand name on one horizontal line, using the supplied brand palette and responsive sizing.

## Verification performed
- JavaScript files: 15/15 passed `node --check`.
- Inline JavaScript blocks: passed syntax checks after excluding JSON import maps and JSON-LD data blocks.
- HTML page local asset references: 21 pages checked; 0 missing local script, stylesheet or image references found.
- ZIP extraction and project inventory completed.

## Verification limitations
- The repository's Playwright test runner could not start because its expected Node.js Playwright package is not installed (`/opt/npm-tools/node_modules/playwright`).
- A browser smoke test was attempted with the available Python Playwright package and Chromium, but navigation to the local test server was blocked by the execution environment (`ERR_BLOCKED_BY_ADMINISTRATOR`). Therefore interactive browser tests are not marked as passed.
- Firebase live authentication, Firestore reads/writes, Storage uploads, payment/order flows and admin authorization could not be exercised without the owner's live Firebase project and external service access.
- The archive does not contain a complete export of the live Firestore product catalogue. Product counts and live product IDs therefore cannot be independently verified from this ZIP alone. No Firestore data was modified.

## Important production security note
The existing Firestore customer order-create rule validates basic fields and quantity but does not independently recompute each product price and order total from trusted product records. A secure production implementation should move order creation and price calculation to a trusted Cloud Function/server endpoint, then deny direct customer writes that bypass that endpoint. This upgrade deliberately does not deploy or invent backend infrastructure or change live rules in a way that could unexpectedly disable checkout.

## Deployment notes
- Deploy the project using the existing Firebase Hosting configuration (`firebase.json`).
- Review and deploy the existing Firestore and Storage rules through the Firebase project owner workflow.
- Before publishing, test banner uploads and storefront settings against the live Firebase/ImgBB configuration.
- Test one full customer journey and one admin workflow in a staging Firebase project before production rollout.
