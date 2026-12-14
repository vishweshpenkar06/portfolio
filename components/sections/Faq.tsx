"use client";

import { useRef, useState } from "react";
import DropTitle from "@/components/ui/DropTitle";
import { useSparks } from "@/components/ui/SparkContext";
import { sfx } from "@/game/sound";
import { site } from "@/content/site";

// Every answer restates facts already in content/site.ts / the Operator File — nothing invented.
const FAQS: { q: string; a: string; links: { label: string; href: string; external?: boolean }[] }[] = [
  {
    q: "What does Vishwesh build?",
    a: `AI systems and full-stack products, measured end to end: a fine-tuned tool-routing model (MCPilot), a vector index written from scratch (HNSWForge), a cited RAG service (RepoPrism), and more — see The Arcade above.`,
    links: [{ label: "See the builds ↑", href: "#builds" }],
  },
  {
    q: "Where is he based, and what is he studying?",
    a: "Navi Mumbai, India. Third-year B.E. in Computer Science (AI & ML) at Saraswati College of Engineering, expected 2028.",
    links: [{ label: "Operator file ↑", href: "#operator" }],
  },
  {
    q: "Is he open to internships?",
    a: site.openToInternships
      ? "Yes — he is seeking a Summer 2027 internship where rigorous evaluation and full-stack delivery matter. Use Send a Signal below."
      : "Not at the moment — links below still work for project questions.",
    links: [
      { label: "Send a signal ↑", href: "#contact" },
      { label: "Résumé ↓", href: site.resumeUrl },
    ],
  },
  {
    q: "Where is the code?",
    a: "Every project cards links to its GitHub repository, and the measured numbers in each game box come from those repos' own READMEs and eval harnesses.",
    links: [{ label: "GitHub ↗", href: site.githubUrl, external: true }],
  },
];

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const { collect, soundOn } = useSparks();
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;

  const toggle = (i: number) => {
    const next = open === i ? null : i;
    setOpen(next);
    if (next !== null) {
      collect(`faq-${i}`);
      sfx.ding(soundRef.current);
    }
  };

  return (
    <section id="faq" className="grain-paper art-paper relative section-pad text-[#15111F]" style={{ paddingTop: 120, paddingBottom: 120 }} aria-labelledby="faq-title">
      <div className="mx-auto max-w-[1200px] px-5">
        <div className="flex flex-wrap items-center gap-3">
          <DropTitle id="faq-title" className="font-[family-name:var(--font-pixelify)] text-[clamp(44px,5vw,96px)] leading-[0.95]">Questions</DropTitle>
        </div>
        <p className="mt-4 font-[family-name:var(--font-jetbrains)] text-[12px] uppercase tracking-[0.06em] text-[#15111F]/60">
          Tap a question — answers link straight to the proof
        </p>
        <div className="mt-8 space-y-4">
          {FAQS.map((f, i) => {
            const isOpen = open === i;
            return (
              <div
                key={f.q}
                className={`px-box bg-[#F3DFBC] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[10px_10px_0_#15111F] ${
                  isOpen ? "shadow-[8px_8px_0_#15111F]" : "shadow-[6px_6px_0_#15111F]"
                }`}
              >
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${i}`}
                    onClick={() => toggle(i)}
                    className="flex min-h-[44px] w-full items-center justify-between gap-4 text-left font-[family-name:var(--font-pixelify)] text-[20px] leading-tight"
                  >
                    <span className="flex items-center gap-3">
                      <span aria-hidden="true" className="border-[2px] border-[#15111F] bg-[#FFF7E6] px-1.5 py-0.5 font-[family-name:var(--font-jetbrains)] text-[11px] tracking-[0.06em]">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {f.q}
                    </span>
                    <span aria-hidden="true" className={`text-2xl transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}>▾</span>
                  </button>
                </h3>
                <div
                  id={`faq-panel-${i}`}
                  className={`grid transition-all duration-300 ease-out ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
                >
                  <div className="min-h-0 overflow-hidden">
                    <p className="mt-3 max-w-[46rem] leading-[1.65] text-[#15111F]/75">{f.a}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {f.links.map((l) => (
                        <a
                          key={l.label}
                          href={l.href}
                          {...(l.external ? { target: "_blank", rel: "noreferrer" } : {})}
                          className="inline-flex min-h-[36px] items-center border-[2px] border-[#15111F] bg-[#15111F] px-3 font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.06em] text-[#FFF7E6] shadow-[3px_3px_0_rgba(21,17,31,0.35)] transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
                        >
                          {l.label}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
