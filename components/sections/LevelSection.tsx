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
          {([
            { id: "1", label: "World 1 · Sparks Run", color: "#FF9E7A", dark: true, blurb: "Dusk rooftops — learn the ropes, bonk pigeons, beat the gatekeeper (3 bonks)." },
            { id: "2", label: "World 2 · Neon District", color: "#FF2E88", dark: false, blurb: "Neon night — ride the lifts, fight the wind gusts, hunt the secret spark." },
            { id: "3", label: "World 3 · Block Party", color: "#57B24A", dark: true, blurb: "Daytime — bonk ?-blocks, smash bricks, finish at the flagpole." },
            { id: "daily", label: "World 4 · Daily Run", color: "#7AD3C3", dark: true, blurb: "Today's remix — new layout every day, same for everyone. Race the ghost!" },
          ] as const).map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={level === t.id}
              onClick={() => setLevel(t.id)}
              style={level === t.id ? { background: t.color } : undefined}
              className={`min-h-[44px] border-[3px] px-4 py-2 font-[family-name:var(--font-pixelify)] text-[16px] transition-all hover:-translate-y-0.5 ${level === t.id ? `border-[#15111F] shadow-[4px_4px_0_#15111F] ${t.dark ? "text-[#15111F]" : "text-white"}` : "border-[#FFF7E6]/60 bg-transparent text-[#FFF7E6] hover:border-[#FFF7E6]"}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <p className="mt-3 font-[family-name:var(--font-jetbrains)] text-[12px] uppercase tracking-[0.06em] text-[#B9AEE6]" aria-live="polite">
          {level === "1" && "World 1 · Dusk rooftops — learn the ropes, bonk pigeons, beat the gatekeeper (3 bonks)."}
          {level === "2" && "World 2 · Neon night — ride the lifts, fight the wind gusts, hunt the secret spark."}
          {level === "3" && "World 3 · Daytime — bonk ?-blocks, smash bricks, finish at the flagpole."}
          {level === "daily" && "World 4 · Today's remix — new layout every day, same for everyone. Race the ghost!"}
        </p>
        <div className="mt-6">
          <LevelMount levelId={level} />
        </div>
      </div>
    </section>
  );
}
