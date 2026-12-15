# Metro CCAR-P

node tools/serve.mjs

Installable, offline-first study app for the Claude Certified Architect – Professional exam. It packs everything in
`../ccar-p-portal` (lessons, question bank, guides, course notes and the mirror of the official docs) into one PWA.
The syllabus is drawn as an underground network: 7 lines (domains), 39 stations (skills), one interchange.

The interface is in Spanish. Lessons, questions and official docs stay in English, like the exam.

## Run it

```sh
node tools/build.mjs     # reads ../ccar-p-portal and writes dist/
node tools/serve.mjs     # http://localhost:4173
```

If only `src/` changed, `node tools/build.mjs --shell` refreshes the app in a second and keeps the generated content.

Open the URL in Chrome or Edge and choose "Install app". Once the first download ends, the app works with the server
stopped.

Requirements: Node 20+, and Python 3.10+ with Pillow for the images. `--no-media` reuses the images already converted
in `.cache/`. `--portal <path>` points to another copy of the portal.

## Install it on a phone

Phones only install PWAs served over HTTPS, so `dist/` needs a static host. It uses relative paths and no server code,
so any subfolder works. The largest file is under 25 MB.

The mirror contains third-party material (Anthropic docs, articles and exam PDFs). Keep the site behind a login unless
you have confirmed that you may redistribute it.

## Publish it

Every push to `main` that touches `dist/` publishes it to GitHub Pages, under `/metro/` (`.github/workflows/pages.yml`).
The same site serves the original portal under `/portal/` and a cover page from `../site`. The cover page holds the only
manifest, so the two apps install together as one and "Cambiar de app" goes back to the cover. The workflow does not build
anything: run the build and commit `dist/` first. The repository needs Settings > Pages > Source set to
**GitHub Actions**.

## What works offline

| Part | Size | When it is stored |
|---|---|---|
| App, lessons, 283 questions, guides, summaries, flashcards | 2 MB | On the first visit |
| 1,506 official pages | 12 MB | In the background, right after |
| PDFs, images and diagrams | 22 MB | In the background, right after |
| Videos | 36 MB | In the background, last |

The background download can be paused, resumed or deleted in "Taquilla". It does not start on its own with data saver
on or, where the browser reports it, on mobile data.

## Structure

| Path | Purpose |
|---|---|
| `src/` | App source: plain ES modules, no framework and no bundler |
| `src/js/generator.js` | Exam generator: filters and split of questions by official weight |
| `src/js/exam.js` | Ticket machine, exam runner, results and history |
| `src/js/docs.js` | Reader for the official docs. Renders very large pages in pieces |
| `src/js/offline.js` | Download manager |
| `src/js/backup.js` | Validates a progress backup before restoring it |
| `src/sw.js` | Service worker. The build fills in its version and file list |
| `tools/build.mjs` | Packs the portal into `dist/` |
| `tools/index-docs.mjs` | Builds the BM25 inverted index for the docs search (`dist/core/index.<hash>.bin`) |
| `tools/media.py` | Converts images to WebP |
| `tools/icons.py` | Builds the icons from `branding/logo.png` (needs Pillow) |
| `branding/` | Original logo. Not published |
| `dist/` | Generated site, ready to host |

After changing the portal or `src/`, run the build again. Installed apps show an "Actualizar" button when they find the
new version.

## Progress

Progress lives in the `localStorage` of each device. "Taquilla" exports it to a JSON file and restores it on another
device. It is separate from the progress of the original portal.

Missed questions come back the same day and then after 1, 3 and 7 days. Flashcards also use 14 and 30 days.

## Licences

Hammersmith One and Overpass: SIL Open Font License. marked: MIT. DOMPurify: Apache 2.0 or MPL 2.0.
