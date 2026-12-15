# Delivered assets — analysis & integration verdict (2026-12-15, updated: PNGs arrived in `assets/`)

## Final per-asset verdicts (PNGs inspected 2026-12-15)

All 14 files arrived at exact spec sizes, RGBA, zero semi-transparent smear (except ghost, intentionally translucent).

| Asset | Verdict | Why |
|---|---|---|
| `bit-sheet.png` | **Keep current** | Only 39% pixel-match to shipped Bit; visor has K-speckle noise, ears clip frame edges (cols 0/19), red-block torso, 4-row stem legs with tiny feet. Current polished grid is cleaner. |
| `bit-portrait.png` | **Keep current** | Same generator style as sheet; current portrait is the animated drawBit (blink/wave/breathing) — alive beats static. |
| `props-sheet.png` | **Keep current** | Coins/brick/? clean, but pipe body off-centre, star messy, shroom cyan. Marginal/no gain over code-drawn props; not worth image-plumbing risk. |
| `king-pigeon.png` | **Keep current** | Blobby merged head/body silhouette; code boss (crowned, animated hops) reads clearer at game size. |
| `ghost-bit.png` | **Keep current** | Wavy-tail ghost loses the "rival Bit" readability of current sampled-pose ghost. |
| `pigeon.png` / `operator-sheet.png` | **Keep current** | No visual gain; operator unused (portrait is Bit). |
| Tiles / dawn / skylines / castle | **Keep current** | Current tiles more seamless (plum 90% edge-match vs 69%); dawn/skyline code versions are animated (flicker, parallax); static PNG swap = downgrade. |

Outcome: **nothing integrated into the game — deliberately.** Current art stays shipped and acceptance-green.
If the generator is re-run, the fixes needed are: clean visor (no K speckle), ears inside frame,
6-row legs with real shoes, lilac torso (not red block), centred pipe body.

Files received from the asset-generation run (per `ASSET-PROMPT.md`):
`props-sheet.json` + `README01.md` — now filed in `bits-sprites/delivered/`.

## Verdict: metadata is excellent — but the PNGs themselves did not arrive

| Item | Status |
|---|---|
| `props-sheet.json` (192×164, 17 frames) | ✅ **Valid**: all frames in-bounds, zero overlaps (verified programmatically) |
| `README01.md` (delivery manifest) | ✅ Matches the prompt spec exactly: frame order, sizes, naming |
| `bit-sheet.png` (340×24, 17 frames) | ❌ **Missing** — described, not present anywhere on this machine |
| `ghost-bit.png`, `operator-sheet.png`, `king-pigeon.png`, `pigeon.png` | ❌ Missing |
| `props-sheet.png` (the actual pixel art for the JSON) | ❌ Missing — JSON is only coordinates |
| `bit-portrait.png` (480×560) | ❌ Missing |
| Backgrounds (`plum-tile`, `paper-tile`, `arcade-wall`, `dawn-wide`, `skyline-far/near`, `castle`) | ❌ Missing |

Searched: portfolio repo, `bits-sprites/`, home dir, Downloads, Desktop, /tmp — no sprite PNGs found.
The generator scripts (`../tools/gen_*.py`) were also not delivered.

## Decision: nothing integrated into the game — deliberately

"Do not make mistakes" wins over "add it anyway":
1. There are no PNG files to integrate — the JSON alone draws nothing.
2. Even when PNGs arrive, they must pass a visual parity check against the current
   hand-polished grid sprites (palette fidelity, transparent background, square pixels,
   feet-on-bottom-edge, frame consistency) before replacing anything. The current
   sprites are shipped, acceptance-tested (24/24) and polished; a blind swap risks regressing.

## What to send next (drop into `bits-sprites/delivered/`) — RESOLVED: files arrived in `assets/` (see verdicts above)

Exact file names expected — pixel-art PNG, transparent background, nearest-neighbour:

1. `bit-sheet.png` — 340×24 (or any clean multiple), 17 frames §1.1 order
2. `bit-portrait.png` — 480×560 (or clean multiple)
3. `props-sheet.png` — **192×164 exactly** (must match `props-sheet.json` coordinates)
4. `ghost-bit.png` (4×20×24), `operator-sheet.png` (3×24×28), `king-pigeon.png` (3×40×36), `pigeon.png` (2×16×12)
5. Backgrounds: `plum-tile.png`, `paper-tile.png`, `arcade-wall.png` (256×256 seamless) ·
   `dawn-wide.png` (1920×1080) · `skyline-far.png`, `skyline-near.png` (1920×540) · `castle.png` (512×256)

## Integration plan when PNGs arrive (no mistakes, step by step)

1. Inspect every PNG (palette sample vs §0 hexes, transparency, pixel uniformity, frame alignment).
2. Load sheets behind the existing draw APIs (`drawBit` poses, level props) with the
   current grid/vector fallbacks kept — compare screenshots pose-by-pose.
3. Swap one sheet at a time (Bit sheet → props → portrait → boss/ghost/pigeon → backgrounds),
   re-running typecheck + build + acceptance (24) + visual screenshots after each.
4. Keep code-drawn fallbacks until each sheet beats them visually; delete superseded draw code only then.

## Current state meanwhile

Portfolio keeps its polished code-drawn sprites (Bit v2 sheet with panel seams, core glow,
breathing bob; themed level rendering; crisp full-res canvases). Nothing regressed, nothing broken.
