"use client";

import { useState } from "react";
import DropTitle from "@/components/ui/DropTitle";
import LevelMount from "@/components/game/LevelMount";

export default function LevelSection() {
  const [level, setLevel] = useState<"1" | "2" | "3" | "daily">("1");
  return (
    <section id="play" className="dither-dark relative bg-[#2A2142] py-[120px] text-[#FFF7E6]" aria-labelledby="play-title">
      <div className="mx-auto max-w-[1200px] px-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <DropTitle id="play-title" className="font-[family-name:var(--font-pixelify)] text-[clamp(44px,5vw,96px)] leading-[0.95]">Sparks Run</DropTitle>
            <p className="mt-4 max-w-[36rem] leading-[1.65] text-[#B9AEE6]">
              A playable rooftop sprint. Grab the sparks, bonk the pigeons, mind the steam, reach the sunrise gate.
            </p>
          </div>
          <p className="rotate-[-2deg] font-[family-name:var(--font-hand)] text-[26px] leading-tight text-[#F8CC47]" aria-hidden="true">
            yes, it's actually playable ↴
          </p>
        </div>
        <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Choose level">
          {([["1", "World 1 · Sparks Run"], ["2", "World 2 · Neon District"], ["3", "World 3 · Block Party"], ["daily", "Daily Run · today"]] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={level === id}
              onClick={() => setLevel(id)}
              className={`min-h-[44px] border-[3px] px-4 py-2 font-[family-name:var(--font-pixelify)] text-[16px] transition-colors ${level === id ? "border-[#15111F] bg-[#F8CC47] text-[#15111F] shadow-[4px_4px_0_#15111F]" : "border-[#FFF7E6]/60 bg-transparent text-[#FFF7E6] hover:border-[#FFF7E6]"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="mt-6">
          <LevelMount levelId={level} />
        </div>
      </div>
    </section>
  );
}
