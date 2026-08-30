# Web Font Picker (WFP)

A bookmarklet that helps preview Google Web Fonts live on any website.

![Demo of the Web Font Picker previewing a font on an article page](demo.gif)

Built with [Vite](https://vitejs.dev/) and pnpm. The app code is classic
jQuery + Backbone; Vite bundles it into a single self-contained script.

Based on the original **Web Font Picker** by
[Daniel Gavrilov](http://gavrilov.co.uk) (MIT).

![CodeRabbit Pull Request Reviews](https://img.shields.io/coderabbit/prs/github/djsnipa1/google-font-bookmarklet?utm_source=oss&utm_medium=github&utm_campaign=djsnipa1%2Fgoogle-font-bookmarklet&labelColor=171717&color=FF570A&link=https%3A%2F%2Fcoderabbit.ai&label=CodeRabbit+Reviews)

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
URLs), so it loads the real assets from a URL. Just run:

```sh
pnpm build
```

The generated [`bookmarklet.js`](bookmarklet.js) loader already points at this
repo's GitHub Pages site (`https://djsnipa1.github.io/google-font-bookmarklet/`).
To host elsewhere, override the base:

```sh
WFP_BASE_URL=//<your-host>/<path>/ pnpm build
```

### GitHub Pages with Actions (recommended)

`dist/` is gitignored; instead of committing it, a workflow in
`.github/workflows/deploy-pages.yml` builds in CI and publishes `dist/` to
Pages:

1. Add the Google Fonts API key as a repository secret named
   `VITE_GFONTS_API_KEY` (Settings → Secrets and variables → Actions).
2. If your GitHub username differs from the workflow's `WFP_BASE_URL`, edit
   `.github/workflows/deploy-pages.yml` accordingly.
3. Push to `main` (or run it manually via Actions). The build fails loudly if
   the secret is missing.
4. In **Settings → Pages**, set Source to **GitHub Actions**. The site URL is
   `https://<user>.github.io/<repo>/`.
5. Use the generated [`bookmarklet.js`](bookmarklet.js) (loader base already
   points at your Pages site).

Outputs of `pnpm build` (all in `dist/`):

- `WFP.full.min.js` — minified bundle (jQuery, Backbone, Underscore and
  the app in one file)
- `WFP.css` — compiled stylesheet
- `bookmarklet-dev.txt` — a tiny loader for the dev server
  (http://localhost:5173); only works while `pnpm dev` runs.

Note: `PNPM` must match the lockfile version for
`--frozen-lockfile` to pass; the workflow pins pnpm 11 in
`.github/workflows/deploy-pages.yml` to match your lockfile.

## Known issues

For security, some sites block scripts from unapproved domains, so the picker
will not work on those (Github is one of them).
