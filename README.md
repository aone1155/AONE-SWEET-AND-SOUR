# A One Sweet & Sour – Storefront

Existing storefront built with HTML/CSS/JavaScript and Firebase, with Vite used to compile the React drawer-brand component and prepare the production files. The existing page designs and Firebase integrations are retained.

## Requirements
- Node.js 20.19+ (or a supported newer release)
- npm

## Local checks and production build
```bash
npm install
npm run check
npm test
npm run build
```

The production website is generated in `dist/`.

## Firebase Hosting deployment
The Firebase Hosting public directory is configured as `dist`, so deploy only after a successful production build:

```bash
firebase deploy --only hosting
```

Firestore and Storage rules are separate. Review them carefully in Firebase Console before deploying any rules. Do not deploy rules as part of a routine hosting update unless you intend to change backend security.

## Important migration note
This package is not yet a full 21-page React rewrite. The original HTML/JavaScript pages remain the active application; React currently mounts the drawer brand component. A full page-by-page React migration is a separate development phase.
