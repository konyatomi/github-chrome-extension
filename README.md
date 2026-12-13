# RepoLines - Lines of Code for GitHub

Browser extension (Manifest V3) that shows lines of code per language in the
GitHub repository sidebar.
Built with [WXT](https://wxt.dev) + TypeScript. Runs in Chrome, Edge, Brave,
Opera, Vivaldi (same Chromium build) and Firefox 140+ (separate build).

## Supported browsers

| Browser                              | Build                          | Store                                   |
| ------------------------------------ | ------------------------------ | --------------------------------------- |
| Chrome, Brave, Vivaldi               | `npm run zip`                  | Chrome Web Store                        |
| Edge                                 | `npm run zip` (same zip)       | Microsoft Edge Add-ons                  |
| Opera                                | `npm run zip` (same zip)       | Opera Add-ons (or Chrome Web Store)     |
| Firefox 140+ (Android 142+)          | `npm run zip:firefox`          | addons.mozilla.org (AMO)                |

Extension APIs go through `browser` from `wxt/browser`, which maps to
`chrome.*` in Chromium and to the native `browser.*` in Firefox. In Firefox the
background runs as an event page instead of a service worker; WXT generates the
right manifest for each browser.

## Features

**Lines of code panel.** On a repository page a *Lines of code* section appears
at the bottom of the right sidebar: total lines, files, and lines per language
with a GitHub-style language bar.

- Works on public **and private** repositories (private ones need a token, see below).
- Counts the default branch, or the branch in the URL on `/tree/<branch>` pages.
- Jupyter notebooks (`.ipynb`): only code-cell lines count (no outputs, markdown or JSON).
- Skips dependencies and build output (`node_modules`, `vendor`, `dist`, …),
  lockfiles, minified files and binary files. Blank lines and comments are counted.
- Results are cached per commit; *Recount* forces a fresh count.
- Repositories over 300 MB are only counted after clicking *Count anyway*.

How it works: the background service worker downloads the repository tarball
through the GitHub REST API, unzips it as a stream and counts newlines per file.

### GitHub token (private repositories)

Open the extension's **Settings** (popup → Settings) and paste a
[fine-grained personal access token](https://github.com/settings/personal-access-tokens/new)
with *Repository permissions → Contents: Read-only* for the repositories you
want to count. Without a token only public repositories work (60 API requests/hour).
The token is stored in the extension's local storage on this computer only.

### Site access (Firefox)

Firefox lets users decline or later turn off an extension's site access
(`about:addons` → extension → *Permissions*). Without it the panel cannot appear.
The popup then says so, and the **Settings** page shows an
*Allow access to GitHub* button that asks for it again.

## Requirements

- Node.js 22+
- npm 10+
- Google Chrome (or another Chromium browser) and/or Firefox 140+

## Development

```bash
npm install
npm run dev          # opens Chrome with the extension loaded, hot reload
npm run dev:firefox  # same in Firefox
```

Manual loading:

- **Chromium:** `npm run build`, then in `chrome://extensions` enable
  *Developer mode* → *Load unpacked* → select `.output/chrome-mv3`.
- **Firefox:** `npm run build:firefox`, then in `about:debugging#/runtime/this-firefox`
  → *Load Temporary Add-on…* → select `.output/firefox-mv3/manifest.json`
  (removed when Firefox restarts).

### Publishing to Firefox (AMO)

`npm run zip:firefox` creates two files in `.output/`: the extension zip and a
`*-sources.zip`. AMO asks for the source code because the code is bundled; upload
the sources zip there. The add-on ID is set in `wxt.config.ts`
(`browser_specific_settings.gecko.id`) and must never change after the first upload.

### Store listings

- Listing texts (English and Hungarian), categories, permission justifications and
  screenshot guidance: [`docs/store-listing.md`](docs/store-listing.md)
- Privacy policy: [`PRIVACY.md`](PRIVACY.md) (must be reachable at a public URL)
- Store logo, promo tiles and the three icon designs: [`store-assets/`](store-assets/README.md)

## Scripts

| Command                 | What it does                                   |
| ----------------------- | ---------------------------------------------- |
| `npm run dev`           | Dev mode with hot reload (Chrome)              |
| `npm run dev:firefox`   | Dev mode with hot reload (Firefox)             |
| `npm run build`         | Production build → `.output/chrome-mv3`        |
| `npm run build:firefox` | Production build → `.output/firefox-mv3`       |
| `npm run zip`           | Zip for Chrome Web Store / Edge / Opera        |
| `npm run zip:firefox`   | Zip + sources zip for addons.mozilla.org       |
| `npm run typecheck`     | TypeScript check                               |
| `npm test`              | Unit tests (Vitest)                            |

## Project layout

```
entrypoints/        WXT entrypoints (background, github.content, popup, options)
src/content/        DOM code for the sidebar panel
src/lib/            Shared logic: tar stream reader, line counter, languages, GitHub API
public/icon/        Extension icons (variant C)
store-assets/       Store logo, promo tiles, icon variants and their generator scripts
docs/               Store listing texts
tests/              Unit tests
```
