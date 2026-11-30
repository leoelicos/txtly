# AGENTS.md — Txtly

Shared context for every contributor, human or AI. Read this first; don't rediscover the repo or rely on chat history.

## Purpose

Txtly is an offline-first text editor. Notes live in IndexedDB in this browser, autosave as you type, and keep working when the network does not. The 2026 rewrite is a static Vite + TypeScript PWA: the original Express server is gone. Live site is the repo homepage (Vercel).

## Stack

Vanilla TypeScript (strict, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`), Vite, CodeMirror 6, `idb`, IBM Plex Sans/Mono, `vite-plugin-pwa`. No UI kit. Tests: Vitest (jsdom + `fake-indexeddb`) and Playwright + `@axe-core/playwright` (Chromium, WCAG 2.2 AA). Lint with oxlint (`--deny-warnings`). Node 22+.

## Repo map

```
index.html                 app shell; inline script applies the saved theme before paint
vite.config.ts             Vite + PWA + Vitest (jsdom, src/**/*.test.ts)
playwright.config.ts       e2e preview on 127.0.0.1:4388 (override with E2E_PORT)
vercel.json                Vite build settings
.github/workflows/ci.yml   lint, typecheck, unit tests, build, Playwright + axe
public/                    favicon, logo, PWA icons
src/
  main.ts, app.ts          entry and UI wiring
  styles/                  tokens and layout (320px-first, light/dark)
  lib/document.ts          pure document model, backup import/export
  lib/storage.ts           IndexedDB (documents + meta; migrates the 2023 `txtly` store)
  lib/theme.ts             light / dark / system (`txtly:theme`)
  lib/shortcuts.ts         keyboard shortcuts
  lib/counts.ts, time.ts   status bar helpers
  editor/createEditor.ts   CodeMirror 6 factory
  test/setup.ts            fake-indexeddb and database reset
e2e/                       edit, persist, offline, 320px overflow, axe, screenshots
```

Unit tests sit beside the code as `*.test.ts`.

## Commands

- `npm run dev` serves http://127.0.0.1:5188 (strict, unique port)
- `npm run check` = lint + typecheck + unit tests + build
- `npm test` unit tests only; `npm run test:e2e` Playwright; `npm run screenshots` writes PNGs (see `SCREENSHOT_DIR`)

## Rules

- **No manual testing.** Behaviour changes need a unit or e2e test. `npm run check` and `npm run test:e2e` must be green.
- **Document rules live in `src/lib/document.ts`.** Keep them pure and tested. IndexedDB access stays in `src/lib/storage.ts`.
- **Accessibility is a gate.** axe must pass in light and dark; keyboard paths are tested; targets ≥ 24px; no sideways scrolling from 320px. Use native elements before ARIA. Colour is never the only state cue.
- **Respect `prefers-reduced-motion`.** No essential information only in motion.
- **Works offline.** The service worker precaches the app shell and assets. Do not add a network-only feature without an offline fallback.
- **No secrets.** This app has no API keys and should stay that way.
- **Unique ports.** Dev 5188, Playwright 4388. Never kill other processes or reuse another project's port.
- Free tools only. oxlint is the style guide.
