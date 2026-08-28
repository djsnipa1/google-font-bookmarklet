# Web Font Picker (WFP)

A bookmarklet that helps preview Google Web Fonts live on any website.

Built with [Vite](https://vitejs.dev/) and pnpm. The app code is classic
jQuery + Backbone; Vite bundles it into a single self-contained script.

Based on the original **Web Font Picker** by
[Daniel Gavrilov](http://gavrilov.co.uk) (MIT).

## Requirements

- Node.js 18+
- [pnpm](https://pnpm.io/)

## Setup

```sh
pnpm install
cp .env.example .env   # then add your Google Fonts API key
```

The font list is fetched from the [Google Web Fonts Developer API](https://developers.google.com/fonts/docs/developer_api);
the key is read from `VITE_GFONTS_API_KEY` in `.env` (never committed).

## Development (fast loop)

```sh
pnpm dev
```

This runs `vite build --watch` plus a dev server on
http://localhost:5173/ , and regenerates the bookmarklet files on every
change.

### Test locally

Open http://localhost:5173/ — `index.html` is a harness page with the picker
already loaded, top-right. Edit anything in `src/` or `sass/`, save, refresh
the page, and the change is live.

### Test on a real website (the actual use case)

Important: `bookmarklet.dev.js` is a **file in the project root**, not
something you copy from the page at http://localhost:5173/ (that page is just
the local harness for preview).

1. Start `pnpm dev`.
2. Copy the contents of `dist/bookmarklet-dev.txt` into a new browser bookmark
   (one-time setup). It's a 516-byte loader that injects the CSS + JS straight
   from http://localhost:5173 — always small enough to never get truncated.
   (`bookmarklet.dev.js` is the same loader, kept as a project file.)
3. Visit any site (e.g. Google, Wikipedia) and click the bookmark — the picker
   loads top-right.
4. Edit `src/` or `sass/`, save, then refresh the site and re-click the
   bookmark to see the change.

The dev bookmarklet injects the app straight from
`http://localhost:5173`, so there are no rebuilds to wait on. It only works
while `pnpm dev` is running. For a bookmarklet that works without the dev
server, see the Production build section below.

## Production build (hosted bookmarklet)

The bookmarklet itself must stay tiny (browsers truncate large `javascript:`
URLs), so it loads the real assets from a URL. Host `dist/WFP.full.min.js`
and `dist/WFP.css` anywhere static (e.g. GitHub Pages), then point the loader
at it:

```sh
WFP_BASE_URL=//<your-host>/<path>/ pnpm build
```

Outputs:

- `dist/WFP.full.min.js` — minified bundle (jQuery, Backbone, Underscore and
  the app in one file)
- `dist/WFP.css` — compiled stylesheet
- [`bookmarklet.js`](bookmarklet.js) — a small (~500 B) hosted-loader bookmarklet;
  this is the one to put in a bookmark. It won't truncate. Uses `WFP_BASE_URL`,
  defaulting to the original `//gavrilov.co.uk/wfp/` — override it for your host.
- `dist/bookmarklet-dev.txt` — a tiny loader for the dev server
  (http://localhost:5173); only works while `pnpm dev` runs.

## Known issues

For security, some sites block scripts from unapproved domains, so the picker
will not work on those (Github is one of them).
