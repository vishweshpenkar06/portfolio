"use client";

import { useEffect, useState } from "react";
import { useSparks } from "./SparkContext";
import { SPARK_TOTAL } from "@/content/site";

/**
 * Template-style intro card (P11): WORLD 1-1 panel, name, ticking spark digits.
 * Skippable (button / key / click), once per session, absent under reduced motion
 * or when animations are toggled off. Never blocks SSR content underneath.
 */
export default function BootScreen() {
  const [show, setShow] = useState(false);
  const [digits, setDigits] = useState(0);
  const { animationsOn } = useSparks();

  useEffect(() => {
    if (!animationsOn) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let seen = false;
    try {
      seen = sessionStorage.getItem("nb-booted") === "1";
      sessionStorage.setItem("nb-booted", "1");
    } catch { /* storage unavailable — still show once this load */ }
    if (seen) return;
    setShow(true);

    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / 1100);
      setDigits(Math.round(p * SPARK_TOTAL));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const doneTimer = window.setTimeout(() => setShow(false), 1700);

    const skip = () => setShow(false);
    window.addEventListener("keydown", skip);
    window.addEventListener("pointerdown", skip);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(doneTimer);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
    };
  }, [animationsOn]);

  if (!show) return null;
  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-[#0F1226]/97 p-4" role="dialog" aria-modal="true" aria-label="Intro">
      <div className="w-[min(520px,92vw)] border-[3px] border-[#FFF7E6]/70 bg-[#2A2142] p-8 text-center shadow-[10px_10px_0_#15111F]">
        <p className="font-[family-name:var(--font-jetbrains)] text-[13px] uppercase tracking-[0.2em] text-[#B9AEE6]">World 1-1 · Night Build</p>
        <p className="mt-4 font-[family-name:var(--font-pixelify)] text-[clamp(34px,7vw,52px)] leading-[0.95] text-[#FFF7E6]">VISHWESH PENKAR</p>
        <p className="mt-2 font-[family-name:var(--font-jetbrains)] text-[12px] uppercase tracking-[0.06em] text-[#B9AEE6]">Navi Mumbai · AI/ML Engineering</p>
        <p className="mt-6 font-[family-name:var(--font-pixelify)] text-[34px] leading-none text-[#F8CC47]" aria-hidden="true">
          ✦ {String(digits).padStart(2, "0")}
        </p>
        <p className="sr-only">Loading intro. Press any key or click to skip.</p>
        <button
          type="button"
          onClick={() => setShow(false)}
          className="mt-7 border-[3px] border-[#15111F] bg-[#F8CC47] px-6 py-2.5 font-[family-name:var(--font-pixelify)] text-[18px] text-[#15111F] shadow-[5px_5px_0_#15111F] transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
        >
          PRESS START ▸
        </button>
        <p className="mt-3 font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.06em] text-[#B9AEE6]/70">or press any key</p>
      </div>
    </div>
  );
}
