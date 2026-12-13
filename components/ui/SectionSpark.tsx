"use client";

import { useSparks } from "./SparkContext";
import { sfx } from "@/game/sound";

/** Three collectible sparks beside each section title (spec §5): 6 hero + 18 here = 24. */
export default function SectionSparks({ sectionId }: { sectionId: string }) {
  const { collect, collected, soundOn } = useSparks();
  return (
    <span className="inline-flex items-center gap-1" role="group" aria-label={`${sectionId} sparks`}>
      {[0, 1, 2].map((i) => {
        const id = `${sectionId}-spark-${i}`;
        const done = collected.has(id);
        return (
          <button
            key={id}
            type="button"
            aria-label={done ? "Spark collected" : `Collect a spark in ${sectionId}`}
            aria-pressed={done}
            disabled={done}
            onClick={() => { collect(id); sfx.spark(soundOn); }}
            className={`min-h-[44px] min-w-[44px] text-[20px] leading-none transition-transform duration-150 ${done ? "text-[#2f3670] scale-90" : "text-[#ffd166] hover:scale-125"}`}
          >
            ✦
          </button>
        );
      })}
    </span>
  );
}
