# CLAUDE.md

Chrome extension (Manifest V3) for the GitHub web UI, built with WXT + TypeScript.

## Commands
- `npm run dev` – dev mode with hot reload
- `npm run build` – production build to `.output/chrome-mv3`
- `npm run typecheck` / `npm test` – run both before considering a change done

## Conventions
- Entry points live in `entrypoints/` (WXT file-based: `background.ts`, `*.content.ts`, `popup/`).
- Put logic in `src/lib/` as pure functions and unit-test it in `tests/`; keep `chrome.*` calls in entrypoints.
- Manifest is generated from `wxt.config.ts` – never add a hand-written `manifest.json`.
- Request the minimum permissions; `host_permissions` stays limited to `https://github.com/*`.
- GitHub is a SPA: content scripts must react to `wxt:locationchange`, not only to page load.
- Prefer stable selectors (`data-*`, ARIA roles) over GitHub's generated class names.
- No remote code (MV3 forbids it): no `eval`, no scripts loaded from CDNs.

## Architecture (lines-of-code panel)
- `entrypoints/github.content/` finds the sidebar "About" section (`src/content/sidebar.ts`) and mounts the panel as the last section of that sidebar; a MutationObserver re-mounts it and keeps it last when GitHub re-renders.
- It talks to the background over a `chrome.runtime` Port (`src/lib/messages.ts`); progress messages keep the service worker alive during long downloads.
- `src/lib/count-repo.ts`: repo info → commit SHA → cache lookup → tarball stream → `TarStreamReader` → `LocAggregator`.
- Language mapping and ignore rules live in `src/lib/languages.ts`.
- When counting rules change, bump `COUNTER_VERSION` in `src/lib/cache.ts` so old cached results are ignored.
- GitHub uses hashed CSS class names in its React layout: match by structure and heading text, never by hashed classes.

## Git
- One logical change per commit, Conventional Commits style (`feat:`, `fix:`, `chore:` …).
