# Sweet & Sour project update – implementation and deployment status

This update modifies the supplied project in place and preserves the existing static multi-page architecture, Firebase project configuration, product/order pages, assets and existing admin workflows.

## Implemented in this archive

- Homepage product cards now use inline `− quantity +` controls. The first tap adds one item; plus/minus updates the existing cart line; reaching zero removes it and restores Add. Cart changes dispatch `ss:cart-updated` and update the homepage badges without a reload.
- Removed the homepage quantity-selection modal markup and its handlers.
- Replaced the old mobile bottom bar appearance with a floating, rounded Sweet & Sour pill navigation, active-state animation, blur/shadow and safe-area positioning. Existing navigation destinations and labels are retained.
- Added Manrope/DM Sans typography defaults and responsive styling for guest review name input and inline quantity controls.
- Product reviews can now be submitted by guests or signed-in customers. Both are saved as pending moderation entries; reviewer name, 1–5 rating and review text are validated in the UI and Firestore rules. Star fill state now switches between outline and solid icons.
- Related products are capped at eight and no longer clone cards or auto-loop. An empty-state message is shown when no related products exist.
- Replaced checkout sample/personal placeholders with neutral field instructions.
- Added initial Firestore notification collection access rules: admin-authored notification records and user-scoped inbox entries with read-state-only updates.
- Rebuilt `dist/` using the project's existing build script.

## Not yet implemented / requires separate work

The supplied request is broader than the safe changes that could be completed and verified in this pass. The following are **not operational in this archive**:

1. Notification bell, signup prompt, real-time user notification panel and unread badge UI.
2. Admin notification composer, user search/multi-select, send-to-all, notification history and delivery tracking UI.
3. Cloud Functions / Trigger Email Extension setup, responsive branded email templates, sender-domain verification and actual email delivery. No credentials were added to frontend code.
4. Post-purchase review-request popup with per-order suppression.
5. Automated browser/device testing across Android, iOS, tablet and desktop, and live Firebase integration tests.

The Firestore notification rules are only a security starting point; they do not send notifications or emails. Admin broadcast fan-out should be performed by a trusted Cloud Function, not by a browser client. Guest review rules provide field/length validation and pending moderation, but production-grade rate limiting and duplicate prevention require App Check and/or a trusted server endpoint. Do not describe these as fully solved by client-side checks.

## Validation performed

- `node scripts/check.mjs` – passed.
- `node scripts/unit-tests.mjs` – 12 tests passed.
- `npm run build` – passed; static site copied into `dist/`.
- No live browser/device run or live Firebase write/read test was possible in this environment. Review Firestore rules in a staging project before production deployment.

## Deployment

1. Back up the live Firebase project and current hosting deployment.
2. Review `firestore.rules` in Firebase Emulator/staging first; then deploy rules with `firebase deploy --only firestore:rules`.
3. Deploy Hosting from the project root with `firebase deploy --only hosting` (the existing `firebase.json` publishes `dist/`).
4. Test a guest review and a signed-in review against staging before production.
5. Configure App Check and a trusted review rate-limit strategy before enabling public guest submissions at scale.
6. Configure notification fan-out and email delivery in Cloud Functions/Trigger Email Extension before advertising email notifications as available.
