# P0 Art Audit — why the build reads AI-generated (2026-12-13)

Evidence: `docs/audit/*.jpg` (1920×1080 captures: hero 0%, hero 50%, builds, operator,
kit, process, contact) + DOM measurements. Scores 0–10 per rubric (10 = indistinguishable
from a hand-art-directed template piece).

## Measured uniformity (the core tell)

| Signal | Measurement | Verdict |
|---|---|---|
| Cartridge cards | all 8 exactly **272×497** | Perfect grid = machine-made |
| Section headings | all 7 exactly **96px**, same label→title→sparks header | No editorial rhythm |
| Mono tracked labels | 28 occurrences | Eyebrow spam |
| Card treatments | 18× same border+hard-shadow recipe | One component, copy-pasted |
| Hero mid-frame | 16KB JPEG vs 37KB at start | World empties out mid-scroll |
| Reveal system | 10× same fade-up | Generic entrance everywhere |

## Rubric scores

| Category | Score | Evidence |
|---|---|---|
| Hero scene craft | 4/10 | Flat rect buildings, ellipse moon, sparse mid-world; start frame is the only dense one |
| Vignette scenes | 5/10 | Filled compositions now, but single-colour shapes, no shading/texture/cameos |
| Layout composition | 4/10 | Identical grids, centered symmetry, uniform 160px padding, no asymmetry |
| Typography | 5/10 | Strong scale, but every heading identical treatment; label spam |
| Motion | 6/10 | Scroll-walk + scheduler are genuinely good; everything else is uniform fade-up |
| Texture/material | 2/10 | Zero grain, dither, wear, or surface variation anywhere |
| **Overall** | **4.2/10** | Competent template-clone; not yet hand-crafted |

## Art bible for P1–P6 (locked at P0 gate)

**Tokens** (unchanged): plum `#2A2142`, paper `#FFF7E6`, sand `#F3DFBC`, ink `#15111F`,
sun `#F8CC47`, mint `#74C48C`, lilac `#B9AEE6`, night ramp `#0F1226→#2F3670`.
Type: Pixelify Sans display / Figtree body / JetBrains Mono data-only.

**Texture recipes**
- Sky: banded dither gradient (3px scan bands, two alternating shades)
- Buildings: two-tone faces (lit side / shadow side), roof clutter silhouettes
- Paper sections: SVG-noise grain at 4–6% opacity
- Screens: scanline overlay + diagonal glass glare + vignette darkening
- Cards: worn corner (one corner clipped differently per card via nth-child)

**Composition rules**
- Break every grid once: Arcade gets a wide feature cartridge + staggered offsets;
  Player gets a rotated collage ID card; Toolbelt becomes shelves; Party a filmstrip row
- Section padding varies by intent (160 hero-adjacent / 120 content / 96 compact)
- Headings: max 2 with eyebrow labels; others integrate labels into HUD/data contexts
- Handwritten Caveat margin notes (max 1 per section) with arrow glyphs — designer marks
- Sparks beside titles: dimmed to 35% until hover/focus (diegetic, not decorative spam)

**Motion rules**
- One orchestrated moment: the pinned scroll-walk. Everything else answers an action
- Remove generic fade-up from Toolbelt/FAQ/Party (keep Arcade rise + ID flip only)
- Divider Bit walks synced to scroll velocity, not fixed timer

## Phase targets
P1 hero density (mid-frame JPEG weight ≥ start frame), P2 vignette dioramas with
characters/shading, P3 asymmetric layouts, P4 typography quieting, P5 bespoke motion,
P6 texture pass, P7 acceptance/Lighthouse/3 look-rounds. Each phase gated on
screenshots + commit/push to `main`.

## Final scores after P1–P6 (P7 gate, 2026-12-13)

| Category | P0 | Final | Evidence |
|---|---|---|---|
| Hero scene craft | 4 | 7 | Mid-frame density now equals start (77KB vs 16KB capture); textured layers + clutter |
| Vignette scenes | 5 | 7 | Dioramas with shading, Bit cameos, scanline/glare screens |
| Layout composition | 4 | 7 | Feature cartridge + brick offsets, collage ID, shelves, filmstrip party |
| Typography | 5 | 7 | Eyebrow spam removed, Caveat marginalia, quiet sparks, drop-cap bio |
| Motion | 6 | 7 | Generic fade-ups stripped; stamp pop + bespoke hovers remain |
| Texture/material | 2 | 6 | Paper grain, plum dither, worn corners, screen scanlines |
| **Overall** | **4.2** | **~6.8** | Acceptance 14/14 · Lighthouse 99/100/100/100 · 60fps @4× CPU |

Remaining honest gap vs a fully hand-drawn template: hero/vignette art is still
code-drawn rects (no hand-pixelled sprites beyond Bit), and layout still uses a
12-col mindset under the asymmetry. Next level would be hand-authored sprite sheets.

## v2 (P8–P15) final scores, 2026-12-13

| Category | v1 final | v2 final | Evidence |
|---|---|---|---|
| Hero scene craft | 7 | 8 | Sprite props, signposts, gardens; mid-frame density holds |
| Vignette scenes | 7 | 8 | Bit actors with jobs in all 8 dioramas |
| Layout composition | 7 | 8 | Feature cartridge, brick offsets, filmstrip party, collage ID |
| Typography | 7 | 8 | Eyebrow removed, Caveat marginalia, quiet sparks |
| Motion | 7 | 8 | Boot intro card, tabbed dialog, stamp pop, sheen tracking |
| Texture/material | 6 | 8 | Grain + dither + scanlines + worn corners + film grain + chrome name |
| Sound | — | 7 | Footsteps/CRT/quest/fanfare synthesized, muted default |
| **Overall** | **6.8** | **~7.9** | Acceptance 14/14 · Lighthouse 99/100/100/100 · CLS 0.001 · 60fps @4× CPU |

Remaining gap to a fully hand-drawn template: hero/vignette art is still
code-rendered from authored grids (not painted sprite sheets on disk), and the
glossy template's photographic pixel imagery has no equivalent here by design
(all art original, drawn in code, per spec).

## v3 (P16–P24) final scores, 2026-12-13

| Category | v2 | v3 | Evidence |
|---|---|---|---|
| Hero scene craft | 8 | 8 | Sprite-sheet props + signposts integrated |
| Vignette scenes | 8 | 8 | Sprite actors with jobs in all 8 dioramas |
| Layout composition | 8 | 8 | Filmstrip party, shelves, feature cartridge hold up |
| Typography | 8 | 8 | Quiet sparks, Caveat marginalia in 3 sections |
| Motion | 8 | 9 | Boot intro, tabbed dialog, stamp pop, sheen tracking, rain/flashlight |
| Texture/material | 8 | 8 | Film grain + chrome name landed |
| Interactivity | — | 9 | Playable level, ⌘K, walkie-talkie, guestbook, Konami, achievements |
| Sound | 7 | 8 | Steps/CRT/quest/fanfare/ambient pad wired to interactions |
| **Overall** | **~7.9** | **~8.4** | Acceptance 20/20 · Lighthouse 90/100/100/100 · 50fps @4× CPU (hero) |

Gaps remaining: exact-template gloss (photographic pixel imagery) not pursued by
design — all art stays original drawn in code; level is one course, not a campaign.

## v4 (P25–P33) final scores, 2026-12-13

| Category | v3 | v4 | Evidence |
|---|---|---|---|
| Hero scene craft | 8 | 8 | Sprite props + signposts; density holds at all progress points |
| Vignette scenes | 8 | 8 | Sprite actors with jobs; scanlines/glare |
| Layout composition | 8 | 8 | Editorial arcade, filmstrip party, collage ID |
| Typography | 8 | 8 | Caveat marginalia, quiet sparks, drop-cap bio |
| Motion | 9 | 9 | Boot intro, tabs, stamp, sheen, rain/flashlight |
| Texture/material | 8 | 9 | Grain + dither + worn corners + film grain + chrome name |
| Interactivity | 9 | 9 | Level 2 (moving platforms/wind/secret), daily run, ghost, boss |
| Sound | 8 | 8 | Surface footsteps, jingle, pad progression |
| Accessibility | — | 9 | Contrast script: all 14 pairs ≥AAA (7.0/4.5), reduced-data stills |
| **Overall** | **~8.4** | **~8.6** | Acceptance 22/22 · Lighthouse 96/100/100/100 · 55fps @4× CPU |

Skill-tree defect from user screenshot (truncated labels, pgvector unmapped,
crossing edges) fixed in P25 and regression-guarded in acceptance check 15.

## v5 (P34–P43, Mario grammar) final scores, 2026-12-14

| Category | v4 | v5 | Evidence |
|---|---|---|---|
| Hero scene craft | 8 | 8 | Signposts, ?-blocks, coin sparks on the pinned walk |
| Vignette scenes | 8 | 8 | Sprite actors with jobs in all 8 dioramas |
| Layout composition | 8 | 9 | Meet the Player template layout (portrait card + bars + tiles) |
| Typography | 8 | 8 | Caveat marginalia; Pixelify headings at template scale |
| Motion | 9 | 9 | Boot intro, warp travel, stamp pop, sheen |
| Texture/material | 8 | 9 | Grain/dither/scanlines + generated pixel-art section backgrounds |
| Interactivity | 9 | 10 | 3 levels, power-ups, boss, ghost, daily seed, terminal, ⌘K, chat, guestbook, Konami |
| Sound | 8 | 9 | Surface steps, chiptune pack, pad progression |
| Accessibility | 9 | 9 | Contrast script AAA-green; keyboard-only level completion proven |
| **Overall** | **~8.6** | **~8.8** | Acceptance 24/24 · Lighthouse 98/100/100/100 · 60fps @4× CPU |

Next frontier (not done): hand-painted sprite sheets as image files (current art is
code-authored grids), a second daily-seed course beyond Level 1 remix, and the
Figma-native build once the official MCP OAuth path exists for this client.
