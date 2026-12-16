# Order sync and WhatsApp order recovery

## What changed

- Guest and signed-in checkout now both attempt to save the order document to Firestore before opening the WhatsApp message.
- New guest order creation is allowed only for the fixed `customerId: guest` identity and a validated, limited order shape. Guests cannot read, update, or delete orders.
- Admin order list continues to use a real-time Firestore listener and now identifies guest, website, and manually imported WhatsApp orders.
- The Orders tab includes **Import WhatsApp Order** for older WhatsApp conversations. Enter the customer details and products as `Product name | quantity | unit price`, one product per line.

## Important limitation for old WhatsApp conversations

A website cannot read messages from the business's WhatsApp inbox by itself. Historical orders that were only sent directly in WhatsApp and never written to Firestore cannot be automatically discovered by this project. Import each such order from WhatsApp Business using the new Admin Panel form. Automatic inbox synchronization requires an approved WhatsApp Business Platform / Cloud API integration and its credentials/webhook setup.

## Deploy steps

1. Back up the current Hosting deployment and Firestore data.
2. From the project root, publish the updated rules: `firebase deploy --only firestore:rules`.
3. Build and deploy the site: `npm run build` then `firebase deploy --only hosting`.
4. Test one guest order and one signed-in order. Confirm each appears in Admin Panel > Orders before relying on it.
5. Import older WhatsApp-only orders manually from the WhatsApp inbox.

## Verification boundary

`npm run check`, `npm test`, and `npm run build` validate project syntax, static order-sync safeguards, and the existing 12 unit tests. This workspace did not connect to the live Firebase project, publish rules, read WhatsApp messages, or perform a live Firestore write. Therefore live permissions and production order sync still need the deployment test above.
