"use client";

import { useState } from "react";
import { featured, skillGroups } from "@/content/site";

const ALIAS: Record<string, string[]> = {
  "LLM APIs (Groq, OpenAI, NVIDIA NIM)": ["LLM APIs"],
  "multi-agent pipelines": ["appforge"],
  "QLoRA fine-tuning": ["QLoRA"],
  "retrieval (RAG)": ["RAG"],
  "GGUF + llama.cpp": ["llama.cpp"],
  pgvector: ["repoprism"],
  React: ["Next.js"],
};

function projectsFor(tool: string): string[] {
  const keys = ALIAS[tool] ?? [tool];
  return featured
    .filter((p) => keys.some((k) => p.tags.includes(k) || p.slug === k))
    .map((p) => p.name);
}

export default function ToolbeltGrid() {
  const [active, setActive] = useState<string | null>(null);
  const names = active ? projectsFor(active) : [];

  return (
    <div>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {skillGroups.map((g, gi) => (
          <div key={g.title} className="toolbelt-slot px-box p-5" style={{ background: ["#F3DFBC", "#F6E7C8", "#EFD9AC", "#F9EFD2"][gi % 4] }}>
            <h3 className="font-[family-name:var(--font-jetbrains)] uppercase tracking-[0.06em] text-[13px] text-[#15111F]">{g.title}</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {g.tools.map((t) => (
                <li key={t}>
                  <button
                    type="button"
                    className={`min-h-[36px] border-2 border-[#15111F] px-2 py-1 font-[family-name:var(--font-jetbrains)] text-[12px] uppercase tracking-[0.05em] text-[#15111F] transition-colors ${active === t ? "bg-[#15111F] !text-[#FFF7E6]" : "bg-[#FFF7E6]"}`}
                    onMouseEnter={() => setActive(t)}
                    onFocus={() => setActive(t)}
                    onClick={() => setActive(t)}
                    aria-pressed={active === t}
                  >
                    {t}
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-5 h-3.5 border-[3px] border-[#15111F] bg-[#8A6D3B]" style={{ boxShadow: "inset 0 3px 0 #A8824C" }} aria-hidden="true" />
          </div>
        ))}
      </div>
      <SkillTree active={active} onHover={setActive} />
      <p aria-live="polite" className="mt-6 min-h-[28px] font-[family-name:var(--font-jetbrains)] text-[13px] uppercase tracking-[0.06em] text-[#1E5B3E]">
        {active
          ? names.length
            ? `${active} → used in ${names.join(" · ")}`
            : `${active} → not mapped to a featured build (see Side Quests)`
          : "Hover or focus a tool to see where it earns its keep."}
      </p>
    </div>
  );
}

/** Interactive skill-tree graph (P25 repair): per-group columns, hub directly above its tools. */
const SHORT_LABELS: Record<string, string> = {
  "LLM APIs (Groq, OpenAI, NVIDIA NIM)": "LLM APIs",
};

function SkillTree({ active, onHover }: { active: string | null; onHover: (t: string | null) => void }) {
  const activeProjects = active ? projectsFor(active) : [];
  const activeGroup = active ? skillGroups.findIndex((g) => (g.tools as readonly string[]).includes(active)) : -1;
  const colX = (gi: number) => 150 + gi * 300;
  const toolPos = (gi: number, ti: number) => ({ x: colX(gi) - 120, y: 92 + ti * 48 });
  const projPos = (pi: number) => ({ x: 16 + pi * 148, y: 356 });
  return (
    <svg viewBox="0 0 1200 430" className="mt-8 w-full" role="img" aria-label="Skill tree diagram linking tool groups, tools and the projects that used them">
      {/* hub → tool edges (short verticals inside each column) */}
      {skillGroups.map((g, gi) =>
        g.tools.map((tool) => {
          const tp = toolPos(gi, (g.tools as readonly string[]).indexOf(tool));
          const isActive = active === tool;
          return (
            <path
              key={`hub-${tool}`}
              d={`M ${colX(gi)} 64 C ${colX(gi)} 78, ${tp.x + 120} 78, ${tp.x + 120} ${tp.y}`}
              fill="none"
              stroke={isActive ? "#F8CC47" : gi === activeGroup ? "#15111F66" : "#15111F26"}
              strokeWidth={isActive ? 3.5 : 1.5}
            />
          );
        }),
      )}
      {/* active tool → project edges */}
      {active &&
        activeProjects.map((pn) => {
          const pi = featured.findIndex((f) => f.name === pn);
          const gi = skillGroups.findIndex((g) => (g.tools as readonly string[]).includes(active));
          const ti = gi >= 0 ? (skillGroups[gi].tools as readonly string[]).indexOf(active) : 0;
          const tp = toolPos(gi, ti);
          const pp = projPos(pi);
          return (
            <path
              key={`edge-${pn}`}
              d={`M ${tp.x + 120} ${tp.y + 34} C ${tp.x + 120} ${pp.y - 26}, ${pp.x + 66} ${pp.y - 40}, ${pp.x + 66} ${pp.y}`}
              fill="none"
              stroke="#2F7A5B"
              strokeWidth={3}
            />
          );
        })}
      {/* hubs */}
      {skillGroups.map((g, gi) => (
        <g key={g.title}>
          <rect x={colX(gi) - 80} y={26} width={160} height={38} fill="#15111F" stroke="#15111F" strokeWidth={3} />
          <text x={colX(gi)} y={51} textAnchor="middle" fontSize={16} fill="#FFF7E6" style={{ fontFamily: "var(--font-pixelify)" }}>
            {g.title.toUpperCase()}
          </text>
        </g>
      ))}
      {/* tool nodes (full labels, short-map only for the one overlong name) */}
      {skillGroups.map((g, gi) =>
        g.tools.map((tool, ti) => {
          const tp = toolPos(gi, ti);
          const isActive = active === tool;
          const label = SHORT_LABELS[tool] ?? tool;
          return (
            <g
              key={tool}
              onMouseEnter={() => onHover(tool)}
              onFocus={() => onHover(tool)}
              tabIndex={0}
              role="button"
              aria-label={`${tool} — show projects using it`}
              style={{ cursor: "pointer", outline: "none" }}
            >
              <rect x={tp.x} y={tp.y} width={240} height={34} fill={isActive ? "#15111F" : "#FFF7E6"} stroke="#15111F" strokeWidth={isActive ? 3.5 : 2.5} />
              <text x={tp.x + 120} y={tp.y + 22} textAnchor="middle" fontSize={12.5} fill={isActive ? "#F8CC47" : "#15111F"} style={{ fontFamily: "var(--font-jetbrains)" }}>
                {label}
              </text>
            </g>
          );
        }),
      )}
      {/* project nodes */}
      {featured.map((f, pi) => {
        const pp = projPos(pi);
        const lit = activeProjects.includes(f.name);
        return (
          <g key={f.slug}>
            <rect x={pp.x} y={pp.y} width={132} height={36} fill={lit ? "#2F7A5B" : "#FFF7E6"} stroke="#15111F" strokeWidth={lit ? 3.5 : 2.5} />
            <text x={pp.x + 66} y={pp.y + 23} textAnchor="middle" fontSize={11} fill={lit ? "#FFF7E6" : "#15111F"} style={{ fontFamily: "var(--font-pixelify)" }}>
              {f.name}
            </text>
          </g>
        );
      })}
      {activeProjects.length > 0 && (
        <text x={600} y={422} textAnchor="middle" fontSize={13} fill="#2F7A5B" style={{ fontFamily: "var(--font-jetbrains)" }}>
          {active} → {activeProjects.join(" · ")}
        </text>
      )}
    </svg>
  );
}
