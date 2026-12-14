#!/usr/bin/env python3
"""Generate readme-assets/status-live.svg from live GitHub data.
Run daily by .github/workflows/readme-status.yml. No token needed (public API)."""
import json
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

USER = "vishweshpenkar06"
OUT = Path(__file__).resolve().parent.parent / "readme-assets" / "status-live.svg"


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "night-build-readme-status", "Accept": "application/vnd.github+json"})
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.load(r)


def rel_days(iso):
    dt = datetime.fromisoformat(iso.replace("Z", "+00:00"))
    d = (datetime.now(timezone.utc) - dt).days
    return "today" if d == 0 else "yesterday" if d == 1 else f"{d}d ago"


def main():
    u = get(f"https://api.github.com/users/{USER}")
    repos = get(f"https://api.github.com/users/{USER}/repos?sort=pushed&direction=desc&per_page=3")
    latest = " · ".join(f"{r['name']} ({rel_days(r['pushed_at'])})" for r in repos if not r.get("private"))
    today = datetime.now(timezone.utc).strftime("%d %b %Y")
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="168" viewBox="0 0 1200 168" role="img" aria-label="Live status: latest pushes {latest}, {u.get('followers', 0)} followers">
  <rect width="1200" height="168" fill="#15111F"/>
  <rect width="1200" height="168" fill="none" stroke="#2F3670" stroke-width="3"/>
  <circle cx="52" cy="52" r="11" fill="#4ADE9A">
    <animate attributeName="opacity" values="1;0.25;1" dur="1.8s" repeatCount="indefinite"/>
  </circle>
  <text x="80" y="62" font-family="Consolas,'Courier New',monospace" font-size="26" font-weight="bold" fill="#F8CC47" letter-spacing="2">NOW BUILDING — LIVE</text>
  <text x="80" y="100" font-family="Consolas,'Courier New',monospace" font-size="16" fill="#FFF7E6">latest pushes: {latest}</text>
  <text x="80" y="128" font-family="Consolas,'Courier New',monospace" font-size="15" fill="#B9AEE6">{u.get('public_repos', 0)} public repos · {u.get('followers', 0)} followers · updated {today} · auto-refreshes daily</text>
</svg>'''
    OUT.write_text(svg)
    print(f"wrote {OUT} ({latest})")


if __name__ == "__main__":
    main()
