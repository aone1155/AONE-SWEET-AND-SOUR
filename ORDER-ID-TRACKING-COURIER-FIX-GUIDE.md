# Order ID, Tracking and Courier Slip Update

## What's changed
- Existing orders can be migrated from random IDs to sequential `SS1`, `SS2`, ... IDs. The migration moves each Firestore order document to the matching `SS<number>` document ID, updates its `orderNo`, creates a public status-only tracking record, and removes the old random-ID document.
- The counter is set to the number of migrated orders, so the next checkout receives the next number (for example, 92 existing orders -> next `SS93`). New allocations use a Firestore transaction to avoid duplicate numbers during concurrent checkouts.
- Public tracking now asks for Order ID only. It does not ask for email or login and reads a status-only document at `orderTracking/SS<number>`.
- Admin status changes append to the public status history.
- Courier slips omit product/item and price sections, use a low-ink grayscale layout, put city/state/pincode on a separate line, and show sender name as `FARUKBHAM`.
- Admin can select multiple order rows and share the selected slips together as one combined HTML document.

## Deploy safely
1. Back up the current project and Firestore data.
2. From the project root, install dependencies and build:
   ```sh
   npm install
   npm run check
   npm test
   npm run build
   ```
3. Make sure Firebase CLI is logged into the correct project (`firebase login`, then `firebase use <your-project-id>` if needed).
4. Publish the new Firestore rules before testing orders:
   ```sh
   firebase deploy --only firestore:rules
   ```
5. Deploy the site:
   ```sh
   firebase deploy --only hosting
   ```
6. Sign in to Admin Panel using an account whose Firestore `users/{uid}` document has `role: "admin"` and `status: "active"`.
7. Open Admin -> Orders and click **Number Existing Orders** once. Confirm the count and oldest-first order before accepting the confirmation. For 92 orders, IDs become `SS1` through `SS92`; the next order gets `SS93`.
8. Test one new order, check it appears in Admin, then test tracking with only its Order ID. Change its status in Admin and confirm the public timeline updates.

## Important security note
Public tracking is intentionally limited to status, timestamps and order number; it does not expose the customer's email, phone, full address, or item list. Sequential order IDs are guessable, so keep public tracking responses limited to non-sensitive information.

## Permission troubleshooting
The migration and admin updates require the signed-in user's Firestore profile document to have both `role: "admin"` and `status: "active"`. If Firestore still reports `Missing or insufficient permissions`, verify the selected Firebase project and the `users/{uid}` profile, then publish `firestore.rules` again. Do not loosen the admin rules or make the `orders` collection publicly writable.
