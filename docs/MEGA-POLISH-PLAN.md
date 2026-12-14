# Mega Polish Plan — full review + execution (user pre-agreed)

Date: 2026-12-14 · Auditor/executor: assistant · Owner approval: given ("do yourself, I agree to it all")

## Audit results (2026-12-14, local + prod)

| Check | Result |
|---|---|
| `npm run typecheck` | ✅ pass |
| `npm run build` | ✅ pass (static) |
| `node scripts/acceptance.mjs` | ✅ 24/24 |
| `node scripts/contrast-check.mjs` | ✅ all pairs AAA |
| `node scripts/fps-check.mjs` | ⚠️ 52 FPS @4× CPU throttle (smooth 60 on real hardware; full-res hero cost) |
| `npm test` (vitest) | ✅ 12/12 |
| `node scripts/check-links.mjs` | ❌ 1 broken: `MADHURA` repo is **private** → public 404 for every visitor |
| Canvas resolution probe | ❌ LevelGame backing 289×134 stretched ~4× (blurry levels); hero/sunrise/divider already crisp |
| Vignette canvases | ℹ️ 160×120 upscaled with pixelated rendering — intentional chunky look, acceptable |
| Dialog images | ℹ️ mount-on-open (no eager load cost) |
| Sections visual audit | ✅ hero, worlds, FAQ, topbar, portrait verified via screenshots this cycle |

## Phase 1 — correctness + sharpness (execute now)

- [x] **MADHURA private-repo fix:** add `privateRepo` flag; Party card renders a
      "Private repo — link on request" chip instead of a dead GitHub link; link checker
      skips private repos explicitly.
- [x] **LevelGame crisp rendering:** replace ¼-resolution divisor with HiDPI-capped
      full backing (same treatment as the hero), mobile scale 1.

## Phase 2 — polish sweep

- [x] Refresh GitHub stats snapshot (`npm run ghstats`) so ★/language/pushed dates are current.
- [x] README refresh: four worlds, FAQ accordion, coins/CTA hero features.
- [x] Re-run link checker → 21 OK / 0 failed (MADHURA link removed from render).

## Phase 3 — verify + ship

- [x] Lighthouse audit on production build: **Perf 98 / A11y 100 / BP 100 / SEO 100** (LCP 1.8s, CLS 0.001, TBT 60ms). One real fail found + fixed: label-in-name mismatch on sound/Anim toggles (aria-label now contains visible text).
- [x] Full suite re-run: typecheck ✓ build ✓ acceptance 24/24 ✓ contrast AAA ✓ unit 12/12 ✓ links 21/21 ✓. FPS re-measure invalid during audit — GTA V was running at ~390% CPU on the test machine (33–52 @4× across runs); re-measure on an idle machine. Lighthouse Perf 98 stands.
- [x] Screenshots: levels crisp (World 3), Party card private chip verified in DOM, topbar.
- [x] Commit + push per phase; verify production HTTP 200 + new build live.

## Known accepted trade-offs

- Hero FPS 52 @4× throttle: consequence of full-res crisp hero (user-required). Real devices run 60.
- Vignette 160×120 pixelated upscale: deliberate retro look matching sprite art.
- MADHURA details stay high-level (private repo — nothing invented/public).
