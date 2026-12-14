"use client";

import { sections } from "@/content/site";
import { useActiveSection } from "./TopBar";

export default function ProgressRail() {
  const active = useActiveSection();
  const activeIdx = Math.max(0, sections.findIndex((s) => s.id === active));
  return (
    <nav aria-label="Section progress" className="fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 lg:flex flex-col items-center gap-3">
      <span className="absolute right-[9px] top-0 bottom-0 w-[3px] bg-[#2f3670]" aria-hidden="true" />
      {sections.map((s, i) => (
        <a
          key={s.id}
          href={`#${s.id}`}
          aria-label={`Go to ${s.nav}`}
          aria-current={i === activeIdx ? "true" : undefined}
          className={`group relative z-10 block h-[20px] w-[18px] rounded-t-[9px] border-[3px] transition-transform hover:scale-125 ${i <= activeIdx ? "border-[#F8CC47] bg-[#F8CC47]" : "border-[#2F3670] bg-[#0F1226]"}`}
        >
          <span className={`pointer-events-none absolute right-full top-1/2 mr-2 -translate-y-1/2 whitespace-nowrap border-2 border-[#15111F] px-1.5 py-0.5 font-[family-name:var(--font-pixelify)] text-[11px] ${i === activeIdx ? "bg-[#FFF7E6] text-[#15111F] opacity-100" : "bg-[#FFF7E6] text-[#15111F] opacity-0 transition-opacity group-hover:opacity-100"}`}>
            {s.nav}
          </span>
        </a>
      ))}
    </nav>
  );
}
