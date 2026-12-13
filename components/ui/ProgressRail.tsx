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
          className={`relative z-10 block h-[18px] w-[18px] border-[3px] ${i <= activeIdx ? "border-[#ffd166] bg-[#ffd166]" : "border-[#2f3670] bg-[#0f1226]"}`}
        />
      ))}
    </nav>
  );
}
