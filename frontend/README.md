# Trove frontend (React + Vite)

Replaces `public/index.html`. The production build is written straight into
`../public/`, so the file Render serves is still `public/index.html`.
**Nothing changes in FastAPI or on Render.**

## Backend contract (unchanged)

All network code lives in one file: `src/lib/chatStream.js`.

- `POST /chat` with `{ query, user_id: 1, conv_id: 1 }`
- Reads the same events as before: `thinking`, `tool_call`, `tool_result`, `message`, `error`, `done`
- The text shown for each activity step is exactly the `data` your backend sends in `tool_call`.

## Repo layout

```
your-repo/
├── frontend/        <- this folder (React source)
├── public/          <- build output lands here (index.html + assets/)
└── src/             <- your Python backend (untouched)
```

## First-time setup (local machine)

Needs Node 18 or newer (`node -v`).

```bash
# 1. put this folder at the repo root as frontend/
cd frontend
npm install
```

Heads up: `npm run build` **empties `public/`** before writing. If it holds anything
besides the old `index.html`, move that elsewhere first. The old page stays in Git history.

## Develop locally

Two terminals:

```bash
# terminal 1, repo root: your backend
uvicorn src.agent:app --port 8001

# terminal 2
cd frontend
npm run dev          # open http://localhost:5173
```

The dev server forwards `/chat` to `127.0.0.1:8001` (see `vite.config.js`),
so the relative `/chat` URL behaves exactly like production.

## Build and deploy

```bash
cd frontend
npm run build        # writes ../public/index.html and ../public/assets/*
cd ..
git add -A
git commit -m "new trove frontend"
git push             # Render redeploys on its own
```

Render's build command stays as it is (pip install ...). It never runs npm,
because the built files are committed. After deploy, hard-refresh (Ctrl+Shift+R).

## Updating later

Edit anything in `frontend/src`, then repeat **Build and deploy**.
Always commit the changed `public/` files with the source, including deleted old
hashed files in `public/assets/` (`git add -A` handles it).

## Where to change things

| Want to change | File |
|---|---|
| Your name, currency, prompt cards, greetings | `src/config.js` |
| Colours, spacing, type, motion | `src/styles.css` (tokens at the top) |
| Product / order card field names | `src/lib/adapters.js` |
| Turn on or off product/order cards | `SHOW_RESULT_CARDS` in `src/config.js` |
| Font (Geist) | `src/main.jsx`. Swap for `@fontsource-variable/manrope` if you prefer |

## Product and order cards

I had not seen your real `tool_result` payloads, so `src/lib/adapters.js` looks for
any object that has a name and a price (product) or an order id and a status (order).
If your field names differ, add them to the key lists at the top of that file.
If nothing matches, no cards appear and the answer renders as markdown, so nothing breaks.
