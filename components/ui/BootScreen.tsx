"use client";

import { useEffect, useState } from "react";
import { useSparks } from "./SparkContext";

/** Max ~1.2s boot overlay; skippable; once per session; absent under reduced motion. */
export default function BootScreen() {
  const [show, setShow] = useState(false);
  const [typed, setTyped] = useState("");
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

    const line = "> booting night_build...";
    let i = 0;
    const typeTimer = window.setInterval(() => {
      i++;
      setTyped(line.slice(0, i));
      if (i >= line.length) window.clearInterval(typeTimer);
    }, 34);
    const doneTimer = window.setTimeout(() => setShow(false), 1150);

    const skip = () => setShow(false);
    window.addEventListener("keydown", skip);
    window.addEventListener("pointerdown", skip);
    return () => {
      window.clearInterval(typeTimer);
      window.clearTimeout(doneTimer);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
    };
  }, [animationsOn]);

  if (!show) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black" aria-hidden="true">
      <p className="font-[family-name:var(--font-jetbrains)] text-[15px] text-[#4ade9a]">
        {typed}
        <span className="boot-caret">▊</span>
      </p>
    </div>
  );
}
