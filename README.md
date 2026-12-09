# Model Grid

[![Deploy to GitHub Pages](https://github.com/RinasAboothalib/model-grid/actions/workflows/deploy.yml/badge.svg)](https://github.com/RinasAboothalib/model-grid/actions/workflows/deploy.yml)

Landing site for **Model Grid** — a commercial model agency in Colombo, Sri Lanka.
*The right talent for the right production.*

Built with **Vite + React + TypeScript + Tailwind CSS**. The landing page opens
with an animated scroll hero (`HelixRibbonHero`) — the name splits apart while a
ribbon of the agency's Instagram posts bends around a helix and spins past,
landing in a captioned grid — then flows into editorial sections for the roster,
story, featured talent, brands, models and contact.

🔗 [@modelgridlk on Instagram](https://www.instagram.com/modelgridlk/)

## Tech

| | |
|---|---|
| Framework | React 18 + Vite 5 |
| Language | TypeScript |
| Styling | Tailwind CSS (shadcn-style structure) |
| Icons | lucide-react |

## Structure

```
index.html                     Vite entry
src/
  main.tsx                      React bootstrap
  App.tsx                       Branded hero + page sections
  index.css                     Tailwind + brand tokens
  components/ui/
    helix-ribbon-hero.tsx       The animated scroll hero
  sections/Sections.tsx         Roster, story, comp card, brands, models, contact
  lib/utils.ts                  cn() + asset() base-path helper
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
npm run dev      # http://localhost:5173/
npm run build    # type-check + production build to dist/
npm run preview  # serve the built site
```

## Deploy

Pushing to `main` runs [.github/workflows/deploy.yml](.github/workflows/deploy.yml),
which builds and publishes `dist/` to GitHub Pages.
**One-time setup:** repo → Settings → Pages → *Build and deployment* → Source =
**GitHub Actions**. The site then serves at
`https://rinasaboothalib.github.io/model-grid/`.

> `vite.config.ts` uses `/model-grid/` when built by GitHub Actions and `/`
> everywhere else (Vercel, local). If the
> repo is renamed, update that sub-path.

## Notes

- Ribbon/grid images are the Model Grid Instagram assets (web-size, ≈512–640 px);
  swap in higher-res originals when available.
- The hero respects `prefers-reduced-motion` (it fades in place instead of animating).
- Copy and talent specs are drawn from the Instagram posts and the branding
  proposal — confirm before treating as final.
