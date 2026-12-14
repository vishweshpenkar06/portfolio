"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { SPARK_TOTAL } from "@/content/site";
import { setSchedulerEnabled } from "@/game/scheduler";

type SparkState = {
  count: number;
  collected: Set<string>;
  collect: (id: string) => void;
  soundOn: boolean;
  setSoundOn: (v: boolean) => void;
  /** Effective animation state: top-bar toggle overrides the system preference. */
  animationsOn: boolean;
  toggleAnimations: () => void;
  toast: string | null;
  showToast: (msg: string) => void;
  achievements: Set<string>;
  unlock: (id: string, label: string) => void;
  rainOn: boolean;
  toggleRain: () => void;
  ambientOn: boolean;
  toggleAmbient: () => void;
};

const Ctx = createContext<SparkState | null>(null);

export function SparkProvider({ children }: { children: ReactNode }) {
  const [collected, setCollected] = useState<Set<string>>(new Set());
  const [soundOn, setSoundOn] = useState(false);
  const soundRef = useRef(false);
  soundRef.current = soundOn;
  const [toast, setToast] = useState<string | null>(null);
  // null = follow system prefers-reduced-motion; boolean = explicit toggle override.
  // Hydration-safe: server and first client render both start from animPref=null
  // with systemReduced=false; the media query is only read in an effect below,
  // so SSR HTML and the first client tree always match.
  const [animPref, setAnimPref] = useState<boolean | null>(null);
  const [achievements, setAchievements] = useState<Set<string>>(new Set());
  const [rainOn, setRainOn] = useState(false);
  const [ambientOn, setAmbientOn] = useState(false);
  const toggleRain = useCallback(() => setRainOn((v) => !v), []);
  const toggleAmbient = useCallback(() => setAmbientOn((v) => !v), []);
  const [systemReduced, setSystemReduced] = useState(false);
  const animationsOn = animPref ?? !systemReduced;
  const toggleAnimations = useCallback(() => setAnimPref((p) => !(p ?? !systemReduced)), [systemReduced]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setSystemReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setSystemReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.animations = animationsOn ? "on" : "off";
    setSchedulerEnabled(animationsOn);
  }, [animationsOn]);


  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((t) => (t === msg ? null : t)), 3200);
  }, []);

  const unlock = useCallback((id: string, label: string) => {
    setAchievements((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      queueMicrotask(() => showToast(`Achievement unlocked — ${label}`));
      return next;
    });
  }, [showToast]);

  // Number-key warps (P40): 1–8 jump to sections (ignored while typing or with modifiers).
  useEffect(() => {
    const IDS = ["top", "builds", "side", "operator", "kit", "process", "faq", "contact"];
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      if (!/^[1-8]$/.test(e.key)) return;
      const id = IDS[Number(e.key) - 1];
      if (!id) return;
      const reducedNow = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      document.getElementById(id)?.scrollIntoView({ behavior: reducedNow ? "auto" : "smooth", block: "start" });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Konami code: ↑↑↓↓←→←→BA — fireworks + Bit victory flip (hero listens for nb-bitflip).
  useEffect(() => {
    const SEQ = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
    let idx = 0;
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      idx = k === SEQ[idx] ? idx + 1 : k === SEQ[0] ? 1 : 0;
      if (idx === SEQ.length) {
        idx = 0;
        unlock("konami", "Konami recruited");
        window.dispatchEvent(new CustomEvent("nb-fireworks"));
        window.dispatchEvent(new CustomEvent("nb-bitflip"));
        import("@/game/sound").then((m) => m.sfx.fanfare(soundRef.current));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [unlock]);

  const collect = useCallback(
    (id: string) => {
      setCollected((prev) => {
        if (prev.has(id)) return prev;
        const next = new Set(prev);
        next.add(id);
        if (next.size === 1) queueMicrotask(() => unlock("first-spark", "First spark"));
        if (next.size === SPARK_TOTAL) {
          queueMicrotask(() => showToast("Full power. Thanks for exploring."));
          window.dispatchEvent(new CustomEvent("nb-fireworks"));
        }
        return next;
      });
    },
    [showToast, unlock],
  );


  useEffect(() => {
    let cancelled = false;
    import("@/game/sound").then((m) => {
      if (cancelled) return;
      if (ambientOn && soundOn) m.sfx.startAmbient(true);
      else m.sfx.stopAmbient();
    });
    return () => { cancelled = true; };
  }, [ambientOn, soundOn]);

  // Pad progression: night→dawn root shift across the hero pin scroll (P31).
  useEffect(() => {
    if (!ambientOn || !soundOn) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const p = Math.min(1, window.scrollY / (window.innerHeight * 2.8));
        import("@/game/sound").then((m) => m.sfx.setPadShift(p));
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, [ambientOn, soundOn]);

  const value = useMemo<SparkState>(
    () => ({ count: collected.size, collected, collect, soundOn, setSoundOn, animationsOn, toggleAnimations, toast, showToast, achievements, unlock, rainOn, toggleRain, ambientOn, toggleAmbient }),
    [collected, collect, soundOn, animationsOn, toggleAnimations, toast, showToast, achievements, unlock, rainOn, toggleRain, ambientOn, toggleAmbient],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSparks() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useSparks must be used within SparkProvider");
  return ctx;
}

export function Toast() {
  const { toast } = useSparks();
  return (
    <div aria-live="polite" className="pointer-events-none fixed bottom-6 left-1/2 z-[90] -translate-x-1/2">
      {toast && (
        <p className="pixel-card px-5 py-3 font-[family-name:var(--font-jetbrains)] text-[13px] uppercase tracking-[0.06em] text-[#ffd166]">
          {toast}
        </p>
      )}
    </div>
  );
}
