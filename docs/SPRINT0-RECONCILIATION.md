# Sprint 0 reconciliation — locked facts

Source of truth for project numbers: `vishwesh-portfolio-build-prompt.md` §8.
Resume (`Vishwesh_Penkar_Resume.pdf`) supplements contact fields only.

## Verified 2026-12-13 (GitHub MCP + live checks)

| Project | Check | Result |
|---|---|---|
| MCPilot | README headline table (locked test n=500) | Matches §8: adapter 1.000 tool / 0.970 exact; GGUF Q5_K_M 1.000 / 0.964; base 0.046 / 0.044. README warns v1 is template-generated; realistic v2 draft exact-call gap ≈0.17–0.22. |
| HNSWForge | README benchmarks | Matches §8: recall@10 0.99998 at 912 QPS (100k SIFT1M subset); hnswlib 4,944 QPS at 0.9985. |
| RepoPrism | README measured line | Matches §8: hit@6 92.9% hybrid vs 87.5% vector-only (72 cases). |
| CampusScope | README | Matches §8: 353k+ cutoff rows. |
| Tiny Search Engine demo | `https://project-x06ec.vercel.app` | **404 — demoUrl omitted** until a working deployment exists. |
| AI Interviewer demo | `https://ai-interviewer-67mj.vercel.app` | 200 — kept. |

## Locked decisions

- Contact: `vishweshpenkar2006@gmail.com`, LinkedIn `https://www.linkedin.com/in/vishweshpenkar14072006/`, `resumeUrl=/resume.pdf` (copied from folder), GitHub `https://github.com/vishweshpenkar06`.
- `openToInternships: true` — badge wording "Open to internships" (resume: seeking Summer 2027 internship).
- MCPilot dialog carries one honest caveat line: v1 template set; realistic v2 draft exact-call drops ~0.17–0.22 points. No §8 number changes.
- Phone number, CGPA, certifications, and resume-only metrics are excluded from the site.
- Remaining TODOs stay hidden in production: AI-Interviewer team credit/role, AdaptIQ contribution detail.
- Visual assets: animated pixel vignettes per §7.1 (no screenshots in v1); `public/projects/<slug>.png` may override later.
- Stack per Context7 docs: Next.js App Router `output:'export'`, Tailwind CSS v4 (`@theme` tokens + PostCSS), `app/sitemap.ts`.
