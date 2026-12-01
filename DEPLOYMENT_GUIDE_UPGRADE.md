# Deployment Guide – A-One Sweet & Sour

1. Keep a copy of the original project ZIP and the separate original backup.
2. Extract `A-One-Sweet-And-Sour-Updated.zip`.
3. Confirm the existing Firebase project configuration in `firebase-config.js` is the intended production project. Do not replace it with another project's credentials.
4. Deploy the hosting directory using the existing `firebase.json` configuration (the project root is the hosting public directory).
5. Review `firestore.rules` and `storage.rules` in Firebase Console before deploying rules. Do not deploy rules until the owner has confirmed the expected admin UID and checkout behavior.
6. In a staging environment, verify sign-in/sign-up, product listing, cart, checkout, order creation, order updates, image uploads, theme publishing and banner adjustments.
7. Confirm that the active published theme is still `default` unless the owner explicitly chooses another theme in Admin → Appearance & Themes.
8. Check the homepage at desktop and mobile widths after deployment.

## Security follow-up
For production-grade price integrity, implement a trusted order-creation Cloud Function/server endpoint that reads authoritative product prices and stock, calculates totals server-side and creates the order. Then update Firestore rules to prevent direct client order creation. This backend is not fabricated in this static project package.
