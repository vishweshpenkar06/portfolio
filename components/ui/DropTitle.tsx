"use client";

import { useEffect, useRef } from "react";

/** Section title letters drop in with 30ms stagger, once (spec §9). Reduced motion: CSS kills it. */
export default function DropTitle({
  id, children, className = "",
}: {
  id: string;
  children: string;
  className?: string;
}) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        el.classList.add("dropped");
        obs.disconnect();
      }
    }, { threshold: 0.4 });
    obs.observe(el);
    const fallback = window.setTimeout(() => el.classList.add("dropped"), 2500);
    return () => { obs.disconnect(); window.clearTimeout(fallback); };
  }, []);

  return (
    <h2 ref={ref} id={id} className={`drop-title ${className}`} aria-label={children}>
      <span aria-hidden="true">
        {children.split("").map((ch, i) => (
          <span key={i} className="drop-letter" style={{ animationDelay: `${i * 30}ms` }}>
            {ch === " " ? "\u00A0" : ch}
          </span>
        ))}
      </span>
    </h2>
  );
}
