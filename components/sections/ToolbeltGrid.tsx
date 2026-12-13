"use client";

import { useState } from "react";
import { featured, skillGroups } from "@/content/site";

const ALIAS: Record<string, string[]> = {
  "LLM APIs (Groq, OpenAI, NVIDIA NIM)": ["LLM APIs"],
  "multi-agent pipelines": ["appforge"],
  "QLoRA fine-tuning": ["QLoRA"],
  "retrieval (RAG)": ["RAG"],
  "GGUF + llama.cpp": ["llama.cpp"],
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
          <div key={g.title} className="toolbelt-slot px-box p-5" data-reveal style={{ transitionDelay: `${gi * 90}ms`, background: ["#F3DFBC", "#F6E7C8", "#EFD9AC", "#F9EFD2"][gi % 4] }}>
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
      <p aria-live="polite" className="mt-6 min-h-[28px] font-[family-name:var(--font-jetbrains)] text-[13px] uppercase tracking-[0.06em] text-[#2F7A5B]">
        {active
          ? names.length
            ? `${active} → used in ${names.join(" · ")}`
            : `${active} → used across the builds above`
          : "Hover or focus a tool to see where it earns its keep."}
      </p>
    </div>
  );
}
