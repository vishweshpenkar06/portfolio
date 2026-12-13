import { chromium } from "playwright";
const browser = await chromium.launch({ channel: "chromium", args: ["--enable-unsafe-swiftshader"] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const client = await page.context().newCDPSession(page);
await client.send("Emulation.setCPUThrottlingRate", { rate: 4 });
await page.goto("http://localhost:3000/", { waitUntil: "networkidle" }).catch(() => page.goto("http://localhost:3000/"));
await page.waitForTimeout(2000);
const fps = await page.evaluate(() => new Promise((resolve) => {
  let frames = 0;
  const t0 = performance.now();
  const loop = () => {
    frames++;
    if (performance.now() - t0 < 3000) requestAnimationFrame(loop);
    else resolve(Math.round(frames / ((performance.now() - t0) / 1000)));
  };
  requestAnimationFrame(loop);
}));
console.log(`FPS @4x CPU throttle (hero in view): ${fps}`);
await browser.close();
process.exit(fps >= 24 ? 0 : 1);
