# Fix pass — Phase 0 diagnosis (2026-12-13)

## Immediate cause of problems 1–5: corrupted source file

`components/ui/BootScreen.tsx` in the working tree contained **156 NUL bytes**
(git HEAD version: 0). Next dev failed to compile it:

```
⨯ ./components/ui/BootScreen.tsx:50:1
Error: Unexpected character '\0'
→ HTTP 500 on every page load
```

With the JS bundle broken, every client-driven surface died at once, which maps
1:1 onto the reported symptoms:

| # | Symptom | Mechanism |
|---|---|---|
| 1 | Hero empty (no sky/robot/sparks) | Game canvas is client-drawn; bundle never loads → reserved placeholder only |
| 2 | 8 empty dark cabinet screens | Vignette canvases draw in `useEffect`; never run → blank boxes |
| 3 | Titles invisible, only sparks show | Title letters are `opacity: 0` in CSS until client JS adds `.dropped`; spark buttons are plain buttons that SSR fine |
| 4 | Rail stuck on first lamp | Active-section tracking is client `IntersectionObserver`; dead JS → initial state forever |
| 5 | Nothing moves | All loops (hero, vignettes, reveal) are client-side |

Fix for this item: restored the file from git (`git checkout`), verified 0 NULs,
HTTP 200, zero console errors. No other file in the tree contains NUL bytes.

## Latent fragilities found underneath (fixed in Phase 1)

1. **Titles hide by default.** `.drop-title .drop-letter { opacity: 0 }` —
   visible only after JS adds `.dropped`. Any JS failure re-creates symptom 3.
   Rule now: visible by default, animation only enhances.
2. **Rail rootMargin** was `-40% 0px -55% 0px`; spec requires `-45% 0px -45% 0px`.
   Works in tests, but the tall hero can hold lamp 1 too long during early scroll.
3. **Hero canvas itself is sound** (checked, not assumed): parent has explicit
   height (340/420px), JS palette (no `var(--…)` in canvas), `ResizeObserver` +
   DPR≤2 sizing, IO pause/resume verified, not behind an opaque layer
   (44 sampled colours, Bit + spark collection proven earlier).
4. **Problem 6 confirmed by eye:** Silkscreen's `W` glyph reads poorly at hero size.
5. **Problem 7 confirmed in code:** side-quest `tags` exist in `content/site.ts`
   but `SideQuests.tsx` never renders them; footer has no scene (was gradient only).

## Post-restore diagnostic evidence (Playwright, localhost:3000)

- Console errors: **0**
- Hero canvas: 1280×420 backing store, 44 distinct sampled colours
- Cabinet vignettes: all 8 canvases 160×120 with non-background pixels
- Titles: all 6 reach `opacity: 1` (via JS `.dropped`)
- Rail: `aria-current` moves lamp 1 → lamp 2 after scrolling to `#builds`
