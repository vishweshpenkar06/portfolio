"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { featured } from "@/content/site";
import { useSparks } from "@/components/ui/SparkContext";

const CANDIDATES = ["Python", "Java", "TypeScript", "Next.js", "PostgreSQL", "QLoRA", "RAG", "Docker", "Prisma", "JavaScript"];
const COLORS = ["#F29B38", "#74C48C", "#8ED2F2", "#B9AEE6", "#E14B3B"];
const SEGMENTS = 20;

/** Template-style segmented bars driven by REAL featured-project tag counts (P34). */
export default function SkillBars() {
  const ref = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const { animationsOn } = useSparks();

  const rows = useMemo(() => {
    const counted = CANDIDATES.map((skill) => ({
      skill,
      count: featured.filter((p) => p.tags.some((t) => t.toLowerCase() === skill.toLowerCase())).length,
    })).filter((r) => r.count > 0);
    counted.sort((a, b) => b.count - a.count);
    return counted.slice(0, 5);
  }, []);
  const max = rows[0]?.count ?? 1;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!animationsOn || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setProgress(1);
      return;
    }
    let raf = 0;
    const obs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      obs.disconnect();
      const t0 = performance.now();
      const loop = (now: number) => {
        const p = Math.min(1, (now - t0) / 1100);
        setProgress(1 - Math.pow(1 - p, 3));
        if (p < 1) raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }, { threshold: 0.3 });
    obs.observe(el);
    return () => { obs.disconnect(); cancelAnimationFrame(raf); };
  }, [animationsOn]);

  return (
    <div ref={ref} className="mt-10 space-y-5" aria-label="Skills by featured project count">
      {rows.map((r, i) => {
        const filled = Math.round((r.count / max) * SEGMENTS * progress);
        return (
          <div key={r.skill}>
            <div className="flex items-baseline justify-between">
              <p className="font-[family-name:var(--font-jetbrains)] text-[12px] uppercase tracking-[0.08em] text-[#15111F]/80">{r.skill}</p>
              <p className="font-[family-name:var(--font-pixelify)] text-[17px] leading-none text-[#15111F]" aria-label={`${r.count} featured builds`}>
                <span aria-hidden="true">{r.count}</span><span className="sr-only"> featured builds</span>
              </p>
            </div>
            <div className="mt-1.5 flex gap-[3px]" aria-hidden="true">
              {Array.from({ length: SEGMENTS }).map((_, si) => (
                <span
                  key={si}
                  className="h-3.5 flex-1 border-2 border-[#15111F]"
                  style={{ background: si < filled ? COLORS[i % COLORS.length] : "#15111F1F" }}
                />
              ))}
            </div>
          </div>
        );
      })}
      <p className="font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.06em] text-[#15111F]/70">
        Segments = featured builds using each skill (count at right)
      </p>
    </div>
  );
}
