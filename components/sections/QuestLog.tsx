"use client";

import { useState } from "react";
import { processSteps } from "@/content/site";
import { useSparks } from "@/components/ui/SparkContext";
import { sfx } from "@/game/sound";

const XP = [50, 150, 400, 250];

/** Template-style quest log: click a quest to complete it and earn its XP. */
export default function QuestLog() {
  const [done, setDone] = useState<boolean[]>([false, false, false, false]);
  const { showToast, soundOn } = useSparks();
  const xp = done.reduce((sum, d, i) => sum + (d ? XP[i] : 0), 0);
  const count = done.filter(Boolean).length;

  const toggle = (i: number) => {
    const next = [...done];
    next[i] = !next[i];
    setDone(next);
    const c = next.filter(Boolean).length;
    if (next[i]) sfx.quest(soundOn, true);
    else sfx.quest(soundOn, false);
    if (c === 4) {
      sfx.fanfare(soundOn);
      showToast("Quest log complete — that's how I build.");
    }
  };

  return (
    <div className="mt-10">
      <div className="flex flex-wrap items-center gap-4" aria-live="polite">
        <p className="font-[family-name:var(--font-pixelify)] text-[18px] text-[#FFF7E6]">
          Quest progress <span className="text-[#F8CC47]">{count}/4</span>
        </p>
        <div className="h-[18px] min-w-[180px] flex-1 border-[3px] border-[#FFF7E6]/70 bg-[#15111F] p-[3px]" role="progressbar" aria-valuenow={count} aria-valuemin={0} aria-valuemax={4} aria-label="Quests completed">
          <div className="h-full bg-[#74C48C] transition-[width] duration-500" style={{ width: `${(count / 4) * 100}%` }} />
        </div>
        <p className="font-[family-name:var(--font-pixelify)] text-[18px] text-[#F8CC47]">+{xp} XP</p>
      </div>
      <ol className="mt-6 space-y-3">
        {processSteps.map((s, i) => (
          <li key={s.title}>
            <button
              type="button"
              onClick={() => toggle(i)}
              aria-pressed={done[i]}
              className={`flex w-full items-center gap-4 border-[3px] p-4 text-left transition-all duration-200 hover:translate-x-1 md:p-5 ${done[i] ? "border-[#74C48C] bg-[#74C48C]/15" : "border-[#FFF7E6]/40 bg-[#15111F]/40 hover:border-[#FFF7E6]"}`}
            >
              <span key={done[i] ? "done" : "todo"} className={`grid h-11 w-11 shrink-0 place-items-center border-[3px] font-[family-name:var(--font-pixelify)] text-[16px] ${done[i] ? "stamp-pop border-[#74C48C] bg-[#74C48C] text-[#15111F]" : "border-[#FFF7E6]/60 text-[#FFF7E6]"}`} aria-hidden="true">
                {done[i] ? "✓" : i + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className={`block font-[family-name:var(--font-pixelify)] text-[22px] leading-tight text-[#FFF7E6] ${done[i] ? "line-through decoration-[#74C48C] decoration-[3px]" : ""}`}>
                  Quest {i + 1} · {s.title}
                </span>
                <span className="mt-0.5 block text-[15px] leading-[1.55] text-[#FFF7E6]/75">{s.text}</span>
              </span>
              <span className={`shrink-0 px-2.5 py-1 font-[family-name:var(--font-pixelify)] text-[14px] ${done[i] ? "bg-[#74C48C] text-[#15111F]" : "bg-[#F8CC47] text-[#15111F]"}`}>
                +{XP[i]} XP
              </span>
            </button>
          </li>
        ))}
      </ol>
      <p className="mt-4 font-[family-name:var(--font-jetbrains)] text-[12px] uppercase tracking-[0.06em] text-[#FFF7E6]/85">Click a quest to mark it done — same four steps, every project.</p>
    </div>
  );
}
