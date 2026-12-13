"use client";

import { useEffect, useRef, useState } from "react";

/** Template-style stat counters: big pixel numbers count up when seen. All values from content/site.ts facts. */
const STATS = [
  { value: 8, suffix: "", label: "Featured builds" },
  { value: 500, suffix: "", label: "Locked eval cases (MCPilot)" },
  { value: 353, suffix: "K+", label: "Cutoff rows (CampusScope)" },
  { value: 6, suffix: "", label: "Side quests shipped" },
];

export default function StatCounters() {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(true);
      return;
    }
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setShown(true);
        obs.disconnect();
      }
    }, { threshold: 0.35 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={ref} className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
      {STATS.map((s, i) => (
        <div key={s.label} className="px-box bg-[#FFF7E6] p-4 text-center" data-reveal style={{ transitionDelay: `${i * 90}ms` }}>
          <CountUp value={s.value} suffix={s.suffix} active={shown} />
          <p className="mt-1 font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.06em] text-[#15111F]/65">{s.label}</p>
        </div>
      ))}
    </div>
  );
}

function CountUp({ value, suffix, active }: { value: number; suffix: string; active: boolean }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!active) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(value);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const dur = 1300;
    const loop = (now: number) => {
      const p = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setN(Math.round(value * eased));
      if (p < 1) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [active, value]);
  return (
    <p className="font-[family-name:var(--font-pixelify)] text-[clamp(30px,4vw,48px)] leading-none text-[#15111F]">
      <span className="sr-only">{value}{suffix}</span>
      <span aria-hidden="true">{n}{suffix}</span>
    </p>
  );
}
