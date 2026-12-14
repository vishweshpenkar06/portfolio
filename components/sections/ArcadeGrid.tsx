"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { featured, repoStats, fmtPushed, githubStats, type Project } from "@/content/site";
import Vignette from "@/components/ui/Vignette";
import { useSparks } from "@/components/ui/SparkContext";
import { sfx } from "@/game/sound";
import MiniBit from "@/components/ui/MiniBit";

const ACCENTS = ["#74C48C", "#8ED2F2", "#F8CC47", "#F29B38", "#B9AEE6", "#E14B3B", "#4ADE9A", "#5CC8FF"];
const accentFor = (slug: string) => (slug === "dinesense" ? "#3FA34D" : ACCENTS[Math.abs([...slug].reduce((a, c) => a + c.charCodeAt(0), 0)) % ACCENTS.length]);

function setBuildParam(slug: string | null) {
  const url = new URL(window.location.href);
  if (slug) url.searchParams.set("build", slug);
  else url.searchParams.delete("build");
  window.history.replaceState(null, "", url);
}

const ARCHITECTURE: Record<string, string[]> = {
  mcpilot: ["Request + 12 tools", "Qwen2.5-1.5B · QLoRA", "GGUF decide", "llama.cpp call", "or decline"],
  hnswforge: ["Vectors", "HNSW graph", "Query", "Top-10 neighbours"],
  repoprism: ["GitHub docs/issues", "Embeddings", "pgvector + FTS · RRF", "Cited answer"],
  appforge: ["Idea", "6-stage pipeline", "Zod + auto-repair", "Next + Prisma zip"],
  campusscope: ["353K cutoff rows", "Percentile match", "Safe · Target · Reach", "Option-form sim"],
  "tiny-search-engine": ["Crawl + index", "TF-IDF · BM25", "Query", "Ranked results"],
  meetingmind: ["Recording", "Whisper transcript", "LLM modes", "Summary + actions"],
  dinesense: ["Table seated", "180s order timer", "Kitchen ticket", "Bill +/UPI"],
};

const RUN_COMMANDS: Record<string, string> = {
  mcpilot: "uv sync --extra dev && make test",
  hnswforge: "./run_benchmarks.sh",
  dinesense: "docker compose up -d --build",
  campusscope: "pnpm backtest",
};

function ArchitectureDiagram({ slug }: { slug: string }) {
  const steps = ARCHITECTURE[slug];
  if (!steps) return null;
  return (
    <div className="mt-6 max-w-[46rem]">
      <h5 className="font-[family-name:var(--font-jetbrains)] text-[12px] uppercase tracking-[0.06em] text-[#1E5B3E]">Architecture</h5>
      <div className="mt-2 flex flex-wrap items-center gap-1.5" aria-label="System architecture flow">
        {steps.map((st, i) => (
          <span key={st} className="flex items-center gap-1.5">
            <span className="border-2 border-[#15111F] bg-[#F3DFBC] px-2 py-1 font-[family-name:var(--font-jetbrains)] text-[12px] text-[#15111F]">{st}</span>
            {i < steps.length - 1 && <span aria-hidden="true" className="font-[family-name:var(--font-pixelify)] text-[#15111F]/80">→</span>}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function ArcadeGrid() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const lastTrigger = useRef<HTMLElement | null>(null);
  const [current, setCurrent] = useState<Project | null>(null);
  type DialogTab = "problem" | "build" | "measured";
  const [tab, setTab] = useState<DialogTab>("build");
  const { soundOn, unlock, showToast } = useSparks();
  const CATS: Record<string, string> = { mcpilot: "AI/ML", hnswforge: "Systems", repoprism: "AI/ML", appforge: "Web", campusscope: "Web", "tiny-search-engine": "Systems", meetingmind: "AI/ML", dinesense: "Web" };
  const [filter, setFilter] = useState<string>("All");
  const visible = featured.filter((p) => filter === "All" || CATS[p.slug] === filter);
  const openedRef = useRef<Set<string>>(new Set());

  const open = useCallback((p: Project, trigger?: HTMLElement | null) => {
    lastTrigger.current = trigger ?? (document.activeElement as HTMLElement | null);
    openedRef.current.add(p.slug);
    if (openedRef.current.size >= 4) unlock("cabinet-tourist", "Cabinet tourist — 4 game boxes opened");
    setCurrent(p);
    setTab(p.measured ? "measured" : p.how ? "build" : "problem");
    setBuildParam(p.slug);
    sfx.crt(soundOn);
    dialogRef.current?.showModal();
  }, [soundOn]);

  const close = useCallback(() => {
    dialogRef.current?.close();
    setBuildParam(null);
  }, []);

  // Deep link: ?build=<slug> opens directly on load.
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("build");
    if (slug) {
      const p = featured.find((x) => x.slug === slug);
      if (p) open(p, document.querySelector<HTMLElement>(`[data-build-card="${slug}"] button`));
    }
    const dlg = dialogRef.current;
    if (!dlg) return;
    const onClose = () => {
      setCurrent(null);
      setBuildParam(null);
      lastTrigger.current?.focus();
    };
    dlg.addEventListener("close", onClose);
    return () => dlg.removeEventListener("close", onClose);
  }, [open]);

  const step = (dir: 1 | -1) => {
    if (!current) return;
    const i = featured.findIndex((p) => p.slug === current.slug);
    const next = featured[(i + dir + featured.length) % featured.length];
    setCurrent(next);
    setTab(next.measured ? "measured" : next.how ? "build" : "problem");
    setBuildParam(next.slug);
  };

  return (
    <>
      <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter builds by category">
        {["All", "AI/ML", "Systems", "Web"].map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={filter === c}
            onClick={() => setFilter(c)}
            className={`min-h-[40px] border-[3px] border-[#15111F] px-3.5 py-1.5 font-[family-name:var(--font-pixelify)] text-[15px] transition-colors ${filter === c ? "bg-[#F8CC47] text-[#15111F]" : "bg-[#FFF7E6] text-[#15111F] hover:bg-[#F3DFBC]"}`}
          >
            {c}
          </button>
        ))}
        <p className="ml-auto hidden self-center font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.06em] text-[#B9AEE6] md:block">⌘K to search everything</p>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {visible.map((p, vi) => { const i = featured.findIndex((x) => x.slug === p.slug); return (
          <article
            key={p.slug}
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              e.currentTarget.style.setProperty("--mx", `${(((e.clientX - rect.left) / rect.width) * 100).toFixed(1)}%`);
              e.currentTarget.style.setProperty("--my", `${(((e.clientY - rect.top) / rect.height) * 100).toFixed(1)}%`);
            }}
            className={`cabinet group relative text-left ${i === 0 || i === 7 ? "xl:col-span-2" : ""} ${i % 2 === 1 ? "xl:mt-10" : ""}`}
            style={{ clipPath: ["polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 0 100%)", "polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px)", "polygon(0 0, 100% 0, 100% 100%, 14px 100%, 0 calc(100% - 14px))", "polygon(0 14px, 14px 0, 100% 0, 100% 100%, 0 100%)"][i % 4], transitionDelay: `${i * 80}ms` }}
            data-build-card={p.slug}
            data-reveal
          >
            {/* cartridge grip band */}
            <div className="relative h-11" style={{ background: accentFor(p.slug) }} aria-hidden="true">
              <span className="absolute left-4 top-3 flex gap-1.5">
                {[0, 1, 2, 3, 4].map((g) => <span key={g} className="block h-3 w-1.5 bg-[#15111F]/25" />)}
              </span>
              <span className="absolute right-4 top-2.5 font-[family-name:var(--font-pixelify)] text-[13px] text-[#15111F]/80">
                {String(i + 1).padStart(2, "0")}
              </span>
            </div>
            {/* paper inner box */}
            <div className="px-box bg-[#FFF7E6] p-3">
              <button
                type="button"
                onClick={(e) => open(p, e.currentTarget)}
                className="relative block aspect-[4/3] w-full overflow-hidden bg-[#15111F]"
                aria-label={`Play ${p.name}: open project details`}
              >
                <span className="block h-full w-full transition-transform duration-[900ms] group-hover:scale-105">
                  <Vignette slug={p.slug} title={p.name} />
                </span>
                <span className="pointer-events-none absolute inset-0 opacity-60" style={{ background: "repeating-linear-gradient(0deg, transparent 0 3px, rgba(0,0,0,0.22) 3px 4px)" }} aria-hidden="true" />
                <span className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ background: "radial-gradient(220px circle at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,0.16), transparent 65%)" }} aria-hidden="true" />
                <span className="pointer-events-none absolute inset-0" style={{ background: "linear-gradient(115deg, transparent 30%, rgba(255,255,255,0.10) 45%, transparent 60%)" }} aria-hidden="true" />
                <span className="absolute inset-0 grid place-items-center bg-[#15111F]/45 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <span className="px-box bg-[#FFF7E6] px-3 py-1.5 font-[family-name:var(--font-pixelify)] text-[14px] text-[#15111F]">▶ PLAY</span>
                </span>
              </button>
              <h3 className="mt-3 font-[family-name:var(--font-pixelify)] text-[22px] leading-tight text-[#15111F]">{p.name}</h3>
              <p className="mt-1 min-h-[70px] text-[15px] leading-[1.55] text-[#15111F]/80">{p.pitch}</p>
              <ul className="mt-3 flex flex-wrap gap-1.5" aria-label={`${p.name} technologies`}>
                {p.tags.map((t) => (
                  <li key={t} className="border-2 border-[#15111F]/70 px-1.5 py-0.5 font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.05em] text-[#15111F]/80">{t}</li>
                ))}
              </ul>
              <div className="mt-4 flex items-center gap-3">
                <button
                  type="button"
                  onClick={(e) => open(p, e.currentTarget)}
                  className="px-box bg-[#FFF7E6] px-4 py-2 font-[family-name:var(--font-pixelify)] text-[15px] text-[#15111F] transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
                >
                  ▶ PLAY
                </button>
                <a href={p.repoUrl} target="_blank" rel="noreferrer" className="min-h-[44px] inline-flex items-center font-[family-name:var(--font-jetbrains)] text-[12px] uppercase tracking-[0.06em] text-[#15111F]/80 underline underline-offset-4">
                  Code ↗
                </a>
              </div>
            </div>
          </article>
        );
        })}
          {filter === "All" && (
          <a
            href="https://github.com/vishweshpenkar06?tab=repositories"
            target="_blank" rel="noreferrer"
            className="group relative flex min-h-[280px] flex-col justify-between border-[3px] border-dashed border-[#FFF7E6]/50 p-6 text-[#FFF7E6] transition-colors hover:border-[#F8CC47] xl:col-span-2"
            data-reveal
          >
            <span className="font-[family-name:var(--font-pixelify)] text-[26px] leading-tight">Every cabinet.<br />24 repositories.</span>
            <span className="flex items-end gap-5">
              <MiniBit className="h-20 w-16 [image-rendering:pixelated]" />
              <span className="font-[family-name:var(--font-jetbrains)] text-[12.5px] leading-[1.9] text-[#FFF7E6]/85">
                {Object.entries(githubStats.repos)
                  .filter(([, v]) => v.stars > 0)
                  .sort((a, b) => b[1].stars - a[1].stars)
                  .slice(0, 4)
                  .map(([name, v]) => (
                    <span key={name} className="block">★ {v.stars} · {name}</span>
                  ))}
              </span>
            </span>
            <span className="font-[family-name:var(--font-jetbrains)] text-[13px] uppercase tracking-[0.06em] text-[#B9AEE6]">The full arcade on GitHub ↗</span>
          </a>
          )}
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby="build-dialog-title"
        className="crt-on m-auto w-[min(68rem,calc(100vw-2rem))] max-w-[68rem] border-[3px] border-[#15111F] bg-[#FFF7E6] p-0 text-[#15111F] shadow-[10px_10px_0_#15111F] backdrop:bg-black/60 max-md:w-[calc(100vw-1rem)]"
        onClick={(e) => { if (e.target === dialogRef.current) close(); }}
      >
        {current && (
          <div className="max-h-[86dvh] overflow-y-auto">
            <div className="relative h-12" style={{ background: accentFor(current.slug) }}>
              <span className="absolute left-5 top-3.5 flex gap-1.5" aria-hidden="true">
                {[0, 1, 2, 3, 4].map((g) => <span key={g} className="block h-3.5 w-2 bg-[#15111F]/25" />)}
              </span>
              <span className="absolute right-[76px] top-3 font-[family-name:var(--font-pixelify)] text-[15px] text-[#15111F]/80">
                LV.{String(featured.findIndex((x) => x.slug === current.slug) + 1).padStart(2, "0")}
              </span>
              <button type="button" onClick={close} aria-label={`Close ${current.name} details`} className="absolute right-3 top-1.5 min-h-[40px] min-w-[40px] border-[3px] border-[#15111F] bg-[#FFF7E6] text-lg leading-none text-[#15111F]">✕</button>
            </div>
            <div className="grain-paper relative p-6 md:p-10">
              <h3 id="build-dialog-title" className="font-[family-name:var(--font-pixelify)] text-[clamp(28px,4vw,44px)] leading-[0.95]">{current.name}</h3>
              <p className="mt-3 max-w-[46rem] text-[17px] leading-[1.65] text-[#15111F]/85">{current.pitch}</p>
              {current.image && (
                <figure className="mt-5 max-w-[46rem]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={current.image} alt={`${current.name} — real screenshot from the repository`} className="aspect-video w-full border-[3px] border-[#15111F] object-cover" loading="lazy" />
                  <figcaption className="mt-1.5 font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.06em] text-[#15111F]/80">{{ mcpilot: "From the repo — local demo", hnswforge: "From the repo — benchmark chart", repoprism: "From the repo — demo recording", campusscope: "From the repo — home screen", dinesense: "From the repo — admin dashboard" }[current.slug] ?? "Scene render — animated live on its cartridge"} ↗</figcaption>
                </figure>
              )}
              <div role="tablist" aria-label={`${current.name} details`} className="mt-7 flex flex-wrap gap-2">
                {current.problem && (
                  <button type="button" role="tab" aria-selected={tab === "problem"} onClick={() => setTab("problem")} className={`min-h-[40px] border-[3px] border-[#15111F] px-3 py-1.5 font-[family-name:var(--font-pixelify)] text-[15px] ${tab === "problem" ? "bg-[#15111F] text-[#FFF7E6]" : "bg-[#FFF7E6] text-[#15111F]"}`}>The problem</button>
                )}
                {current.how && (
                  <button type="button" role="tab" aria-selected={tab === "build"} onClick={() => setTab("build")} className={`min-h-[40px] border-[3px] border-[#15111F] px-3 py-1.5 font-[family-name:var(--font-pixelify)] text-[15px] ${tab === "build" ? "bg-[#15111F] text-[#FFF7E6]" : "bg-[#FFF7E6] text-[#15111F]"}`}>How it works</button>
                )}
                {current.measured && (
                  <button type="button" role="tab" aria-selected={tab === "measured"} onClick={() => setTab("measured")} className={`min-h-[40px] border-[3px] border-[#15111F] px-3 py-1.5 font-[family-name:var(--font-pixelify)] text-[15px] ${tab === "measured" ? "bg-[#1E5B3E] text-[#FFF7E6]" : "bg-[#FFF7E6] text-[#15111F]"}`}>Measured</button>
                )}
              </div>
              <div key={tab} role="tabpanel" className="dialog-pane mt-4 min-h-[110px]">
                {tab === "problem" && current.problem && (
                  <p className="max-w-[46rem] leading-[1.65] text-[#15111F]/75">{current.problem}</p>
                )}
                {tab === "build" && current.how && (
                  <>
                    <ul className="max-w-[46rem] list-disc space-y-1 pl-5 leading-[1.65] text-[#15111F]/75">
                      {current.how.map((h) => <li key={h}>{h}</li>)}
                    </ul>
                    <ArchitectureDiagram slug={current.slug} />
                    {RUN_COMMANDS[current.slug] && (
                      <div className="mt-5 flex max-w-[46rem] flex-wrap items-center gap-2">
                        <code className="border-2 border-[#15111F] bg-[#15111F] px-2.5 py-1.5 font-[family-name:var(--font-jetbrains)] text-[12.5px] text-[#F8CC47]">{RUN_COMMANDS[current.slug]}</code>
                        <button
                          type="button"
                          onClick={async () => {
                            try { await navigator.clipboard.writeText(RUN_COMMANDS[current.slug]); showToast("Run command copied"); }
                            catch { showToast(RUN_COMMANDS[current.slug]); }
                          }}
                          className="min-h-[36px] border-2 border-[#15111F] bg-[#FFF7E6] px-2.5 py-1 font-[family-name:var(--font-jetbrains)] text-[12px] text-[#15111F]"
                        >
                          ⧉ Copy
                        </button>
                        <span className="font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.06em] text-[#15111F]/80">from the repo README</span>
                      </div>
                    )}
                  </>
                )}
                {tab === "measured" && current.measured && (
                  <p className="max-w-[46rem] leading-[1.65] text-[#15111F]/75">{current.measured}</p>
                )}
              </div>
              {current.credit && <p className="mt-4 font-[family-name:var(--font-jetbrains)] text-[12px] uppercase tracking-[0.06em] text-[#15111F]/80">{current.credit}</p>}
              {(() => {
                const st = repoStats(current.repoUrl);
                if (!st) return null;
                const parts = [st.stars > 0 ? `★ ${st.stars}` : null, st.language, st.pushedAt ? `pushed ${fmtPushed(st.pushedAt)}` : null].filter(Boolean);
                return parts.length ? (
                  <p className="mt-3 font-[family-name:var(--font-jetbrains)] text-[12px] uppercase tracking-[0.06em] text-[#15111F]/80">
                    {parts.join(" · ")} · snapshot {githubStats.generatedAt}
                  </p>
                ) : null;
              })()}
              <ul className="mt-6 flex flex-wrap gap-2" aria-label="Technologies">
                {current.tags.map((t) => <li key={t} className="border-2 border-[#15111F]/70 px-2 py-1 font-[family-name:var(--font-jetbrains)] text-[12px] uppercase tracking-[0.05em] text-[#15111F]/80">{t}</li>)}
              </ul>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a className="px-box bg-[#15111F] px-5 py-2.5 font-[family-name:var(--font-pixelify)] text-[16px] text-[#FFF7E6]" href={current.repoUrl} target="_blank" rel="noreferrer">Code ↗</a>
                <button
                  type="button"
                  onClick={async () => {
                    try { await navigator.clipboard.writeText(`git clone ${current.repoUrl}`); showToast("Clone command copied"); }
                    catch { showToast(current.repoUrl); }
                  }}
                  className="px-box bg-[#FFF7E6] px-4 py-2.5 font-[family-name:var(--font-jetbrains)] text-[13px] text-[#15111F]"
                >
                  ⧉ git clone
                </button>
                {current.demoUrl && (
                  <a className="px-box bg-[#FFF7E6] px-5 py-2.5 font-[family-name:var(--font-pixelify)] text-[16px] text-[#15111F]" href={current.demoUrl} target="_blank" rel="noreferrer">
                    <span className="mr-2 inline-block h-2.5 w-2.5 bg-[#1E5B3E]" aria-hidden="true" />Live demo ↗
                  </a>
                )}
                <span className="ml-auto flex gap-2">
                  <button type="button" onClick={() => step(-1)} aria-label="Previous build" className="min-h-[44px] min-w-[44px] border-[3px] border-[#15111F] bg-[#FFF7E6] text-[#15111F]">◀</button>
                  <button type="button" onClick={() => step(1)} aria-label="Next build" className="min-h-[44px] min-w-[44px] border-[3px] border-[#15111F] bg-[#FFF7E6] text-[#15111F]">▶</button>
                </span>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
