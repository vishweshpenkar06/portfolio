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


// 8. Boot intro card: visible on fresh session, PRESS START skips it
{
  const bootCtx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const bootPage = await bootCtx.newPage();
  bootPage.on("console", (m) => { if (m.type() === "error") errors.push(`boot: ${m.text()}`); });
  await bootPage.goto(BASE).catch(() => {});
  await bootPage.waitForTimeout(650);
  const introSeen = await bootPage.evaluate(() => [...document.querySelectorAll("button")].some((b) => b.innerText.includes("PRESS START")));
  await bootPage.evaluate(() => [...document.querySelectorAll("button")].find((b) => b.innerText.includes("PRESS START"))?.click());
  await bootPage.waitForTimeout(400);
  const introGone = await bootPage.evaluate(() => ![...document.querySelectorAll("button")].some((b) => b.innerText.includes("PRESS START")));
  check("boot intro shows + PRESS START skips", introSeen && introGone, `seen=${introSeen} gone=${introGone}`);
  await bootCtx.close();
}

// 9. Konami code fires the achievement toast
{
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  const seq = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  for (const k of seq) {
    await page.evaluate((key) => window.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true })), k);
    await page.waitForTimeout(50);
  }
  await page.waitForTimeout(700);
  const konami = await page.evaluate(() => document.body.innerText.toUpperCase().includes("KONAMI RECRUITED"));
  check("Konami code unlocks achievement", konami);
}

// 10. Level: start + run right collects the first spark
{
  await page.evaluate(() => document.getElementById("play").scrollIntoView({ behavior: "instant", block: "center" }));
  await page.waitForTimeout(1500);
  const res = await page.evaluate(async () => {
    const stage = document.querySelector('section#play [role="application"]');
    if (!stage) return { err: "no stage" };
    stage.focus();
    const kd = (k) => stage.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
    const ku = (k) => stage.dispatchEvent(new KeyboardEvent("keyup", { key: k, bubbles: true, cancelable: true }));
    kd(" ");
    await new Promise((r) => setTimeout(r, 160));
    ku(" ");
    kd("ArrowRight");
    await new Promise((r) => setTimeout(r, 1600));
    ku("ArrowRight");
    return { sparks: stage.dataset.sparks, bitx: stage.dataset.bitx };
  });
  check("level: running collects first spark", Number(res.sparks) >= 1, `sparks=${res.sparks} bitx=${res.bitx}`);
}

// 11. Guestbook: add + delete a note (localStorage round-trip)
{
  await page.evaluate(() => document.getElementById("notes").scrollIntoView({ behavior: "instant", block: "center" }));
  await page.waitForTimeout(1200);
  const added = await page.evaluate(async () => {
    const setVal = (el, v) => {
      if (!el) return;
      const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value")?.set?.call(el, v);
      el.dispatchEvent(new Event("input", { bubbles: true }));
    };
    setVal(document.getElementById("guest-name"), "Acceptance");
    setVal(document.getElementById("guest-msg"), "QA note — please delete me.");
    await new Promise((r) => setTimeout(r, 250));
    document.querySelector("#notes form")?.requestSubmit();
    await new Promise((r) => setTimeout(r, 600));
    return document.querySelectorAll("#notes li").length;
  });
  const del = await page.evaluate(async () => {
    const btn = [...document.querySelectorAll("#notes li button")].find((b) => b.getAttribute("aria-label")?.includes("Acceptance"));
    btn?.click();
    await new Promise((r) => setTimeout(r, 500));
    return document.querySelectorAll("#notes li").length;
  });
  check("guestbook add + delete round-trip", added >= 3 && del === added - 1, `after add=${added} after delete=${del}`);
}

// 12. ⌘K palette: opens, filters, closes on Escape
{
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
  await page.keyboard.press("Control+k");
  await page.waitForTimeout(500);
  const opened = await page.evaluate(() => !!document.querySelector('input[aria-label="Search commands"]'));
  await page.keyboard.type("hnsw");
  await page.waitForTimeout(450);
  const firstHit = await page.evaluate(() => document.querySelector('[role="listbox"] li button')?.innerText || "");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);
  const closed = await page.evaluate(() => !document.querySelector('input[aria-label="Search commands"]'));
  check("⌘K palette opens, filters HNSWForge, Esc closes", opened && /HNSWFORGE/i.test(firstHit) && closed, `first=${firstHit.split("\n")[0]}`);
}

// 13. Rain toggle flips state
{
  const res = await page.evaluate(async () => {
    const btn = [...document.querySelectorAll("button")].find((b) => b.innerText.toUpperCase().includes("RAIN:"));
    if (!btn) return { found: false };
    const before = btn.getAttribute("aria-pressed");
    btn.click();
    await new Promise((r) => setTimeout(r, 500));
    const after = btn.getAttribute("aria-pressed");
    btn.click();
    return { found: true, before, after };
  });
  check("rain toggle flips aria-pressed", res.found && res.before !== res.after, JSON.stringify(res));
}


// 14. Level 2: switch tab, start, first spark collects on foot
{
  await page.evaluate(() => {
    [...document.querySelectorAll("button")].find((b) => b.innerText.includes("Neon District"))?.click();
  });
  await page.waitForTimeout(1100);
  const res = await page.evaluate(async () => {
    const stage = document.querySelector('section#play [role="application"]');
    if (!stage) return { err: "no stage" };
    stage.focus();
    stage.scrollIntoView({ behavior: "instant", block: "center" });
    await new Promise((r) => setTimeout(r, 500));
    const kd = (k) => stage.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
    const ku = (k) => stage.dispatchEvent(new KeyboardEvent("keyup", { key: k, bubbles: true, cancelable: true }));
    kd(" ");
    await new Promise((r) => setTimeout(r, 150));
    ku(" ");
    kd("ArrowRight");
    await new Promise((r) => setTimeout(r, 1700));
    ku("ArrowRight");
    return { sparks: stage.dataset.sparks, bitx: stage.dataset.bitx };
  });
  check("level 2: running collects first spark", Number(res.sparks) >= 1, `sparks=${res.sparks} bitx=${res.bitx}`);
  await page.evaluate(() => {
    [...document.querySelectorAll("button")].find((b) => b.innerText.includes("Sparks Run") && b.getAttribute("aria-pressed") === "false")?.click();
  });
  await page.waitForTimeout(700);
}

// 15. Skill tree: no truncated labels; pgvector maps to RepoPrism
{
  await page.evaluate(() => document.getElementById("kit").scrollIntoView({ behavior: "instant", block: "center" }));
  await page.waitForTimeout(1200);
  const res = await page.evaluate(async () => {
    const texts = [...document.querySelectorAll("#kit svg text")].map((t) => t.textContent || "");
    const clipped = texts.filter((t) => t.includes("…"));
    const node = [...document.querySelectorAll('#kit svg g[role="button"]')].find((g) => g.textContent.includes("pgvector"));
    node?.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
    await new Promise((r) => setTimeout(r, 500));
    const live = [...document.querySelectorAll("#kit [aria-live]")].map((e) => e.innerText)[0] || "";
    return { clipped: clipped.length, live };
  });
  check("skill tree: no clipped labels + pgvector→RepoPrism", res.clipped === 0 && /REPOPRISM/.test(res.live), `clipped=${res.clipped} live="${res.live.slice(0, 40)}"`);
}


// 16. Terminal: backtick opens, `projects` lists builds, Esc closes — then ? shortcuts overlay
{
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
  await page.keyboard.press("`");
  await page.waitForTimeout(500);
  const termOpen = await page.evaluate(() => !!document.querySelector("#terminal-input"));
  if (termOpen) {
    await page.locator("#terminal-input").fill("projects");
    await page.locator("#terminal-input").press("Enter");
    await page.waitForTimeout(500);
  }
  const termText = await page.evaluate(() => document.querySelector('[aria-label="Night Build terminal"]')?.innerText || "");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);
  const termClosed = await page.evaluate(() => !document.querySelector("#terminal-input"));
  await page.keyboard.press("?");
  await page.waitForTimeout(500);
  const helpOpen = await page.evaluate(() => document.body.innerText.includes("Keyboard shortcuts"));
  await page.keyboard.press("Escape");
  check("terminal + shortcuts overlay", termOpen && /mcpilot/i.test(termText) && termClosed && helpOpen, `term=${termOpen} out=${/mcpilot/i.test(termText)} closed=${termClosed} help=${helpOpen}`);
}


// 17. Hero ?-block bonk: scroll Bit under the block, jump, counter ticks up
{
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(800);
  const res = await page.evaluate(async () => {
    const stage = document.querySelector(".hero-stage");
    const wrap = document.querySelector(".hero-pin-wrap");
    const counter = () => Number(document.body.innerText.match(/✦ (\d+)\/24/)?.[1] ?? -1);
    if (!stage || !wrap) return { err: "no hero stage" };
    window.scrollTo(0, (wrap.offsetHeight - innerHeight) * 0.167);
    await new Promise((r) => setTimeout(r, 1400));
    const before = counter();
    stage.focus();
    stage.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true, cancelable: true }));
    await new Promise((r) => setTimeout(r, 350));
    stage.dispatchEvent(new KeyboardEvent("keyup", { key: " ", bubbles: true, cancelable: true }));
    await new Promise((r) => setTimeout(r, 800));
    return { before, after: counter(), bitx: stage.dataset.bitx };
  });
  check("hero ?-block bonk increments counter", res.after > res.before, `before=${res.before} after=${res.after} bitx=${res.bitx}`);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
}

// 18. Level 3 (Block Party): switch tab, start, first spark collects on foot
{
  const res = await page.evaluate(async () => {
    [...document.querySelectorAll("button")].find((b) => b.innerText.includes("Block Party"))?.click();
    await new Promise((r) => setTimeout(r, 1000));
    const stage = document.querySelector('section#play [role="application"]');
    if (!stage) return { err: "no stage" };
    stage.focus();
    stage.scrollIntoView({ behavior: "instant", block: "center" });
    await new Promise((r) => setTimeout(r, 500));
    const kd = (k) => stage.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
    const ku = (k) => stage.dispatchEvent(new KeyboardEvent("keyup", { key: k, bubbles: true, cancelable: true }));
    kd(" ");
    await new Promise((r) => setTimeout(r, 150));
    ku(" ");
    kd("ArrowRight");
    await new Promise((r) => setTimeout(r, 1800));
    ku("ArrowRight");
    return { sparks: stage.dataset.sparks, bitx: stage.dataset.bitx };
  });
  check("level 3: running collects first spark", Number(res.sparks) >= 1, `sparks=${res.sparks} bitx=${res.bitx}`);
  await page.evaluate(() => {
    [...document.querySelectorAll("button")].find((b) => b.innerText.includes("Sparks Run") && b.getAttribute("aria-pressed") === "false")?.click();
  });
  await page.waitForTimeout(700);
}

// 1. Console errors anywhere
check("no console errors", errors.length === 0, errors.slice(0, 3).join(" | ") || "0 errors");

await browser.close();
console.log(failures ? `\n❌ ${failures} check(s) failed — screenshots in ${OUT}` : `\n✅ ALL CHECKS PASSED — screenshots in ${OUT}`);
process.exit(failures ? 1 : 0);
