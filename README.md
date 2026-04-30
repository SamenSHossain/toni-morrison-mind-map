# Toni Morrison Interactive Mind Map (web app)

This is a standalone **Vite + React + TypeScript** app that runs the mind map in a normal browser.

## Run locally

```bash
cd morrison-mind-map-app
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

## Build static site

```bash
npm run build
npm run preview
```

Output is in `dist/` (you can host on any static file host).

## How it works

- `src/MorrisonMindMap.tsx` is the mind map UI (copied from the Cursor canvas source).
- `src/cursor/canvas.tsx` is a small browser shim that replaces Cursor’s `cursor/canvas` SDK.
- Class contributions and form state persist in **`localStorage`** (keys prefixed with `tm_canvas_`).

## Clear saved class data

In the browser devtools, run:

```js
Object.keys(localStorage).filter(k => k.startsWith("tm_canvas_")).forEach(k => localStorage.removeItem(k));
```
