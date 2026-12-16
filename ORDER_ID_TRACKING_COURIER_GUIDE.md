# Order ID, Public Tracking & Courier Slip Update

## Included
- Sequential `SS1`, `SS2`, `SS3` order numbers allocated with a Firestore transaction.
- Admin Orders action: **Number Existing Orders**. Run once after publishing the updated Firestore rules. Existing orders are numbered oldest-first and the counter is initialized to the total.
- Public tracking at `orders.html`: customer enters the checkout email and SS order number; no login is required.
- Tracking records are addressed by SHA-256 of normalized email + order number. Firestore allows exact document gets only and blocks listing the tracking collection.
- Admin order status changes are mirrored to the tracking record's status history.
- Admin Orders has a **Print** action for a plain, unbranded courier slip with Deliver To, From, item list, order total, and the requested handling footer. The slip has Print, Download, and Share actions.
- WhatsApp manual import now accepts an optional customer email; add it if the customer wants public tracking.

## Publish
1. Back up the current project and replace it with this project version.
2. In the project directory, run `npm install` and `npm run build`.
3. Publish `firestore.rules` to Firebase before testing checkout:
   `firebase deploy --only firestore:rules`
4. Publish the site using the project's existing deployment workflow (the build output is `dist/`).
5. Sign in to the Admin Panel, open Orders, and click **Number Existing Orders** once. Confirm the prompt. Wait for the success message. The next order will use the next SS number.
6. Place two test orders close together and confirm they receive different numbers. Update one order status and test public tracking with the same email + SS number.

## Notes
- The numbering migration updates the displayed `orderNo` field; it does not rename existing Firestore document IDs. Existing order detail links continue to use the original document IDs.
- Public tracking requires the exact email saved on the order. Older imported WhatsApp orders without an email cannot be tracked by email until the correct email is added to that order or the order is re-imported with it.
- The courier slip's Download action downloads a standalone HTML slip that can be reopened or printed. The Print action opens the browser print dialog, where supported devices can choose a printer or Save as PDF. Share uses the device share sheet when file sharing is supported.
- Firestore rules must be deployed for the new `orderCounters` and `orderTracking` collections. Do not skip this step.
