import githubStatsJson from "./github-stats.json";

export type RepoStats = { stars: number; pushedAt: string | null; language: string | null; url: string };
export const githubStats = githubStatsJson as { generatedAt: string; repos: Record<string, RepoStats> };

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function repoStats(repoUrl: string): RepoStats | undefined {
  const name = repoUrl.split("/").filter(Boolean).pop() ?? "";
  return githubStats.repos[name];
}
export function fmtPushed(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export type Project = {
  slug: string;
  name: string;
  tier: "featured" | "side";
  pitch: string;
  problem?: string;
  how?: string[];
  measured?: string;
  tags: string[];
  repoUrl: string;
  demoUrl?: string;
  credit?: string;
  privateRepo?: boolean;
  image?: string;
};

const GH = "https://github.com/vishweshpenkar06/";

export const site = {
  name: "Vishwesh Penkar",
  role: "AI/ML engineering",
  location: "Navi Mumbai",
  email: "vishweshpenkar2006@gmail.com",
  linkedinUrl: "https://www.linkedin.com/in/vishweshpenkar14072006/",
  githubUrl: "https://github.com/vishweshpenkar06",
  resumeUrl: "/resume.pdf",
  // Resume: "Seeking Summer 2027 Internship" (Sprint 0 decision).
  openToInternships: true,
} as const;

export const projects: Project[] = [
  {
    slug: "mcpilot",
    name: "MCPilot",
    tier: "featured",
    pitch: "A fine-tuned small language model that picks the right MCP tool, or declines when none fits.",
    problem: "Small base models often fail to return a valid tool call.",
    how: [
      "QLoRA fine-tune of Qwen2.5-1.5B on an RTX 3050 (4 GB)",
      "Quantised to GGUF; served with llama.cpp and FastAPI",
    ],
    measured:
      "On a locked 500-case synthetic test set, the QLoRA adapter scored 1.000 tool accuracy and 0.970 exact-call, against 0.046 and 0.044 for the base model. The demo GGUF Q5_K_M scored 1.000 and 0.964. Note: the v1 set is template-generated; on a realistic v2 draft set the adapter's exact-call drops by roughly 0.17–0.22 points, so treat v1 as a locked-set result, not real-world accuracy.",
    tags: ["Python", "QLoRA", "llama.cpp", "FastAPI"],
    repoUrl: `${GH}MCPILOT`,
    image: "/projects/mcpilot.png",
  },
  {
    slug: "hnswforge",
    name: "HNSWForge",
    tier: "featured",
    pitch: "Approximate nearest-neighbour search written from scratch in Java 25, with no dependencies.",
    problem: "Understand and engineer the index behind vector search.",
    how: [
      "HNSW graph with flat memory layouts; concurrent inserts",
      "Versioned persistence and memory-mapped loading",
      "375 tests; 91.7% line / 79.8% branch coverage in core",
    ],
    measured:
      "recall@10 of 0.99998 at 912 QPS on a 100k subset of SIFT1M. hnswlib is faster (4,944 QPS at recall 0.9985) — stated plainly in the dialog.",
    tags: ["Java", "Algorithms", "Benchmarking"],
    repoUrl: `${GH}HNSWForge`,
    image: "/projects/hnswforge.png",
  },
  {
    slug: "repoprism",
    name: "RepoPrism",
    tier: "featured",
    pitch: "Ask a GitHub repository questions and get answers with verified citations.",
    problem: "Answers about a codebase are hard to trust without sources.",
    how: [
      "Ingests docs and issues",
      "Hybrid pgvector and full-text retrieval with rank fusion",
      "REST API and MCP server",
    ],
    measured: "hit@6 of 92.9% hybrid against 87.5% vector-only (72 cases). Real-model answers: 100% citation validity, 100% refusal recall, 90% grounded; search 2,281 req/s at p95 4 ms after hot-path fixes.",
    tags: ["Java", "PostgreSQL", "RAG", "MCP"],
    repoUrl: `${GH}RepoPrism`,
    image: "/projects/repoprism.png",
  },
  {
    slug: "appforge",
    name: "AppForge",
    tier: "featured",
    pitch: "Turns a plain-English product idea into a validated, runnable app.",
    problem: "There is a wide gap between an idea and a working scaffold.",
    how: [
      "Six-stage LLM pipeline",
      "Schema validation and cross-layer checks with auto-repair",
      "Exports a Next.js and Prisma project",
      "Runnable zip: JWT auth, owner-scoped CRUD, seed data, smoke tests, OpenAPI + ERD",
    ],
    tags: ["TypeScript", "Next.js", "Prisma", "Zod"],
    repoUrl: `${GH}AppForge`,
    image: "/projects/appforge.png",
  },
  {
    slug: "campusscope",
    name: "CampusScope",
    tier: "featured",
    pitch: "Helps engineering applicants shortlist colleges from real cutoff data.",
    problem: "MHT-CET and JEE cutoffs are hard to compare and act on.",
    how: [
      "Percentile matching into safe, target and reach",
      "Round-wise allotment estimates; option-form simulator",
      "Logistic allotment-probability model, backtested with Brier score + calibration",
    ],
    measured: "Built on 353k+ cutoff rows.",
    tags: ["TypeScript", "Next.js", "PostgreSQL", "Prisma"],
    repoUrl: `${GH}Campus-Scope`,
    image: "/projects/campusscope.png",
  },
  {
    slug: "tiny-search-engine",
    name: "Tiny Search Engine",
    tier: "featured",
    pitch: "A full-stack search engine without Elasticsearch or a hosted search API.",
    problem: "Learn how indexing and ranking work underneath.",
    how: [
      "Python index with TF-IDF and BM25; optional semantic and hybrid modes",
      "Next.js front end; Docker Compose",
    ],
    // Sprint 0: previous demo URL returned 404, so no demoUrl until redeployed.
    tags: ["Python", "Next.js", "SQLite", "Docker"],
    repoUrl: `${GH}Tiny-Search-Engine`,
    image: "/projects/tiny-search-engine.png",
  },
  {
    slug: "meetingmind",
    name: "MeetingMind",
    tier: "featured",
    pitch: "Turns recordings or transcripts into summaries, decisions and action items.",
    problem: "Meeting outcomes get lost.",
    how: [
      "Upload, paste or record; Whisper transcription",
      "Six meeting modes with provider fallback",
    ],
    measured: "34 unit tests across 3 suites.",
    tags: ["TypeScript", "Supabase", "LLM APIs"],
    repoUrl: `${GH}Meeting-Mind`,
    image: "/projects/meetingmind.png",
  },
  {
    slug: "dinesense",
    name: "DineSense",
    tier: "featured",
    pitch: "Local-first restaurant operations: table alerts, waiter ordering, kitchen tickets and billing.",
    problem: "Seated tables can wait too long for someone to take the order.",
    how: [
      "Runs on a mini PC over restaurant Wi-Fi; 180-second order deadline",
      "Waiter, chef, reception and owner screens",
      "120-item menu import: 235 variants, 470 floor prices, zero import errors",
    ],
    tags: ["TypeScript", "PostgreSQL", "Android", "Docker"],
    repoUrl: `${GH}DineSense`,
    image: "/projects/dinesense.png",
  },
  {
    slug: "toy-scheduler",
    name: "Toy Scheduler",
    tier: "side",
    pitch: "CPU scheduling lab comparing 17 algorithms.",
    tags: ["TypeScript"],
    repoUrl: `${GH}Toy-Scheduler`,
  },
  {
    slug: "reviewiq",
    name: "ReviewIQ",
    tier: "side",
    pitch: "Finds why customers are unhappy and what to fix first.",
    tags: ["JavaScript"],
    repoUrl: `${GH}AI-Customer-Review-Analyzer-AG`,
  },
  {
    slug: "ai-interviewer",
    name: "AI Interviewer",
    tier: "side",
    pitch: "Mock interviews with rubric scoring and adaptive follow-ups.",
    tags: ["JavaScript"],
    repoUrl: `${GH}AI-Interviewer`,
    demoUrl: "https://ai-interviewer-67mj.vercel.app",
    // TODO(team credit/role): hidden until provided.
  },
  {
    slug: "adaptiq",
    name: "AdaptIQ",
    tier: "side",
    pitch: "Diagnoses which prerequisite concept a student is missing.",
    tags: ["TypeScript"],
    repoUrl: `${GH}AdaptIQ`,
    credit: "Fork of Adeshraigit/adaptive-learning-system-main",
    // TODO(my contribution): hidden until provided.
  },
  {
    slug: "ai-smart-exam-manager",
    name: "AI Smart Exam Manager",
    tier: "side",
    pitch: "Exam timetabling with constraint solving.",
    tags: ["Python"],
    repoUrl: `${GH}AI-Smart-Exam-Manager`,
  },
  {
    slug: "madhura",
    name: "MADHURA",
    tier: "side",
    pitch: "AI-native ops platform prototype (M0 done): JARVIS-style HUD over tasks, incidents and approvals.",
    tags: ["TypeScript", "Docker", "PostgreSQL"],
    repoUrl: `${GH}MADHURA`,
    privateRepo: true,
  },
  {
    slug: "fin-track",
    name: "FinTrack",
    tier: "side",
    pitch: "Expense tracking, budget management and financial insights for the modern web.",
    tags: ["Next.js", "Drizzle", "PostgreSQL"],
    repoUrl: `${GH}Fin-Track`,
  },
  {
    slug: "nicheai",
    name: "NicheAI",
    tier: "side",
    pitch: "AI SaaS platform: auth plus chat, code, image, video and voice generation with credit-based usage.",
    tags: ["Next.js", "TypeScript", "Groq"],
    repoUrl: `${GH}AI-SAAS-APP`,
  },
  {
    slug: "rps-arena",
    name: "RPS Arena",
    tier: "side",
    pitch: "Rock-Paper-Scissors, arena rules: Next.js 16 + React 19 + Tailwind with Motion animations.",
    tags: ["Next.js", "TypeScript", "Tailwind"],
    repoUrl: `${GH}rps-arena`,
  },
  {
    slug: "finance-solutions",
    name: "Finance Solutions",
    tier: "side",
    pitch: "News sentiment and portfolio suggestions.",
    tags: ["Python"],
    repoUrl: `${GH}Finance-Solution`,
    credit: "Not financial advice",
  },
];

export const featured = projects.filter((p) => p.tier === "featured");
export const sideQuests = projects.filter((p) => p.tier === "side");

export const skillGroups = [
  {
    title: "AI/ML",
    tools: ["LLM APIs (Groq, OpenAI, NVIDIA NIM)", "multi-agent pipelines", "QLoRA fine-tuning", "retrieval (RAG)", "GGUF + llama.cpp"],
  },
  { title: "Languages", tools: ["Python", "TypeScript", "JavaScript", "Java"] },
  { title: "Web", tools: ["React", "Next.js", "Flask", "FastAPI"] },
  { title: "Data", tools: ["PostgreSQL", "pgvector", "Prisma", "Supabase", "SQLite"] },
] as const;

export const processSteps = [
  { title: "Frame", text: "Frame the problem and decide what “working” means." },
  { title: "Build", text: "Build the smallest version that runs end to end." },
  { title: "Measure", text: "Measure with tests, benchmarks or an evaluation set." },
  { title: "Ship", text: "Ship with a README someone else can follow." },
] as const;

export const sections = [
  { id: "top", nav: "Start" },
  { id: "builds", nav: "Builds" },
  { id: "side", nav: "Side Quests" },
  { id: "operator", nav: "About" },
  { id: "kit", nav: "Kit" },
  { id: "process", nav: "Process" },
  { id: "faq", nav: "FAQ" },
  { id: "notes", nav: "Notes" },
  { id: "contact", nav: "Signal" },
] as const;

export const SPARK_TOTAL = 24;
