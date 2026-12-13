# Night Build — Vishwesh Penkar's portfolio

**▶ Live site: https://portfolio-vishweshpenkar25-5385s-projects.vercel.app**

[![Deploy to Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-000000?style=for-the-badge&logo=vercel)](https://portfolio-vishweshpenkar25-5385s-projects.vercel.app)

A playable night-skyline portfolio: a small robot named **Bit** walks the rooftops of
Navi Mumbai collecting sparks that power each section, and the page ends at sunrise.
Built with Next.js (App Router, static export), Tailwind CSS v4, and a hand-written
`<canvas>` game layer — no game engine, no CMS, no backend.

Every project, metric, and link lives in **one file**: [`content/site.ts`](content/site.ts).
To add or edit a project, edit that file only. Numbers there are verified against each
repository's README (see [`docs/SPRINT0-RECONCILIATION.md`](docs/SPRINT0-RECONCILIATION.md)).

## Run

```bash
npm install
npm run dev        # http://localhost:3000
```

## Build & check

```bash
npm run typecheck  # strict TypeScript
npm test           # content integrity + Bit physics (Vitest)
npm run build      # static export into out/
node scripts/check-links.mjs   # verify every external link in the built page
python3 scripts/generate-assets.py  # regenerate og.png + favicon (needs Pillow)
```

## Deploy (Vercel)

Production: https://portfolio-vishweshpenkar25-5385s-projects.vercel.app
(Vercel project `portfolio`, GitHub-connected — every push to `main` auto-deploys;
Deployment Protection is off so the site is public.)

The site is a static export (`output: 'export'` in `next.config.ts`), so any static
host works. On Vercel:

1. Import this repo (`vishweshpenkar06/portfolio`) — framework preset **Next.js**,
   no build overrides needed.
2. `NEXT_PUBLIC_SITE_URL` is set in the Vercel project (Production) so `sitemap.xml`,
   `robots.txt`, and Open Graph URLs use the real domain. If it is ever unset, they
   fall back to the GitHub repo URL.

## Play

- **Scroll** — the whole portfolio reads top-to-bottom without touching the game.
- **Walk** — click/tap the rooftop to focus it, then `←` `→` / `A` `D` to walk,
  `Space` to jump, `E` / `Enter` to enter a glowing doorway, `Esc` to release focus.
  On touch devices use the on-screen `◀ ▶ ▲` buttons.
- **Sparks** — 24 sparks total (6 on the rooftop, 18 beside section titles).
  Collecting all 24 fires a burst. Nothing is locked behind sparks.

## Structure

```
app/            layout (fonts, metadata, JSON-LD), page, globals.css (tokens), sitemap, robots
components/     sections/ (Hero, Arcade, SideQuests, Operator, Toolbelt, Process, Contact)
                ui/ (TopBar, ProgressRail, SparkContext, dialogs, vignettes, boot)
                game/ (lazy canvas mount)
game/           physics.ts (spec constants, unit-tested), sprites.ts (Bit frames),
                scene.ts (5 parallax layers), input.ts, sound.ts (Web Audio, off by default)
content/        site.ts — the only place content lives
public/         resume.pdf, og.png, projects/<slug>.png (optional screenshot overrides)
scripts/        check-links.mjs, generate-assets.py
tests/          content.test.ts, physics.test.ts
```

Sprint history is in the git log (`sprint0` … `sprint7`), one commit per sprint,
each pushed to `main` after review.
