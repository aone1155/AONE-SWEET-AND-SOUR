# Sweet & Sour – Android (Termux) Setup Guide (Hindi)

> Is project ko chalane ke liye **koi npm package install nahi karna padta** (zero-dependency). Sirf Node.js chahiye.

## 1. Termux taiyaar karein
1. Play Store ki jagah **F-Droid** se *Termux* install karein.
2. Termux kholein aur ye chalayein:
```bash
pkg update -y && pkg upgrade -y
pkg install -y nodejs unzip git
termux-setup-storage
```
(Storage permission ko *Allow* karein.)

## 2. ZIP ko Termux me kholein
ZIP ko phone ke *Download* folder me rakhein, phir:
```bash
cd ~
unzip ~/storage/downloads/Sweet-And-Sour-Original-Design-Updated-Final.zip
cd A-One-Sweet-And-Sour
node -v      # 18 ya usse upar hona chahiye
```

## 3. Dependencies (install)
```bash
npm install
```
Ye sirf `package-lock` banata hai; koi bhaari package download nahi hota.

## 4. Website chalayein (testing)
```bash
npm run dev
```
Chrome me kholein: **http://localhost:8158** (port badalna ho to `node scripts/dev.mjs . 3000`).
Band karne ke liye Termux me `Ctrl + C`.

## 5. Check chalayein (galti pakadne ke liye)
```bash
npm run check     # JS syntax, missing files, ₹250 rule check
npm test          # order rules ke unit tests
```

## 6. Build (production folder)
```bash
npm run build
```
`dist/` folder banega. Yehi folder host par upload hota hai.
Build se pehle `check` apne aap chalta hai; galti ho to build ruk jaata hai.

## 7. Deploy (Firebase)
```bash
npm install -g firebase-tools
firebase login --no-localhost
firebase deploy --only firestore:rules      # ZAROORI: naye ₹250 minimum-order rule ke liye
firebase deploy --only hosting
```
- `firebase login --no-localhost` ek link dega; use Chrome me kholkar code Termux me paste karein.
- **Pehle `firestore:rules` deploy karein**, warna database level par ₹250 check active nahi hoga.

### GitHub Pages se deploy (agar aap CNAME/GitHub Pages use karte hain)
```bash
git add . && git commit -m "Update" && git push
```
(`CNAME` file project me maujood hai.)

## 8. Settings kahan badlein
- WhatsApp number / address / timing: `site-config.js`
- Minimum order (₹250): `order-rules.js` me `MIN_ORDER` **aur** `firestore.rules` me `250`.

## 9. Aam problems
| Problem | Hal |
|---|---|
| `node: not found` | `pkg install nodejs` |
| Page nahi khulta | Dev server chal raha hai? `npm run dev` dobara chalayein |
| Purana design/JS dikhe | Chrome me *Hard refresh* ya site data clear karein (JS/CSS ka cache 7 din hai) |
| Order Firestore me save nahi hua | `firebase deploy --only firestore:rules` karein aur login karke order dein |
