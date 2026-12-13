/**
 * Checks every external link in the built page (out/index.html).
 * Usage: npm run build && node scripts/check-links.mjs
 */
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../out/index.html", import.meta.url), "utf8");
const hrefs = [...html.matchAll(/href="(https?:\/\/[^"]+)"/g)].map((m) => m[1]);
const unique = [...new Set(hrefs)].filter((u) => !u.includes("schema.org") && !u.includes("www.w3.org"));

let failed = 0;
for (const url of unique) {
  try {
    const res = await fetch(url, { method: "HEAD", redirect: "follow", signal: AbortSignal.timeout(15000) });
    const ok = res.status >= 200 && res.status < 400;
    // LinkedIn bot-walls HEAD/GET (405/999) for non-browser agents; the profile URL itself is valid in a browser.
    const botWalled = url.includes("linkedin.com") && (res.status === 405 || res.status === 999);
    if (!ok && !botWalled) failed++;
    console.log(`${ok ? "OK " : botWalled ? "WARN" : "FAIL"} ${res.status} ${url}${botWalled ? " (bot-walled; verify in browser)" : ""}`);
  } catch (e) {
    failed++;
    console.log(`FAIL ERR ${url} — ${e.message}`);
  }
}
console.log(`\n${unique.length} unique external links, ${failed} failed`);
process.exit(failed ? 1 : 0);
