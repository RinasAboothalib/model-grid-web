# Model Grid

[![Deploy to GitHub Pages](https://github.com/RinasAboothalib/model-grid/actions/workflows/deploy.yml/badge.svg)](https://github.com/RinasAboothalib/model-grid/actions/workflows/deploy.yml)

Landing site for **Model Grid** — a commercial model agency in Colombo, Sri Lanka.
*The right talent for the right production.*

Built with **Next.js + React + TypeScript + Tailwind CSS**. The landing page opens
with an animated scroll hero (`HelixRibbonHero`) — the headline with pinned
snapshots around it — then flows into editorial sections for the roster,
featured talent, brands, models and contact.

🔗 [@modelgridlk on Instagram](https://www.instagram.com/modelgridlk/)

## Tech

| | |
|---|---|
| Framework | Next.js 16 (App Router, static export) + React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS (shadcn-style structure) |
| Icons | lucide-react |

## Structure

```
next.config.mjs                Static export settings
src/
  app/                          Next.js layout (head, metadata) and page
  App.tsx                       Branded hero + page sections
  index.css                     Tailwind + brand tokens
  components/ui/
    helix-ribbon-hero.tsx       The animated scroll hero
  sections/Sections.tsx         Roster, comp card, brands, models, contact
  lib/utils.ts                  cn() class helper
public/assets/                  logo.jpg + p1–p12.jpg (Instagram imagery)
tailwind.config.ts              Brand palette & fonts
```

## Brand palette

Cream `#F7F2EA` · Sand `#EFE6D8` · Charcoal `#241D18` · Ink `#17120F` ·
**Magenta `#C8184F`** · Deep `#A1123F` · Blush `#E68AA6`.
The hero uses the magenta field with cream type; headings are Playfair Display,
body is Inter, with a Dancing Script accent word.

## Develop

```bash
npm install
npm run dev      # http://localhost:3000/
npm run build    # type-check + production build to out/
```

## Deploy

Pushing to `main` runs [.github/workflows/deploy.yml](.github/workflows/deploy.yml),
which builds and publishes `out/` to GitHub Pages.
**One-time setup:** repo → Settings → Pages → *Build and deployment* → Source =
**GitHub Actions**. The site then serves at
`https://rinasaboothalib.github.io/model-grid/`.

> The site is built to be served from the root (`/`). To serve it from a
> sub-path such as `/model-grid/`, set `basePath` in `next.config.mjs`.

## Notes

- Ribbon/grid images are the Model Grid Instagram assets (web-size, ≈512–640 px);
  swap in higher-res originals when available.
- The hero respects `prefers-reduced-motion` (it fades in place instead of animating).
- Copy and talent specs are drawn from the Instagram posts and the branding
  proposal — confirm before treating as final.
