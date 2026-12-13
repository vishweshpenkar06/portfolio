"use client";

import { useEffect } from "react";
import { useSparks } from "./SparkContext";

/** Observes [data-reveal] once and adds .in — content stays visible without JS (see globals.css). */
export default function Reveal() {
  const { animationsOn } = useSparks();
  useEffect(() => {
    if (!animationsOn) {
      // Toggling off mid-page: disarm hiding and reveal everything immediately.
      document.documentElement.classList.remove("reveal-armed");
      document.querySelectorAll("[data-reveal],[data-slide-left]").forEach((el) => el.classList.add("in"));
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.documentElement.classList.add("reveal-armed");
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            obs.unobserve(e.target);
          }
        }
      },
      { threshold: 0.12 },
    );
    els.forEach((el) => obs.observe(el));
    const stations = Array.from(document.querySelectorAll<HTMLElement>("[data-process-station]"));
    const stationObs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("lit");
            stationObs.unobserve(e.target);
          }
        }
      },
      { threshold: 0.4 },
    );
    stations.forEach((el) => stationObs.observe(el));
    return () => { obs.disconnect(); stationObs.disconnect(); };
  }, [animationsOn]);
  return null;
}
