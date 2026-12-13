"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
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
};

const Ctx = createContext<SparkState | null>(null);

export function SparkProvider({ children }: { children: ReactNode }) {
  const [collected, setCollected] = useState<Set<string>>(new Set());
  const [soundOn, setSoundOn] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  // null = follow system prefers-reduced-motion; boolean = explicit toggle override.
  // Hydration-safe: server and first client render both start from animPref=null
  // with systemReduced=false; the media query is only read in an effect below,
  // so SSR HTML and the first client tree always match.
  const [animPref, setAnimPref] = useState<boolean | null>(null);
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

  const collect = useCallback(
    (id: string) => {
      setCollected((prev) => {
        if (prev.has(id)) return prev;
        const next = new Set(prev);
        next.add(id);
        if (next.size === SPARK_TOTAL) {
          queueMicrotask(() => showToast("Full power. Thanks for exploring."));
          window.dispatchEvent(new CustomEvent("nb-fireworks"));
        }
        return next;
      });
    },
    [showToast],
  );

  const value = useMemo<SparkState>(
    () => ({ count: collected.size, collected, collect, soundOn, setSoundOn, animationsOn, toggleAnimations, toast, showToast }),
    [collected, collect, soundOn, animationsOn, toggleAnimations, toast, showToast],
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
