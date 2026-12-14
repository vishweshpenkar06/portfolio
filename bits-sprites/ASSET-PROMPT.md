# Bit's Sprites — Complete Asset Prompt Pack

> **For Vishwesh:** everything below is the full list of sprite/art assets this portfolio can
> use to look its absolute best. Give me (or generate) the files marked **Priority 1** first —
> those are what visitors see within the first 10 seconds. Priority 2/3 items are polish that
> makes the site outshine everything else.
>
> **How to deliver:** drop finished PNGs into the `bits-sprites/delivered/` folder (create it
> when you add files), keeping the exact file names in the tables. Transparent background,
> nearest-neighbour pixel art, **no blur, no JPEG, no drop shadows baked in** (the game draws
> its own shadows). If an image AI tool generates a bigger image, export it downscaled with
> "nearest neighbour" so pixels stay perfectly square.

---

## 0. THE ONE STYLE EVERYTHING MUST MATCH

Bit is a small white robot with a glowing blue visor, red scarf, red ear discs, an antenna
with a yellow spark ball, lavender-grey body panels, and black outlines. Every sprite you
supply must use this exact palette so Bit looks like one character everywhere:

| Key | Colour | Hex | Used for |
|---|---|---|---|
| K | Outline black | `#07091A` | outlines, joints, grille |
| B | Body white-lilac | `#B9B6D6` | head/body shell |
| b | Mid shade | `#8E8BB8` | panel shade, arms |
| d | Deep shade | `#6B5B95` | seams, knees, crate |
| W | Highlight | `#F2F0FF` | visor shine, antenna ball |
| V | Visor cyan | `#5CC8FF` | glowing visor/eyes |
| Y | Spark gold | `#FFD166` | antenna ball, chest core |
| R | Scarf red | `#E14B3B` | scarf, ear discs |

**Master copy-paste prompt (use at the start of every generation):**

```
16-bit pixel art sprite, chunky visible pixels, perfectly square pixels, no anti-aliasing,
no blur, clean dark outline, transparent background, limited colour palette only:
deep navy outline #07091A, lilac white #B9B6D6, mid shade #8E8BB8, deep shade #6B5B95,
highlight #F2F0FF, glowing cyan visor #5CC8FF, spark gold #FFD166, scarf red #E14B3B.
Character: a cute small robot, rounded square white head with a wide glowing cyan visor
showing two happy pixel eyes, thin antenna with a glowing yellow ball on top, red ear discs
on both sides of the head, small red scarf around the neck with a fluttering tail,
lilac-white panelled body with a glowing yellow chest core light, short arms, stubby legs,
dark feet. Front-facing, symmetrical, standing pose, feet at the bottom edge.
```

---

## PRIORITY 1 — THE HERO (what visitors see first)

### 1.1 Bit sprite sheet (replaces the hand-coded robot)

One transparent PNG sheet, **frames side by side, left → right, top → bottom**, each frame
exactly **20 × 24 pixels** at 1× (export 4× = 80×96 per frame for crispness and I will
downscale — or deliver 1× and I will upscale with nearest neighbour; either works).

| # | Frame name | Pose description |
|---|---|---|
| 1 | `idle0` | Standing, arms down, visor eyes open, antenna spark on |
| 2 | `idle1` | Blinking — visor eyes closed (happy arcs), everything else identical to idle0 |
| 3 | `walk0` | Left leg forward, right leg back, arms swinging opposite |
| 4 | `walk1` | Legs passing (both feet near centre, one slightly raised) |
| 5 | `walk2` | Right leg forward, left leg back (mirror of walk0) |
| 6 | `walk3` | Legs passing again (mirror of walk1) |
| 7 | `run0` | Big stride forward, body leaning slightly right |
| 8 | `run1` |both legs tucked under (airborne run) |
| 9 | `run2` | Big stride back, lean left |
| 10 | `run3` | Legs extended front/back, arms pumping |
| 11 | `jump` | Rising — legs tucked/bent, both arms raised |
| 12 | `fall` | Falling — legs straight down/splayed, arms out |
| 13 | `land` | Squash landing — body compressed, same as idle but shorter (I can squash in code; a dedicated frame is nicer) |
| 14 | `wave` | Right arm raised high waving, spark at hand, happy closed eyes |
| 15 | `sit0` | Sitting on a ledge, legs hanging down, relaxed |
| 16 | `sit1` | Sitting, legs swinging slightly (feet lower than sit0) |
| 17 | `carry` | Holding a brown crate in front with both arms |

Sheet size at 1×: 17 frames in one row = **340 × 24 px** (or a 5×4 grid = 100×96). File name: `bit-sheet.png`
Copy-paste prompt addition: `sprite sheet of the same robot in 17 animation poses in a single row: idle, blink, walk cycle x4, run cycle x4, jump, fall, land, wave, sitting x2, carrying a crate. Identical character in every frame, consistent proportions.`

### 1.2 Bit portrait (the "Meet the Player" card)

One transparent PNG, **480 × 560 px at 1× sheet scale** (deliver 2× if generated bigger),
front-facing, big head, waving pose. Same palette prompt as §0 plus:
`close-up portrait, head and torso large in frame, waving at viewer, cheerful...`
File name: `bit-portrait.png`

### 1.3 Operator character (optional human avatar)

Only needed if you want the human "Operator" back in the portrait card instead of Bit.
24 × 28 px per frame, frames: idle / blink / wave. File name: `operator-sheet.png`
Prompt: `pixel art human operator character, orange cap, teal work shirt, brown overalls,
front facing, 24x28 grid...` (full palette in appendix).

---

## PRIORITY 2 — GAME WORLD DRESSING

### 2.1 King Pigeon (Level boss)

Currently drawn with code shapes — a real sprite will look 10× better.
~40 × 36 px per frame, 3 frames: idle (crowned, chest puffs), hop (boss jumps), dazed (stars around head after a bonk).
Prompt: `16-bit pixel art king pigeon boss, grey-blue body, iridescent green neck feathers,
tiny gold crown, angry proud expression, standing pose, transparent background...`
File name: `king-pigeon.png`

### 2.2 Ghost racer (Daily Run rival)

~20 × 24 px, same walk cycle as Bit but translucent cyan ghost version (trailing tail instead of legs).
File name: `ghost-bit.png` — or just generate frames 3–6 of the §1.1 walk cycle in ghost colours `#5CC8FF` at 60% opacity style.

### 2.3 Hero props sheet (single sheet, individual props)

| Prop | Size | Used where |
|---|---|---|
| Gold coin (spin frames ×4) | 12×12 each | Hero route coins, levels |
| ?-block (bump frames ×2) + used block | 16×16 each | Hero + Level 3 |
| Brick block | 16×16 | Level 3 smashable bricks |
| Warp pipe (full + rim) | 32×64 | Billboard posts, hero dressing |
| Spark star (4-point sparkle ×2) | 12×12 | Route sparks, pickups |
| Spark Shroom (power-up) | 16×16 | Level power-up pickup |
| Star power-up | 16×16 | Level power-up pickup |
| Heart / checkpoint flag | 16×16 | Level checkpoints |
| Flagpole + pennant flag | 16×96 | Level finish |
| Crate (wooden) | 16×16 | Bit carry pose, rooftops |

Prompt template: `16-bit pixel art game prop sheet, individual items spaced apart on transparent background, chunky pixels, dark outlines, vibrant colours: [list items]...`
File name: `props-sheet.png`

### 2.4 Pigeon (ambient rooftop bird)

~16 × 12 px × 2 frames (standing / head-bob). File name: `pigeon.png`
Prompt: `tiny pixel art pigeon, grey body, teal neck, side view, two frames standing and pecking...`

---

## PRIORITY 3 — BACKGROUNDS & TEXTURES (replace current generated art)

These replace the code-generated background PNGs in `public/art/`. Deliver as seamless tiles
(tile edges must wrap perfectly) unless marked wide.

| Asset | Size | File name | Notes |
|---|---|---|---|
| Plum section texture | 256×256 seamless | `plum-tile.png` | deep plum #2A2142, subtle pixel dither/stars |
| Paper section texture | 256×256 seamless | `paper-tile.png` | warm cream #FFF7E6, faint fibre grain |
| Arcade wall texture | 256×256 seamless | `arcade-wall.png` | dark navy brick + faint neon glow dots |
| Dawn wide backdrop | 1920×1080 | `dawn-wide.png` | sunrise gradient, city silhouette, castle on hill — full scene, no characters |
| Night skyline far layer | 1920×540 transparent | `skyline-far.png` | distant buildings silhouette, transparent sky |
| Night skyline near layer | 1920×540 transparent | `skyline-near.png` | nearer rooftops, near-black #141836 |
| Castle silhouette | 512×256 transparent | `castle.png` | single castle on a hill rock, dark navy |

Prompt template: `seamless tileable 16-bit pixel art texture, [description], flat colours,
visible chunky pixels, edges wrap perfectly, no text, no characters...`

---

## PRIORITY 4 — PROJECT SCREENSHOTS (dialog images)

Real screenshots already exist for all 8 projects in `public/projects/`. Only re-supply if
you want crisper ones: **1600 × 1200 px (4:3)**, actual app UI screenshot (not mockup art),
file names must stay: `mcpilot.png`, `hnswforge.png`, `repoprism.png`, `campusscope.png`,
`dinesense.png`, `appforge.png`, `tinysearch.png`, `meetingmind.png`.

---

## APPENDIX A — How frames map in code (for whoever generates)

- The game draws sprites from string grids today (`game/sprites.ts`). Delivered PNG sheets
  will be wired in as `Image` objects with the same frame order as §1.1 — so **frame order
  must match the table**, and every frame the same canvas size with feet on the bottom edge.
- `drawBit` flips frames horizontally for left movement — poses must read fine mirrored.
- The antenna glow is drawn in code (pulsing) — keep the antenna ball in the art, no glow baked in.

## APPENDIX B — Operator palette (only if §1.3 is supplied)

Cap orange `#F29B38`, shade `#D97E26`, skin `#F2C29B`, skin shade `#D9A066`, hair
`#6B402F`, shirt teal `#2F7A5B`, overalls brown `#8A5A3B`, outline `#15111F`,
paper `#FFF7E6`, gold `#FFD166`.

## APPENDIX C — Delivery checklist

- [ ] `bit-sheet.png` (§1.1) — **do this first**
- [ ] `bit-portrait.png` (§1.2)
- [ ] `props-sheet.png` (§2.3)
- [ ] `king-pigeon.png` (§2.1)
- [ ] `ghost-bit.png` (§2.2)
- [ ] `pigeon.png` (§2.4)
- [ ] Backgrounds (§3) — any subset is fine
- [ ] Screenshots (§4) — only if re-capturing
- [ ] `operator-sheet.png` (§1.3) — optional

Drop files in `bits-sprites/delivered/` and tell me "sprites are ready" — I will wire each
sheet into the game, re-run acceptance, and polish the animations around the new art.
