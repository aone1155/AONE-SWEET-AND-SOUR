TEST-ONLY. Not loaded by the website. run.js drives headless Chromium (Playwright) against the real site files and,
because the build sandbox had no internet, answers the gstatic.com Firebase URLs with mockfb.js (an in-memory Firebase).
The deployed site always uses the real Firebase CDN. Run: npm i playwright && node tests/run.js (adjust browser path/ROOT in run.js).
