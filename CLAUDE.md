# CLAUDE.md

Browser extension (Manifest V3) for the GitHub web UI, built with WXT + TypeScript. Targets Chromium (Chrome, Edge, …) and Firefox 140+.

## Commands
- `npm run dev` – dev mode with hot reload
- `npm run build` – production build to `.output/chrome-mv3`
- `npm run build:firefox` / `npm run dev:firefox` – Firefox MV3 build to `.output/firefox-mv3`
- `npm run typecheck` / `npm test` – run both before considering a change done

## Conventions
- Entry points live in `entrypoints/` (WXT file-based: `background.ts`, `*.content.ts`, `popup/`).
- Put logic in `src/lib/` as pure functions and unit-test it in `tests/`; keep extension API calls in entrypoints (storage helpers in `src/lib/cache.ts`, `settings.ts`, `permissions.ts` are the exception).
- Use `import { browser } from 'wxt/browser'` for every extension API, never the `chrome` global, so the same code runs in Firefox. In tests `wxt/browser` is an in-memory fake (`fakeBrowser`).
- Manifest is generated from `wxt.config.ts` – never add a hand-written `manifest.json`.
- Request the minimum permissions; host permissions are `HOST_ORIGINS` in `src/lib/permissions.ts` (github.com, api.github.com, codeload.github.com). Firefox users can revoke them, so UI that depends on them checks `hasHostAccess()`.
- Firefox-only manifest keys (`browser_specific_settings.gecko`) go in the `browser === 'firefox'` branch of `wxt.config.ts`; never change the gecko `id`.
- GitHub is a SPA: content scripts must react to `wxt:locationchange`, not only to page load.
- Prefer stable selectors (`data-*`, ARIA roles) over GitHub's generated class names.
- No remote code (MV3 forbids it): no `eval`, no scripts loaded from CDNs.

## Architecture (lines-of-code panel)
- `entrypoints/github.content/` finds the sidebar "About" section (`src/content/sidebar.ts`) and mounts the panel as the last section of that sidebar; a MutationObserver re-mounts it and keeps it last when GitHub re-renders.
- It talks to the background over a `browser.runtime` Port (`src/lib/messages.ts`); progress messages keep the service worker alive during long downloads.
- `src/lib/count-repo.ts`: repo info → commit SHA → cache lookup → tarball stream → `TarStreamReader` → `LocAggregator`.
- Language mapping and ignore rules live in `src/lib/languages.ts`.
- When counting rules change, bump `COUNTER_VERSION` in `src/lib/cache.ts` so old cached results are ignored.
- GitHub uses hashed CSS class names in its React layout: match by structure and heading text, never by hashed classes.

## Git
- One logical change per commit, Conventional Commits style (`feat:`, `fix:`, `chore:` …).
