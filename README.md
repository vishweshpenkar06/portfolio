# Night Build — Vishwesh Penkar's portfolio

**▶ Live site: https://portfolio-vishweshpenkar25-5385s-projects.vercel.app**

[![Deploy to Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-000000?style=for-the-badge&logo=vercel)](https://portfolio-vishweshpenkar25-5385s-projects.vercel.app)

A playable night-skyline portfolio: a small robot named **Bit** walks the rooftops of
Navi Mumbai collecting sparks that power each section, and the page ends at sunrise.
Built with Next.js (App Router, static export), Tailwind CSS v4, and a hand-written
`<canvas>` game layer — no game engine, no CMS, no backend.

## What's inside

- **Scroll-walk hero** — Bit crosses a full-res night skyline; click billboards to warp to
  sections, jump with Space/tap, grab spinning route coins, bonk ?-blocks. Recruiter CTAs
  (builds / résumé / email) sit right in the scene.
- **4 playable worlds** — World 1 *Sparks Run* (dusk + embers), World 2 *Neon District*
  (neon signs, lifts, wind), World 3 *Block Party* (daytime ?-blocks & brick smash),
  World 4 *Daily Run* (seeded daily remix, race the ghost).
- **The Arcade** — 8 featured builds as game cartridges with screenshots, architecture
  diagrams and measured numbers; **Side Quests** — 10 more projects (one private repo is
  shown without a link).
- **Operator File, Toolbelt, Process, FAQ accordion, Notes guestbook, Send a Signal** —
  plus ⌘K palette, backtick terminal, achievements, rain/ambient-pad toggles and a
  chiptune SFX engine. Full audit + polish history: [`docs/MEGA-POLISH-PLAN.md`](docs/MEGA-POLISH-PLAN.md);
  sprite asset specs: [`bits-sprites/ASSET-PROMPT.md`](bits-sprites/ASSET-PROMPT.md).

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

- **Scroll-walk hero** — the pinned night-rooftop scene: scrolling walks Bit past
  neon billboards for each district; `Space`/click jumps; arrow keys scroll while the
  stage is focused; billboards and the **Skip the walk** button jump to sections.
- **Sparks Run** — a playable platformer level (plus the harder **Neon District**
  with moving platforms, wind, and a secret spark): gaps, steam hazards, checkpoints,
  bonkable pigeons, a boss-pigeon gate, ghost replay of your best run, daily seeded course.
- **Sparks** — 24 total (12 along the hero route, 12 beside section titles).
  Collecting all 24 fires fireworks. Achievements toast for first spark, cabinet
  tourist, night owl, pigeon bonk — and yes, the Konami code does something.
- **Terminal** — press `` ` `` (backtick) anywhere: `projects`, `skills`, `open mcpilot`,
  `goto play`, `sudo hire-me`… `?` shows every shortcut; `⌘K` searches everything.
- **Chat with Bit** — the round button bottom-right: a walkie-talkie that answers
  from this site's own facts.
- **Guestbook** — leave a note; it lives only in your browser (labeled as such).
- **Weather** — Rain toggle in the hero (streaks + splashes); the cursor is a flashlight.
- **Sound** — off by default (top bar). Footsteps, CRT dialog power-on, quest fanfares,
  and an ambient synth pad that shifts night→dawn as you scroll the hero.

Everything also works by plain scrolling/tapping: no interaction is ever required
to read the portfolio, and reduced-motion / Animations-off renders still scenes.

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
