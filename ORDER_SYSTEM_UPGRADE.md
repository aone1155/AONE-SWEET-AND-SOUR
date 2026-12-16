# A-One Sweet & Sour — Order system repair & upgrade

Supersedes ORDER_RECOVERY_GUIDE.md, ORDER-ID-TRACKING-COURIER-FIX-GUIDE.md and ORDER_ID_TRACKING_COURIER_GUIDE.md.

## 1. Audit report (what was wrong)

| # | Finding | Effect |
|---|---------|--------|
| 1 | Checkout allocated the SS number in one transaction, then wrote the order and tracking record separately. If the 2nd/3rd write failed, the number was burned and no order existed. | Gaps in numbering, lost orders |
| 2 | On a failed Firestore save checkout still opened WhatsApp, cleared the cart and stored the order only in localStorage ("WhatsApp will still open"). | **Root cause of orders missing from the Admin Panel** — they existed only in WhatsApp and the customer's phone |
| 3 | Counter rules let any visitor bump `orderCounters/ss` by +1 at any time. | Anyone could burn/skip numbers |
| 4 | Existing orders carried random-looking IDs (e.g. `SS27438559`); the old "Number Existing Orders" tool copied each order to a new document and deleted the old one, one at a time, with no uniqueness protection. | Risky, not repeatable, mixed small/long IDs (your screenshot) |
| 5 | Order numbers were not uniquely protected: nothing stopped two orders from sharing a tracking document. | Possible duplicates |
| 6 | No double-tap / retry protection beyond a disabled button. | Possible duplicate orders |
| 7 | Admin order text (name, address, product names) was inserted with `innerHTML` unescaped. Guest checkout is public. | **Stored XSS risk in the Admin Panel** |
| 8 | Admin sorted/filtered by `createdAt` only; month reports and the dead `app.js` query used `orderBy('createdAt')`. | Orders without `createdAt` were hidden from reports |
| 9 | No search, filters, loading/empty/error states; long table unusable on mobile. | — |
| 10 | Tracking asked for an Order ID but showed only a status list; stale "rules published?" message. Public tracking read failed in your screenshot because the new rules were not published yet (`permission-denied`). | — |
| 11 | Courier slip was an HTML file (WhatsApp shared a `content://` HTML), showed "COURIER CONSIGNMENT", an "Order Items" section, merged City/State into the address, and lower-cased the sender. | Not a PDF, not to spec |
| 12 | `firebase-config.js` contains an ImgBB API key in frontend code (pre-existing). Firebase web `apiKey` is public by design. | Consider moving ImgBB uploads to Firebase Storage |
| 13 | No service-account keys / `.env` secrets were found in the ZIP. | OK |

## 2. What was changed

* **Atomic placement** (`order-service.js`): ONE transaction writes counter + order + public tracking record. Failure ⇒ nothing saved, cart kept, WhatsApp **not** opened, clear message shown. WhatsApp opens only after success (and the success page has a "Send order on WhatsApp" button).
* **Sequential IDs**: `SS1, SS2, …` stored in `orderNo`. Internal Firestore document IDs are unchanged for old orders. New orders use `w<requestId>`.
* **Uniqueness**: `orderTracking/{SSn}` is create-only for clients and acts as the number registry; Firestore rules (`getAfter`/`existsAfter`) force the order number = new counter value and require all three writes in the same commit.
* **Duplicate protection**: button lock + in-flight guard + per-attempt request id; a retry after a lost response checks whether the first attempt landed.
* **Admin Orders tab** (`admin-orders.js`): SS number prominent, search (SS no./name/phone/earlier ID), status/source filters, sort, loading/empty/error states, mobile cards, escaped output, status changes saved atomically to order + tracking (history kept), payment status, per-row **Print**, checkboxes, Select all, Clear, selected count, bulk slips.
* **Tracking** (`orders.html`): "Track Your Order" → one field "Enter your Order ID". No email/login. Shows order ID, date, status, timeline (Order Placed → Confirmed → Processing → Shipped → Out for Delivery → Delivered, or Cancelled), products, quantities, total, payment status (if set), delivery city/state. Never name, phone, email, street address or pincode.
* **Courier slips** (`courier-slip.js`): minimal white A4 / A6 / 4×6 label layout. DELIVER TO (Name, Address, City, State, Pincode, Phone — City and State always on their own lines) and FROM (exact sender details). No logo, branding, items or promo text. Small "Ref: SSn" in the header ties each slip to its order. Real PDF (own writer, exact page size, one page per order), Share (Web Share with file; falls back to download), Direct Print (print dialog), bulk = one PDF with one page per order.
* **Rules** (`firestore.rules`): see section 3.

## 3. Deploy (do this in order)

1. Back up: Admin → Orders → *Assign SS Numbers* → *Download backup (JSON)* (or export from the Firebase console).
2. Publish rules — **required**, otherwise tracking and numbering show `permission-denied` exactly as in your screenshots:
   `firebase deploy --only firestore:rules --project sweet-and-sour-aa364`
   (no new indexes are needed; `firestore.indexes.json` is unchanged.)
3. Make sure your admin user document `users/{your uid}` has `role: "admin"` and `status: "active"`.
4. `npm install` (if needed), `npm run build`, `firebase deploy --only hosting`.
5. Admin → Orders → **Assign SS Numbers** → review the preview → *Apply numbering*. Existing valid unique `SS<1–6 digits>` numbers that fit 1…N are kept; every other order gets the smallest free number, oldest first. The old ID is stored as `legacyOrderNo` and stays searchable. The counter is set to N, so with 92 orders the next order is **SS93**. Safe to re-run; it aborts if a newer order took a planned number.
6. Place one guest order and one logged-in order; confirm both appear in Admin, track them by SS number, print a slip.

Note: customers who already hold an old long ID (e.g. SS27438559) must use the new SS number; old public tracking records for them are replaced.

## 4. Historical (WhatsApp) orders

The site **cannot read WhatsApp chats**. Supply data you trust:
* Admin → Orders → **Import Orders** → upload/paste a CSV or JSON (button gives a CSV template: `orderDate,customerName,phone,address,area,city,state,pincode,status,items,total`; items as `Name | qty | price; Name | qty | price`; dates `DD/MM/YYYY` or `YYYY-MM-DD`).
* **Preview** classifies each row *new / duplicate / invalid* with reasons. Duplicates (same phone + items + total + day, or already imported) are skipped. Missing data is flagged, never invented (no date ⇒ import time + "original date unknown"; no address ⇒ slip shows "—").
* Imported orders are marked `imported`, `source: historical_import`, with batch id and fingerprint, and get the next SS numbers (they do not renumber existing orders). Re-running the same file adds nothing.
* One-off orders: **Add WhatsApp Order**.
* No historical order records were found inside the ZIP (no seed data/backups); the only order copies are customers' own browsers' `localStorage`, which a server cannot read.

## 5. Test results (actual)

| Check | Result |
|---|---|
| `npm run check` | PASS |
| `npm test` (12 existing + 25 order-system tests, in-memory Firestore) | PASS 37/37 |
| `npm run build` | PASS |
| Slip rendering → PDF → opened with pdftoppm + pypdf (A4, A6, 4×6; 3-page bulk) | PASS (page sizes 595×842 pt, 298×420 pt, 288×432 pt) |
| Admin Orders UI + slip viewer in jsdom (search, select all/clear, bulk viewer, PDF download, share, escaping, error/empty states) | PASS 20/20 |

Covered by the in-memory tests: first order SS1/SS2; next after 92 is SS93; 30 simultaneous orders ⇒ unique SS1–SS30; failure saves nothing; double-tap ⇒ one order; lost-response retry ⇒ no duplicate; tracking record has no private data; written fields match the allowed keys parsed from `firestore.rules`; atomic status update; renumbering of 92 legacy orders; import dedupe/repeatability; search/filter/sort; slip content (City/State separate, exact sender, no items, no mixing between slips); PDF xref validity.

**NOT executed (not possible here — no Firebase credentials/emulator/browser):**
* `firestore.rules` were **not run against the Firestore emulator or live project**; syntax and behaviour are only checked by the reviewing tests above. Deploy and run step 6 to confirm.
* No live write/read to `sweet-and-sour-aa364`, no real concurrency against Firestore (concurrency is simulated with optimistic-transaction retries, which is how Firestore behaves).
* Direct Print / Web Share on real Android Chrome and a thermal printer were not exercised; `window.print()` and `navigator.share` were stubbed.
* Gujarati/Hindi names depend on the device having Noto/system fonts (they render on Android Chrome; the test machine had no Gujarati font).

## 6. Remaining limitations

* Sequence numbers are issued by a client transaction constrained by security rules instead of a Cloud Function (a function needs the Blaze plan; none exists in the project). The rules make skipping/reusing numbers impossible for visitors, but the counter value (≈ total orders) is publicly readable.
* Public tracking by sequential ID means anyone can enumerate SS1, SS2… and see the products/quantities/total of those orders (no personal data). That is inherent to "Order ID only"; adding App Check or a rate-limited function would reduce scraping.
* The first number a customer sees at checkout is assigned at the moment the order is saved (never before).
* Imported historical orders receive the next numbers, not chronological ones.
