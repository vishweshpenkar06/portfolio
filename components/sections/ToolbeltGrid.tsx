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
          <div key={g.title} className="toolbelt-slot pixel-card p-5" data-reveal style={{ transitionDelay: `${gi * 90}ms` }}>
            <h3 className="font-[family-name:var(--font-jetbrains)] uppercase tracking-[0.06em] text-[13px] text-[#ffd166]">{g.title}</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {g.tools.map((t) => (
                <li key={t}>
                  <button
                    type="button"
                    className={`tag-chip min-h-[36px] transition-colors ${active === t ? "bg-[#ffd166] !text-[#0f1226]" : ""}`}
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
          </div>
        ))}
      </div>
      <p aria-live="polite" className="mt-6 min-h-[28px] font-[family-name:var(--font-jetbrains)] text-[13px] uppercase tracking-[0.06em] text-[#5cc8ff]">
        {active
          ? names.length
            ? `${active} → used in ${names.join(" · ")}`
            : `${active} → used across the builds above`
          : "Hover or focus a tool to see where it earns its keep."}
      </p>
    </div>
  );
}
