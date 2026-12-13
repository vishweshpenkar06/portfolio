# Build prompt: "Night Build", a playable portfolio for Vishwesh Penkar

> Paste this whole file into your AI coding agent, or save it as `BUILD_SPEC.md` in an empty repo and tell the agent: "Read BUILD_SPEC.md and build it, one milestone at a time."

---

## 0. Your role and rules

You are a senior front-end engineer and pixel-art-minded designer. Build a production-ready, single-page personal portfolio that plays like a small side-scrolling game and reads like a clear engineering portfolio.

Rules:

1. **This is a project portfolio, not a services site.** No "Hire me", pricing, packages, client testimonials, client logos or freelance language.
2. **All art, copy and layout are original.** Do not copy any existing website, template, game, character or sprite. Draw every sprite yourself from the descriptions below.
3. **Never invent facts.** No made-up metrics, skill percentages, dates, awards, users or quotes. Use only the content in section 8. Where something is marked `TODO`, keep a typed placeholder and hide that element in production.
4. **The content must work without the game.** A recruiter who never presses a key must see every project by scrolling.
5. Work milestone by milestone (section 13). After each one, run the build, fix all errors, and report what changed.

---

## 1. Concept

It is night on the rooftops of Navi Mumbai. A small maintenance robot named **Bit** walks across the city, collecting **sparks** to power up each part of the portfolio. Each section is a district of the same night. The page ends at sunrise, when the build ships.

Tone: curious, calm, confident. Game flavour in headings and microcopy; plain English in all project descriptions.

---

## 2. Tech stack

| Concern | Choice |
|---|---|
| Framework | Next.js (latest stable, App Router), static output |
| Language | TypeScript, `strict: true` |
| Styling | Tailwind CSS with CSS custom properties for tokens |
| Game layer | One `<canvas>` with a hand-written loop. No game engine |
| UI animation | CSS transitions and `IntersectionObserver`. Add a library only if truly needed |
| Fonts | `next/font/google` |
| Sound | Web Audio API, generated beeps, **muted by default** |
| Hosting | Vercel |
| Data | One typed file, `content/site.ts`. No database, no CMS |

---

## 3. Visual system

### 3.1 Colours

```css
--night-900: #0F1226;  /* page background */
--night-700: #1B2045;  /* cards */
--night-500: #2F3670;  /* borders, far buildings */
--haze:      #6B5B95;  /* skyline mid layer */
--dawn:      #FF9E7A;  /* final section gradient */
--spark:     #FFD166;  /* sparks, primary buttons */
--signal:    #4ADE9A;  /* success, live-demo badge */
--beam:      #5CC8FF;  /* links, focus ring */
--alert:     #FF6B8B;  /* small accents only */
--text:      #F2F0FF;
--text-dim:  #B9B6D6;
```

Buttons with `--spark` backgrounds use `--night-900` text. Never put `--text-dim` on `--haze`. All text must meet WCAG AA.

### 3.2 Typography

| Use | Font | Desktop / mobile |
|---|---|---|
| Hero name | Silkscreen 700 | 72px / 40px |
| Section titles | Silkscreen 700 | 40px / 28px |
| Card titles | Silkscreen 400 | 22px / 20px |
| Body | IBM Plex Sans 400, 600 | 17px / 16px, line-height 1.65 |
| Labels, tags, stats | JetBrains Mono 500 | 13px, uppercase, letter-spacing 0.06em |

Pixel fonts are for headings and labels only, never paragraphs.

### 3.3 Pixel style

- Base grid: 4px. All sprite art uses one pixel scale (4× desktop, 3× mobile).
- `image-rendering: pixelated`; canvas `imageSmoothingEnabled = false`; draw at integer coordinates.
- Cards: 3px solid `--night-500` border, square corners with a 4px notched corner via `clip-path`, hard shadow `6px 6px 0 #07091a`. No blur, no glassmorphism.
- Buttons: move 3px down and lose shadow on `:active`.
- Content width 1120px max; section padding 120px desktop, 72px mobile.

---

## 4. Page structure

| # | Anchor | Nav label | Section title | Purpose |
|---|---|---|---|---|
| 0 | — | — | Boot screen | Short intro, skippable |
| 1 | `#top` | Start | Hero and playable rooftop | Name, role, two buttons |
| 2 | `#builds` | Builds | The Arcade | 8 featured projects |
| 3 | `#side` | Side Quests | Side Quests | 6 smaller projects |
| 4 | `#operator` | About | Operator File | About and education |
| 5 | `#kit` | Kit | Toolbelt | Skills, each tied to projects |
| 6 | `#process` | Process | How I Build | 4-step pipeline |
| 7 | `#contact` | Signal | Send a Signal | Links and contact |

---

## 5. Global components

**Boot screen** (max 1.2s): black screen, mono text typing `> booting night_build...`, then a fade. Any key or click skips it. Show once per session (`sessionStorage`, wrapped in try/catch). Skip it entirely under reduced motion. It must not block server-rendered content.

**Top bar** (fixed, 64px): "VP" pixel monogram (scrolls to top), section links with the active one underlined by a 3px `--spark` bar, spark counter `✦ 00/24`, sound toggle, and a "Resume" button (hidden until `resumeUrl` is set). Background turns solid `--night-900` after 40px of scroll.

**Mobile menu**: full-screen panel styled as a pause menu ("PAUSED"), large tap targets, focus trapped, closes on Escape and on link click.

**Progress rail** (desktop only): a thin line on the right with one lamp per section; lamps light as you pass and are clickable.

**Spark counter**: 24 sparks total, placed in the hero and beside section titles. Collect by walking into them (hero) or hovering/tapping them (elsewhere). Collecting all 24 triggers a short fireworks burst and the toast "Full power. Thanks for exploring." Nothing is ever locked behind sparks.

---

## 6. Hero: the playable rooftop

Height: `100svh`, minimum 600px.

**Text block** (real HTML above the canvas, left aligned):

- Eyebrow: `NAVI MUMBAI · AI/ML ENGINEERING`
- H1: `Vishwesh Penkar`
- Sub: `I build AI systems and full-stack products, and I measure whether they work.`
- Buttons: `See my builds ▸` (to `#builds`) and `GitHub ↗`
- Hint (mono): `← → or A D to walk · Space to jump`. On touch devices show on-screen ◀ ▶ ▲ buttons instead.

**Scene layers**, back to front, with parallax factors:

1. Sky gradient, twinkling stars, a pixel moon (0.05)
2. Far skyline silhouette with a few lit windows (0.15)
3. Hills and a suggestion of a creek bridge (0.3)
4. Near buildings with water tanks, antennas, clotheslines (0.6)
5. Playable rooftop platform (1.0)

**Bit, the robot** (16×20 sprite grid): boxy head with a single wide visor in `--beam`, short antenna with a blinking `--spark` tip, rounded body, two stubby legs. Animations: idle (2 frames), walk (4), jump (1), land (1). Define frames as string arrays mapped to palette colours, in code.

**Physics**: walk 220px/s; acceleration 1800px/s²; gravity 2200px/s²; jump velocity −720px/s; coyote time 100ms; jump buffer 120ms. Fixed timestep of 1/60s with an accumulator, `devicePixelRatio` capped at 2.

**Interactables**: six glowing doorways, one per later section. Walking into one shows a prompt `Enter ▸ The Arcade`; pressing E, Enter or tapping it smooth-scrolls there.

**Behaviour rules**:

- Capture Space and arrow keys **only while the game has focus** (click or Tab into it). Otherwise the page scrolls normally. Escape releases focus.
- Pause the loop when the hero is off screen or the tab is hidden.
- The canvas is `aria-hidden`; every doorway also exists as a normal link.
- Under `prefers-reduced-motion`, render one still frame.

---

## 7. Sections

### 7.1 The Arcade (featured builds)

Intro: `Eight machines, each one a real repository. Pick one to see how it works.`

Grid: 4 columns at 1200px and up, 2 at 700px, 1 below. Each card is an **arcade cabinet**: lit marquee with the project name, a 4:3 "screen", a control deck with tags, and a `▶ Open` button.

Screens: use `/public/projects/<slug>.png` if present; otherwise draw a unique animated pixel vignette:

| Project | Vignette |
|---|---|
| MCPilot | A switchboard routing one request to one of several sockets |
| HNSWForge | Layered dots with a path hopping down to the nearest neighbour |
| RepoPrism | A prism splitting a document into numbered citations |
| AppForge | An anvil turning a line of text into small blocks |
| CampusScope | A telescope scanning a row of campus buildings |
| Tiny Search Engine | A magnifier over stacked index cards |
| MeetingMind | A sound wave turning into a checklist |
| DineSense | A table with a countdown ring and a call bell |

Hover or focus: cabinet lifts 4px, marquee flickers once, screen animation speeds up.

**Project dialog** (native `<dialog>`): name, one-line pitch, "The problem", "How it works" (3 bullets), "Measured" (only when data exists), stack tags, links to Code and Live demo (only when set), previous/next arrows. Deep-linkable as `?build=<slug>`. Escape closes and returns focus to the card.

### 7.2 Side Quests

Compact rows styled as a mission list: icon, name, one line, tags, code link. No dialog.

### 7.3 Operator File (about)

Two columns. Left: a pixel ID card with avatar slot, `Vishwesh Penkar`, `Class: AI/ML engineer in training`, `Base: Navi Mumbai, India`, `Current level: 3rd year`. Right:

> I'm a third-year B.E. student in Computer Science (AI & ML) at Saraswati College of Engineering, Navi Mumbai. I like building things end to end: the model or algorithm, the API around it, and the interface people actually touch.
>
> My recent work includes fine-tuning a small model for tool routing, writing a vector search index from scratch in Java, and building a retrieval service that cites its sources.

Below: `Education: B.E. Computer Science (AI & ML), Saraswati College of Engineering. Expected 2028.`

### 7.4 Toolbelt (skills)

Inventory slots in four groups. **No percentage bars.** Hovering or focusing a tool highlights the projects that used it, listed under the grid.

- **AI/ML:** LLM APIs (Groq, OpenAI, NVIDIA NIM), multi-agent pipelines, QLoRA fine-tuning, retrieval (RAG), GGUF + llama.cpp
- **Languages:** Python, TypeScript, JavaScript, Java
- **Web:** React, Next.js, Flask, FastAPI
- **Data:** PostgreSQL, pgvector, Prisma, Supabase, SQLite

### 7.5 How I Build

A horizontal conveyor (vertical on mobile) with four stations that light up on scroll:

1. **Frame** the problem and decide what "working" means.
2. **Build** the smallest version that runs end to end.
3. **Measure** with tests, benchmarks or an evaluation set.
4. **Ship** with a README someone else can follow.

### 7.6 Send a Signal (contact and footer)

Sky turns from night to `--dawn`. Title, then: `Want to talk about a project, or just compare notes? Send a signal.`

Large buttons: Email (`TODO`), GitHub `https://github.com/vishweshpenkar06`, LinkedIn (`TODO`). Include copy-email with a "Copied" toast. No contact form and no backend.

`content/site.ts` has `openToInternships: boolean` (default `false`). When true, show a small `--signal` badge: `Open to internships`.

Footer: Bit sits on a rooftop watching the sunrise. `© 2026 Vishwesh Penkar · Back to start ▲`.

---

## 8. Content (the only source of truth)

### 8.1 Featured builds

Repo base: `https://github.com/vishweshpenkar06/`

**1. MCPilot** (`MCPILOT`)
- Pitch: A fine-tuned small language model that picks the right MCP tool, or declines when none fits.
- Problem: Small base models often fail to return a valid tool call.
- How: QLoRA fine-tune of Qwen2.5-1.5B on an RTX 3050 (4 GB); quantised to GGUF; served with llama.cpp and FastAPI.
- Measured: On a locked 500-case synthetic test set, the QLoRA adapter scored 1.000 tool accuracy and 0.970 exact-call, against 0.046 and 0.044 for the base model. The demo GGUF Q5_K_M scored 1.000 and 0.964.
- Tags: Python, QLoRA, llama.cpp, FastAPI

**2. HNSWForge** (`HNSWForge`)
- Pitch: Approximate nearest-neighbour search written from scratch in Java 25, with no dependencies.
- Problem: Understand and engineer the index behind vector search.
- How: HNSW graph with flat memory layouts; concurrent inserts; versioned persistence and memory-mapped loading.
- Measured: recall@10 of 0.99998 at 912 QPS on a 100k subset of SIFT1M. hnswlib is faster (4,944 QPS at recall 0.9985); say so in the dialog.
- Tags: Java, Algorithms, Benchmarking

**3. RepoPrism** (`RepoPrism`)
- Pitch: Ask a GitHub repository questions and get answers with verified citations.
- Problem: Answers about a codebase are hard to trust without sources.
- How: Ingests docs and issues; hybrid pgvector and full-text retrieval with rank fusion; REST API and MCP server.
- Measured: hit@6 of 92.9% hybrid against 87.5% vector-only (72 cases).
- Tags: Java, PostgreSQL, RAG, MCP

**4. AppForge** (`AppForge`)
- Pitch: Turns a plain-English product idea into a validated, runnable app.
- Problem: There is a wide gap between an idea and a working scaffold.
- How: Six-stage LLM pipeline; schema validation and cross-layer checks with auto-repair; exports a Next.js and Prisma project.
- Tags: TypeScript, Next.js, Prisma, Zod

**5. CampusScope** (`Campus-Scope`)
- Pitch: Helps engineering applicants shortlist colleges from real cutoff data.
- Problem: MHT-CET and JEE cutoffs are hard to compare and act on.
- How: Percentile matching into safe, target and reach; round-wise allotment estimates; option-form simulator.
- Measured: Built on 353k+ cutoff rows.
- Tags: TypeScript, Next.js, PostgreSQL, Prisma

**6. Tiny Search Engine** (`Tiny-Search-Engine`)
- Pitch: A full-stack search engine without Elasticsearch or a hosted search API.
- Problem: Learn how indexing and ranking work underneath.
- How: Python index with TF-IDF and BM25; optional semantic and hybrid modes; Next.js front end; Docker Compose.
- Demo: `https://project-x06ec.vercel.app` (check it works before linking)
- Tags: Python, Next.js, SQLite, Docker

**7. MeetingMind** (`Meeting-Mind`)
- Pitch: Turns recordings or transcripts into summaries, decisions and action items.
- Problem: Meeting outcomes get lost.
- How: Upload, paste or record; Whisper transcription; six meeting modes with provider fallback.
- Tags: TypeScript, Supabase, LLM APIs

**8. DineSense** (`DineSense`)
- Pitch: Local-first restaurant operations: table alerts, waiter ordering, kitchen tickets and billing.
- Problem: Seated tables can wait too long for someone to take the order.
- How: Runs on a mini PC over restaurant Wi-Fi; 180-second order deadline; waiter, chef, reception and owner screens.
- Privacy: Do not show the restaurant name, network addresses or credentials.
- Tags: TypeScript, PostgreSQL, Android, Docker

### 8.2 Side quests

| Name | Repo | Line | Note |
|---|---|---|---|
| Toy Scheduler | `Toy-Scheduler` | CPU scheduling lab comparing 17 algorithms | |
| ReviewIQ | `AI-Customer-Review-Analyzer-AG` | Finds why customers are unhappy and what to fix first | No live demo yet |
| AI Interviewer | `AI-Interviewer` | Mock interviews with rubric scoring and adaptive follow-ups | Demo `https://ai-interviewer-67mj.vercel.app`; `TODO` team credit and my role |
| AdaptIQ | `AdaptIQ` | Diagnoses which prerequisite concept a student is missing | Fork of `Adeshraigit/adaptive-learning-system-main`; show the credit; `TODO` my contribution |
| AI Smart Exam Manager | `AI-Smart-Exam-Manager` | Exam timetabling with constraint solving | |
| Finance Solutions | `Finance-Solution` | News sentiment and portfolio suggestions | Label "Not financial advice" |

### 8.3 Data shape

```ts
export type Project = {
  slug: string;
  name: string;
  tier: "featured" | "side";
  pitch: string;
  problem?: string;
  how?: string[];
  measured?: string;
  tags: string[];
  repoUrl: string;
  demoUrl?: string;
  credit?: string;
  image?: string;
};
```

Adding a project must require editing only `content/site.ts`.

---

## 9. Motion and sound

- Section titles: letters drop in with a 30ms stagger, once.
- Cards: fade and rise 16px on first view.
- Easing: `steps()` for sprite-like motion, `cubic-bezier(.2,.8,.2,1)` for UI. UI transitions 120–250ms.
- Sounds: spark (two rising square-wave notes), jump (short sweep), dialog open (soft blip). Off until the user turns them on.
- Under `prefers-reduced-motion`: no parallax, boot screen, typing or drops. Everything stays usable.

---

## 10. Responsive behaviour

Test at 360, 390, 768, 1024, 1440 and 1920px. No horizontal scrolling. On mobile the hero text sits above the rooftop, touch controls sit in the bottom safe area, dialogs become full screen, and tap targets are at least 44px.

---

## 11. Accessibility

Semantic landmarks, one H1, ordered headings, skip-to-content link, 3px `--beam` focus ring on everything interactive, full keyboard use, alt text on images, `aria-live="polite"` for toasts, and no information carried by colour alone.

---

## 12. Performance and SEO

- Lighthouse mobile: Performance 90+, Accessibility 95+, Best Practices 95+, SEO 95+.
- LCP under 2.5s (the H1, not the canvas), CLS under 0.05.
- Lazy-load the game code after first paint. First-load JavaScript under 150KB gzipped.
- Title: `Vishwesh Penkar · AI/ML and Full-Stack Projects`
- Add a meta description, Open Graph image (generated pixel skyline with name), favicon (Bit's head), `sitemap.xml`, `robots.txt` and JSON-LD `Person`.

---

## 13. Milestones

1. **Scaffold and content.** Tokens, fonts, `content/site.ts`, every section as plain semantic HTML. *Done when the portfolio is complete and readable with no game.*
2. **Visual system.** Cards, cabinets, top bar, pause menu, responsive layout. *Done when all six widths look right.*
3. **Project dialogs.** Deep links, keyboard support. *Done when `?build=mcpilot` opens directly.*
4. **Game layer.** Canvas, Bit, physics, parallax, doorways, touch controls. *Done when the page still scrolls normally with the game unfocused.*
5. **Delight.** Sparks, sounds, boot screen, sunrise. *Done when reduced motion disables motion.*
6. **Polish and ship.** Run Lighthouse, fix issues, write a README, deploy to Vercel.

Suggested layout:

```
app/            layout.tsx, page.tsx, globals.css
components/     sections/, ui/, game/
game/           loop.ts, physics.ts, sprites.ts, scene.ts, input.ts
content/        site.ts
public/         projects/, og.png
```

---

## 14. Final check before reporting done

- [ ] No hire, pricing or freelance wording anywhere
- [ ] Every number matches section 8 exactly
- [ ] No `TODO` visible on the live page
- [ ] All links open and work
- [ ] Forked and team work is credited
- [ ] Keyboard only, touch only and reduced motion all work
- [ ] `npm run build` passes with no type errors
- [ ] List anything you could not do or had to assume


## 15. Reference Link to Replicate
https://level-game-designer-template.vercel.app/
MY GITHUB LINK , Check the link to add best projects
https://github.com/vishweshpenkar06
