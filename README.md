# GitHub Chrome Extension

Chrome extension (Manifest V3) that enhances the GitHub web UI.
Built with [WXT](https://wxt.dev) + TypeScript.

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
The token is stored in `chrome.storage.local` on this computer only.

## Requirements

- Node.js 22+
- npm 10+
- Google Chrome

## Development

```bash
npm install
npm run dev          # opens Chrome with the extension loaded, hot reload
```

Manual loading: `npm run build`, then in `chrome://extensions` enable
*Developer mode* → *Load unpacked* → select `.output/chrome-mv3`.

## Scripts

| Command             | What it does                              |
| ------------------- | ----------------------------------------- |
| `npm run dev`       | Dev mode with hot reload                  |
| `npm run build`     | Production build → `.output/chrome-mv3`   |
| `npm run zip`       | Zip for Chrome Web Store upload           |
| `npm run typecheck` | TypeScript check                          |
| `npm test`          | Unit tests (Vitest)                       |

## Project layout

```
entrypoints/        WXT entrypoints (background, github.content, popup, options)
src/content/        DOM code for the sidebar panel
src/lib/            Shared logic: tar stream reader, line counter, languages, GitHub API
public/icon/        Extension icons
tests/              Unit tests
```
