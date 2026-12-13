/**
 * Build-time GitHub snapshot (P23): refreshes content/github-stats.json via the gh CLI.
 * Run: npm run ghstats
 * The stats are committed with the site and labeled with their snapshot date —
 * never fetched at runtime, so the page stays fully static and claims never go stale silently.
 */
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const out = execFileSync(
  "gh",
  ["repo", "list", "vishweshpenkar06", "--limit", "60", "--json", "name,stargazerCount,pushedAt,primaryLanguage,url"],
  { encoding: "utf8" },
);
const repos = JSON.parse(out);
const map = {};
for (const r of repos) {
  map[r.name] = {
    stars: r.stargazerCount ?? 0,
    pushedAt: r.pushedAt ?? null,
    language: r.primaryLanguage?.name ?? null,
    url: r.url,
  };
}
const snapshot = { generatedAt: new Date().toISOString().slice(0, 10), repos: map };
writeFileSync(new URL("../content/github-stats.json", import.meta.url), JSON.stringify(snapshot, null, 2) + "\n");
console.log(`wrote content/github-stats.json (${Object.keys(map).length} repos, ${snapshot.generatedAt})`);
