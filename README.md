# Txtly

[![CI](https://github.com/leoelicos/txtly/actions/workflows/ci.yml/badge.svg)](https://github.com/leoelicos/txtly/actions/workflows/ci.yml)

An offline-first text editor. Notes stay in this browser, autosave as you type, and keep working when the network does not.

The original 2023 app was an Express + Webpack PWA with a single CodeMirror 5 buffer. This rewrite is a static Vite + TypeScript PWA with CodeMirror 6, multiple documents, export and import, and a first-class offline install.

## Use it

- Live site: the URL in this repository’s homepage field (Vercel)
- Source: https://github.com/leoelicos/txtly

Install Txtly from the **Install app** button when your browser offers it, or use the browser’s install / add-to-home-screen control. After the first visit, opening the site without a network still loads your notes.

## Features

- Multiple documents stored in IndexedDB, with autosave
- CodeMirror 6 with plain text, Markdown, JavaScript, TypeScript, JSON, HTML and CSS
- Export the current file, or a full JSON backup; import either kind
- Keyboard shortcuts (Ctrl or Cmd + /)
- Light, dark, or system theme
- Installable PWA that works fully offline
- Layout that holds together from 320px wide, and WCAG 2.2 AA coverage in CI

## Development

Node 22 or newer is required.

```sh
git clone https://github.com/leoelicos/txtly.git
cd txtly
npm install
npm run dev
```

Then open http://127.0.0.1:5188

```sh
npm run check      # lint, typecheck, unit tests, production build
npm test           # Vitest
npm run test:e2e   # Playwright, including axe and a 320px overflow check
```

Dev server: port 5188. Playwright preview: port 4388. Both bind only to 127.0.0.1.

If you still have notes from the 2023 app in this browser, Txtly will import the old IndexedDB record into a document on first open.

## License

© Leo Wong <leoelicos@gmail.com>

Licensed under the [MIT License](./LICENSE).
