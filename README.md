# Night Build — Vishwesh Penkar's portfolio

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

Temporary claimable deployment (Sprint 7): https://out-roan-ten.vercel.app —
run `vercel login` then claim it, or simply redeploy from this repo.

The site is a static export (`output: 'export'` in `next.config.ts`), so any static
host works. On Vercel:

1. Import this repo (`vishweshpenkar06/portfolio`) — framework preset **Next.js**,
   no build overrides needed.
2. Optionally set `NEXT_PUBLIC_SITE_URL` to the production URL so `sitemap.xml`,
   `robots.txt`, and Open Graph URLs use the real domain instead of the fallback.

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
