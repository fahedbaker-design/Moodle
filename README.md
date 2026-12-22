# Moodle tools

Version 1.1.0 · https://fbs-moodle.web.app

Safari bookmark tools that work inside a Moodle page with the teacher's own open session. Read-only towards Moodle. They serve every Studio app (Sketch, Check, Grade…).

- `index.html`: the setup page: the bookmark code + «نسخ» + steps.
- `moodle-pull.js`: «سحب مودل»: reads «View all submissions», downloads every file (3 at a time), and saves one ZIP in Moodle's folder format (`Name_ID_assignsubmission_file_/`). Safari-style card, bottom centre, follows light/dark; the ZIP is named «course - section - exercise» from the page, and the name can be edited in the card from the start.
- `moodle-preview.*`: full-screen quick review on the same page.

Deploy: push to `main` → Firebase Hosting site `fbs-moodle` (project studio-apps-305ad, secret `FIREBASE_SERVICE_ACCOUNT_STUDIO_APPS`).

Old address: `https://fbs-sketch.web.app/moodle-pull.js` is a one-line loader of this site's file, so old bookmarks keep working. Change the tool here only.
