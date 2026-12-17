# Moodle tools · notes for assistants

- Moved out of Sketch on 2026-12-17 (user: «it serves all the apps, keep it in its own repo»; assistant C, thread «إعادة تصميم أداة سحب Moodle»). Moodle 1.0.0 = Sketch 4.79.0's `moodle-pull.js` unchanged except `VER`.
- User rule: do NOT change the Safari-style look of the pull card.
- Sketch's `moodle-pull.js` / `moodle-preview.js` are loaders of `https://fbs-moodle.web.app/…`; make changes here only.
- Test without Moodle: Playwright page at a fake host with `window.M={cfg:{wwwroot,…}}`, `/mod/assign/view.php?action=grading`, rows with `/user/view.php?id=` links and file links in any of the three forms (`/pluginfile.php/…`, `pluginfile.php?file=…`, `local/filepreview/preview.php?p=…`).
