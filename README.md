# TESTIT

Medical question practice, AI prompt authoring, concept revision and Anki export.

Production: https://phillipchabasa.github.io/testit/

- `v2/` — React, TypeScript and Vite source; see [development instructions](v2/README.md).
- Repository root — tested static production build for the existing GitHub Pages branch configuration.
- `legacy/` — preserved original interface, Google integration and advanced legacy tools.
- `v2/ARCHITECTURE.md` — data compatibility, recovery and migration architecture.

## Updating

From `v2/`, run `npm ci`, `npm test`, `npm run build`, `npm run test:browser`, and `npm run test:release`. Browser checks use installed Microsoft Edge; set `TESTIT_BROWSER` for another compatible Chromium executable. After validation, `npm run release:stage` copies the build to the repository root. Review and publish the source and artifacts together.

The root stays on the same origin so existing browser data remains accessible. For updates, finish or suspend your session and use **Save & reload** when offered. Google synchronization remains in the original interface linked from Settings. Clinical content is not automatically verified or approved.

## Question images and exam tools

The question screen includes question navigation, bookmarks, elimination, a calculator, session notes, a lab-reference panel, reading settings, and a privacy cover. The privacy cover does not pause the timer and is not password security. Session notes are saved with the session on the current device and included in the app's data backup.

An imported question may include `"image_url": "https://example.com/image.jpg"` and an optional `"image_alt": "Description of the image"`. PNG, JPEG, GIF and WebP base64 data URLs also work, subject to browser storage limits. Remote images need network access and may stop working if the source becomes unavailable. When an image is present, use the image toolbar to zoom, invert, or increase contrast.

The lab panel includes a searchable offline selection of USMLE sample reference ranges with source link and SI units. It is not an exhaustive catalogue, and reference intervals vary by laboratory and population. Use the reporting laboratory’s ranges for patients.

To annotate: pick a colour, select question text, click the highlighter icon, then select the highlighted text to add or edit a note. A pencil indicates a note. Highlights are saved per session; older highlights remain available.

## Google Drive backup in TESTIT 2.0

In Settings & data, choose Connect Google Drive, then save a backup or select one to restore. Each save creates a separate snapshot in the Google Drive app-data folder; the original TESTIT backup is also listed when accessible through the same Google Cloud project and account. This is manual backup and restore, not automatic two-way sync. Restore replaces matching records after confirmation, so export a local backup before restoring. Finish or suspend sessions first.

Google Identity Services and Drive require internet, the Drive API, an OAuth consent configuration and an authorised JavaScript origin on the Google Cloud client. The existing application client ID is retained; sign-in cannot work on a different origin unless that origin is authorised by the client owner. A token is held only in memory and a new connection may be needed after expiry or navigation. Live sign-in and Drive access must be tested on the authorised production origin with an actual Google account.
