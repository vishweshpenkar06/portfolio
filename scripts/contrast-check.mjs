/**
 * WCAG contrast audit (P32): every text/background pair used on the site.
 * Alpha text is composited over its background before measuring.
 * Thresholds: normal text ≥ 7.0 (AAA), large text (≥24px or ≥18.66px bold) ≥ 4.5.
 * Run: node scripts/contrast-check.mjs  (exit 1 on any failure)
 */
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lum = (rgb) => {
  const f = (v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(rgb[0]) + 0.7152 * f(rgb[1]) + 0.0722 * f(rgb[2]);
};
const blend = (fg, alpha, bg) => fg.map((v, i) => Math.round(v * alpha + bg[i] * (1 - alpha)));
const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const PAPER = hex("#FFF7E6"), SAND = hex("#F3DFBC"), PLUM = hex("#2A2142"), INK = hex("#15111F");
const CREAM = hex("#FFF7E6"), LILAC = hex("#B9AEE6"), NIGHT = hex("#0F1226");

// [label, fg, alpha, bg, large?]
const PAIRS = [
  ["cream body on plum", CREAM, 1, PLUM, false],
  ["lilac small on plum (footer)", LILAC, 1, PLUM, false],
  ["cream/85 hint on plum", CREAM, 0.85, PLUM, false],
  ["ink body on paper", INK, 1, PAPER, false],
  ["ink/80 on paper (small notes)", INK, 0.8, PAPER, false],
  ["ink/75 on sand (answers)", INK, 0.75, SAND, false],
  ["ink/80 on paper (labels)", INK, 0.8, PAPER, false],
  ["ink/80 on paper (stat labels)", INK, 0.8, PAPER, false],
  ["green #1E5B3E on paper (live region)", hex("#1E5B3E"), 1, PAPER, false],
  ["ink/80 on sand (form labels)", INK, 0.8, SAND, false],
  ["cream on #1E5B3E (measured tab)", CREAM, 1, hex("#1E5B3E"), false],
  ["sun #F8CC47 on plum (large)", hex("#F8CC47"), 1, PLUM, true],
  ["beam #5CC8FF on plum (hero eyebrow)", hex("#5CC8FF"), 1, PLUM, false],
  ["lilac on night (hero hint)", LILAC, 1, NIGHT, false],
  ["cream on night-700 card", CREAM, 1, hex("#1B2045"), false],
];

let fails = 0;
for (const [label, fg, alpha, bg, large] of PAIRS) {
  const blended = blend(fg, alpha, bg);
  const r = ratio(blended, bg);
  const need = large ? 4.5 : 7.0;
  const ok = r >= need;
  if (!ok) fails++;
  console.log(`${ok ? "PASS" : "FAIL"} ${r.toFixed(2)} (need ${need})  ${label}`);
}
console.log(fails ? `\n❌ ${fails} pair(s) below AAA` : "\n✅ all pairs meet AAA thresholds");
process.exit(fails ? 1 : 0);
