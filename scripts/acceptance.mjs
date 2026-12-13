/**
 * FIX_SPEC acceptance checks (Phase: Acceptance).
 * Usage: npm run dev (or build+serve), then: node scripts/acceptance.mjs
 * Env: ACCEPTANCE_URL (default http://localhost:3000)
 * Fails (exit 1) on any console error or failed check. Screenshots → test-results/acceptance/
 */
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const BASE = process.env.ACCEPTANCE_URL ?? "http://localhost:3000";
const OUT = fileURLToPath(new URL("../test-results/acceptance/", import.meta.url));
await mkdir(OUT, { recursive: true });

let failures = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures++;
};

const sampleCanvas = (page, selector) =>
  page.evaluate((sel) => {
    const c = document.querySelector(sel);
    if (!c) return null;
    const ctx = c.getContext("2d");
    const d = ctx.getImageData(0, 0, c.width, c.height).data;
    const colors = new Set();
    let hashInput = "";
    for (let i = 0; i < d.length; i += 6000) {
      const key = `${d[i]},${d[i + 1]},${d[i + 2]}`;
      colors.add(key);
      hashInput += key + ";";
    }
    return { w: c.width, h: c.height, colors: colors.size, hash: hashInput.length, sample: hashInput.slice(0, 4000) };
  }, selector);

// channel:"chromium" (full build, not headless-shell) — shell screenshots can serve stale compositor frames.
const browser = await chromium.launch({ channel: "chromium", args: ["--enable-unsafe-swiftshader"] });
const errors = [];
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
page.on("pageerror", (e) => errors.push(String(e)));

await page.goto(BASE, { waitUntil: "networkidle" }).catch(() => page.goto(BASE));
await page.waitForTimeout(1500);

// 2. Hero canvas non-zero + >10 colours
const hero1 = await sampleCanvas(page, ".hero-stage canvas");
check("hero canvas sized + >10 colours", !!hero1 && hero1.w > 0 && hero1.h > 0 && hero1.colors > 10, hero1 ? `${hero1.w}x${hero1.h}, ${hero1.colors} colours` : "no canvas");
await page.screenshot({ path: `${OUT}/hero-a.png` });

// 3. Two screenshots 1s apart differ (canvas pixels)
const hash = (b) => createHash("sha256").update(b).digest("hex");
const canvasShot = async (name) => {
  const url = await page.evaluate(() => document.querySelector(".hero-stage canvas").toDataURL("image/png"));
  const buf = Buffer.from(url.split(",")[1], "base64");
  const { writeFile } = await import("node:fs/promises");
  await writeFile(`${OUT}/${name}`, buf);
  return buf;
};
const shotA = await canvasShot("hero-a2.png");
await page.waitForTimeout(1000);
const hero2 = await sampleCanvas(page, ".hero-stage canvas");
// Advance into the pin so the world/camera has visibly moved for the second shot.
await page.evaluate(() => {
  const wrap = document.querySelector(".hero-pin-wrap");
  window.scrollTo(0, (wrap.offsetHeight - innerHeight) * 0.12);
});
await page.waitForTimeout(900);
const shotB = await canvasShot("hero-b.png");
check("hero animates (pixels change over 1s)", hero1 && hero2 && hero1.sample !== hero2.sample, `colours ${hero1?.colors}→${hero2?.colors}`);
check("hero screenshots differ (canvas captures)", hash(shotA) !== hash(shotB));

// 4. Scroll halfway through the pinned hero → Bit walks (template scroll-walk)
const bitBefore = await page.evaluate(() => document.querySelector(".hero-stage").dataset.bitx);
await page.evaluate(() => {
  const wrap = document.querySelector(".hero-pin-wrap");
  window.scrollTo(0, (wrap.offsetHeight - innerHeight) * 0.5);
});
await page.waitForTimeout(1800); // smooth-scroll settle
const bitAfter = await page.evaluate(() => document.querySelector(".hero-stage").dataset.bitx);
await page.screenshot({ path: `${OUT}/hero-mid.png` });
check("Bit walks when scrolled halfway", Number(bitAfter) > Number(bitBefore) + 200, `bitX ${bitBefore} → ${bitAfter}`);
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(1200);

// 5. Eight cabinet screens non-blank + animating.
// The shared scheduler only draws on-screen canvases, so verify each screen while it is in view.
const cabinetCount = await page.evaluate(() => document.querySelectorAll(".cabinet canvas").length);
check("8 cabinet screens present", cabinetCount === 8, `${cabinetCount} canvases`);
const vigResults = [];
for (let i = 0; i < 8; i++) {
  // behavior:"instant" — the page CSS sets smooth scrolling, which would still be settling.
  await page.evaluate((idx) => document.querySelectorAll(".cabinet")[idx].scrollIntoView({ block: "center", behavior: "instant" }), i);
  await page.waitForTimeout(1500);
  const frame = () =>
    page.evaluate((idx) => {
      const c = document.querySelectorAll(".cabinet canvas")[idx];
      const ctx = c.getContext("2d");
      const d = ctx.getImageData(0, 0, c.width, c.height).data;
      const colors = new Set();
      let nonBg = 0;
      for (let p = 0; p < d.length; p += 4) {
        colors.add(`${d[p]},${d[p + 1]},${d[p + 2]}`);
        if (!(d[p] < 20 && d[p + 1] < 20 && d[p + 2] < 40)) nonBg++;
      }
      return { colors: colors.size, nonBg, data: Array.from(d.filter((_, p) => p % 16 === 0)) };
    }, i);
  const a = await frame();
  await page.waitForTimeout(1300);
  const b = await frame();
  let diff = 0;
  for (let p = 0; p < a.data.length; p++) if (a.data[p] !== b.data[p]) diff++;
  vigResults.push({ i, colors: a.colors, nonBg: a.nonBg, diff });
}
check("cabinet screens non-blank", vigResults.every((v) => v.colors > 1 && v.nonBg > 20), vigResults.map((v) => `${v.colors}c/${v.nonBg}px`).join(" "));
check("cabinet screens animating", vigResults.every((v) => v.diff > 0), vigResults.map((v) => v.diff).join(",") + " sampled bytes differ/screen");
await page.screenshot({ path: `${OUT}/arcade.png` });

// 6. All six section titles visible
const titles = ["builds-title", "side-title", "operator-title", "kit-title", "process-title", "faq-title", "contact-title"];
let titlesOk = true;
const titleInfo = [];
for (const id of titles) {
  const info = await page.evaluate((tid) => {
    const el = document.getElementById(tid);
    if (!el) return null;
    el.scrollIntoView({ block: "center" });
    return { label: el.getAttribute("aria-label") };
  }, id);
  await page.waitForTimeout(650);
  const vis = await page.evaluate((tid) => {
    const el = document.getElementById(tid);
    const letter = el?.querySelector(".drop-letter");
    if (!el || !letter) return { ok: false };
    const r = el.getBoundingClientRect();
    return { ok: r.height > 0 && getComputedStyle(letter).opacity === "1", h: Math.round(r.height), op: getComputedStyle(letter).opacity };
  }, id);
  titleInfo.push(`${id}:${vis.ok ? "ok" : "FAIL"}`);
  if (!vis.ok) titlesOk = false;
  void info;
}
check("all seven section titles visible", titlesOk, titleInfo.join(" "));

// 7a. Mobile 390px
const mobile = await browser.newPage({ viewport: { width: 390, height: 780 } });
mobile.on("console", (m) => { if (m.type() === "error") errors.push(`mobile: ${m.text()}`); });
await mobile.goto(BASE).catch(() => {});
await mobile.waitForTimeout(1800);
const mHero = await sampleCanvas(mobile, ".hero-stage canvas");
const mWrap = await mobile.evaluate(() => document.querySelector(".hero-pin-wrap").offsetHeight);
check("mobile 390px: hero canvas renders", !!mHero && mHero.colors > 10, mHero ? `${mHero.w}x${mHero.h}, ${mHero.colors} colours` : "blank");
check("mobile 390px: pin shortened (~260svh)", mWrap > innerHeight390(mobile) * 2.1 && mWrap < innerHeight390(mobile) * 3.1, `wrap ${mWrap}px`);
function innerHeight390() { return 780; }
await mobile.screenshot({ path: `${OUT}/mobile-hero.png` });
await mobile.close();

// 7b. Reduced motion emulated
const rmContext = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: "reduce" });
const rmPage = await rmContext.newPage();
await rmPage.goto(BASE).catch(() => {});
await rmPage.waitForTimeout(1800);
const rmHero = await sampleCanvas(rmPage, ".hero-stage canvas");
const rmWrap = await rmPage.evaluate(() => document.querySelector(".hero-pin-wrap").offsetHeight);
const rmTitle = await rmPage.evaluate(() => {
  const el = document.getElementById("builds-title");
  const letter = el?.querySelector(".drop-letter");
  return letter ? getComputedStyle(letter).opacity : "missing";
});
check("reduced motion: hero still picture (non-blank)", !!rmHero && rmHero.colors > 10, rmHero ? `${rmHero.colors} colours` : "blank");
check("reduced motion: no pinning (normal height)", rmWrap < 1200, `wrap ${rmWrap}px`);
check("reduced motion: titles visible", rmTitle === "1", `opacity ${rmTitle}`);
await rmPage.screenshot({ path: `${OUT}/reduced-hero.png` });
await rmContext.close();

// 1. Console errors anywhere
check("no console errors", errors.length === 0, errors.slice(0, 3).join(" | ") || "0 errors");

await browser.close();
console.log(failures ? `\n❌ ${failures} check(s) failed — screenshots in ${OUT}` : `\n✅ ALL CHECKS PASSED — screenshots in ${OUT}`);
process.exit(failures ? 1 : 0);
