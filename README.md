# A-One Sweet & Sour — updated storefront

This package preserves the existing multi-page storefront, Firebase Authentication/Firestore/Storage integrations, admin dashboard, product catalogue, assets, and original design system. A React 19 runtime is mounted on every page for shared cart-state synchronization and navigation accessibility; the existing page-specific Firebase scripts are retained as a compatibility-first hybrid rather than rewritten wholesale into React components. This avoids replacing established admin and checkout flows without a full end-to-end Firebase migration.

## Requirements
- Node.js 20+
- npm (only Node built-ins are required for the current static build/check scripts)
- Internet access in the browser for the existing Firebase modules and the React ESM runtime loaded from esm.sh

## Run locally
```bash
npm run dev
```
Open the local URL printed by the server.

## Validate and build
```bash
npm run check
npm test
npm run build
```
The production-ready static site is generated in `dist/`.

## Changes in this update
- Guest shopping is enabled: add-to-cart, cart, Buy Now, and checkout no longer require authentication. The cart persists in `localStorage` (`ss_cart_v1`). Guest orders are retained locally and handed off through the existing WhatsApp order flow; authenticated orders continue to use Firestore.
- Removed Apple sign-in buttons from login and signup while retaining email/password and Google authentication.
- Homepage product cards add immediately and switch to inline quantity controls. Cart count updates are synchronized across the React runtime and page scripts.
- Product details related products are queried only by the current product's `categoryId`; when no category ID exists, the related section is hidden instead of showing unrelated products.
- Related products use the homepage card renderer with automatic smooth horizontal advancement and duplicated-track looping.
- Product image viewer uses a clean white background with contrasting controls and retains zoom/pan gestures.
- Added responsive navigation interaction polish and reduced unnecessary add-to-cart animation behavior.

## Firebase and deployment
The original Firebase configuration, Firestore rules, Storage rules, indexes, and Hosting configuration are retained. Review Firebase security rules in the Firebase Console before deploying any rules. Deploy the contents of `dist/` to the configured hosting target after a successful build.

```bash
firebase deploy --only hosting
```

## Verification performed
- `npm run check` — passed.
- `npm test` — 12 order-rule tests passed.
- `npm run build` — passed; generated `dist/`.
- HTTP smoke check — key storefront, product, cart, checkout, auth, admin, and account pages returned HTTP 200 from the production preview server.

A full page-by-page React component rewrite and real Firebase guest-order persistence are not represented as completed in this compatibility-first update. Guest orders remain local/WhatsApp to preserve the current Firestore access rules and security model.
