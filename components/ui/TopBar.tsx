"use client";

import { useEffect, useRef, useState } from "react";
import { sections, site, SPARK_TOTAL } from "@/content/site";
import { useSparks } from "./SparkContext";

export function useActiveSection() {
  const [active, setActive] = useState("top");
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    for (const s of sections) {
      const el = document.getElementById(s.id);
      if (el) obs.observe(el);
    }
    return () => obs.disconnect();
  }, []);
  return active;
}

export default function TopBar() {
  const { count, soundOn, setSoundOn, animationsOn, toggleAnimations } = useSparks();
  const active = useActiveSection();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const panel = menuRef.current;
    const focusables = () =>
      panel ? Array.from(panel.querySelectorAll<HTMLElement>("a,button")) : [];
    focusables()[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
      if (e.key === "Tab") {
        const f = focusables();
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 h-16 border-b-[3px] border-[#15111F] transition-all duration-200 ${scrolled ? "bg-[#2A2142] shadow-[0_4px_0_rgba(7,9,26,0.45)]" : "bg-[#2A2142]/85"}`}
      
      >
        <div className="mx-auto flex h-full max-w-[1200px] items-center gap-4 px-5">
          <a href="#top" className="font-[family-name:var(--font-pixelify)] text-[#ffd166] min-h-[44px] inline-flex items-center" aria-label="VP — back to top">VP</a>
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-5">
            {sections.slice(1).map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                aria-current={active === s.id ? "true" : undefined}
                className={`min-h-[44px] inline-flex items-center whitespace-nowrap border-b-[3px] transition-colors hover:text-[#f2f0ff] ${active === s.id ? "border-[#ffd166] text-[#f2f0ff]" : "border-transparent text-[#b9b6d6]"}`}
              >
                {s.nav}
              </a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <span key={count} className={`counter-bump font-[family-name:var(--font-jetbrains)] text-[13px] uppercase tracking-[0.06em] text-[#ffd166] ${count > 0 ? "counter-bump" : ""}`} aria-label={`Sparks collected ${count} of ${SPARK_TOTAL}`}>
              ✦ {String(count).padStart(2, "0")}/{SPARK_TOTAL}
            </span>
            <button
              type="button"
              onClick={() => setSoundOn(!soundOn)}
              aria-pressed={soundOn}
              aria-label={`♪ ${soundOn ? "ON" : "OFF"} — toggle sound effects`}
              className="inline-flex min-h-[44px] items-center whitespace-nowrap border-[3px] border-[#2f3670] bg-[#1b2045] px-3 font-[family-name:var(--font-jetbrains)] text-[13px] text-[#5cc8ff] transition-all hover:border-[#ffd166] hover:bg-[#232a5e] active:translate-y-[2px]" title="Sound effects"
            >
              {soundOn ? "♪ ON" : "♪ OFF"}
            </button>
            <button
              type="button"
              onClick={toggleAnimations}
              aria-pressed={animationsOn}
              aria-label={`Anim: ${animationsOn ? "on" : "off"} — toggle animations`}
              className="hidden lg:inline-flex min-h-[44px] items-center whitespace-nowrap border-[3px] border-[#2F3670] bg-[#1B2045] px-3 font-[family-name:var(--font-jetbrains)] text-[12px] uppercase tracking-[0.06em] text-[#5CC8FF] transition-all hover:border-[#ffd166] hover:bg-[#232a5e] active:translate-y-[2px]"
            >
              Anim: {animationsOn ? "on" : "off"}
            </button>
            <button
              type="button"
              aria-label="Open terminal"
              title="Terminal (`)"
              onClick={() => window.dispatchEvent(new Event("nb-terminal-toggle"))}
              className="hidden sm:inline-flex min-h-[44px] items-center whitespace-nowrap border-[3px] border-[#2F3670] bg-[#1B2045] px-3 font-[family-name:var(--font-jetbrains)] text-[13px] text-[#5CC8FF] transition-all hover:border-[#ffd166] hover:bg-[#232a5e] active:translate-y-[2px]"
            >
              &gt;_
            </button>
            <button
              type="button"
              aria-label="Open command palette"
              onClick={() => window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true }))}
              className="hidden sm:inline-flex min-h-[44px] items-center whitespace-nowrap border-[3px] border-[#2F3670] bg-[#1B2045] px-3 font-[family-name:var(--font-jetbrains)] text-[12px] text-[#5CC8FF] transition-all hover:border-[#ffd166] hover:bg-[#232a5e] active:translate-y-[2px]"
            >
              ⌘K
            </button>
            <a href={`mailto:${site.email}`} aria-label="Email Vishwesh" title="Email" className="hidden xl:inline-flex min-h-[44px] min-w-[44px] items-center justify-center border-[3px] border-[#2F3670] bg-[#1B2045] px-2 font-[family-name:var(--font-jetbrains)] text-[13px] text-[#5CC8FF] transition-all hover:border-[#ffd166] hover:bg-[#232a5e] active:translate-y-[2px]">✉</a>
            <a href={site.githubUrl} target="_blank" rel="noreferrer" aria-label="GitHub profile" title="GitHub" className="hidden xl:inline-flex min-h-[44px] min-w-[44px] items-center justify-center border-[3px] border-[#2F3670] bg-[#1B2045] px-2 font-[family-name:var(--font-jetbrains)] text-[12px] text-[#5CC8FF] transition-all hover:border-[#ffd166] hover:bg-[#232a5e] active:translate-y-[2px]">GH</a>
            <a href={site.linkedinUrl} target="_blank" rel="noreferrer" aria-label="LinkedIn profile" title="LinkedIn" className="hidden xl:inline-flex min-h-[44px] min-w-[44px] items-center justify-center border-[3px] border-[#2F3670] bg-[#1B2045] px-2 font-[family-name:var(--font-jetbrains)] text-[12px] text-[#5CC8FF] transition-all hover:border-[#ffd166] hover:bg-[#232a5e] active:translate-y-[2px]">IN</a>
            <a href={site.resumeUrl} target="_blank" rel="noreferrer" className="btn-pixel hidden sm:inline-flex !min-h-[44px]">
              Resume ↓
            </a>
            <button
              ref={triggerRef}
              type="button"
              className="lg:hidden inline-flex min-h-[44px] items-center whitespace-nowrap border-[3px] border-[#2F3670] bg-[#1B2045] px-3 text-[#F2F0FF] font-[family-name:var(--font-jetbrains)] text-[13px] uppercase transition-all hover:border-[#ffd166] active:translate-y-[2px]"
              aria-expanded={menuOpen}
              aria-controls="pause-menu"
              onClick={() => setMenuOpen(true)}
            >
              Menu
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div id="pause-menu" ref={menuRef} role="dialog" aria-modal="true" aria-label="Paused menu" className="fixed inset-0 z-[80] flex flex-col bg-[#0f1226] p-6 lg:hidden">
          <p className="font-[family-name:var(--font-pixelify)] text-[28px] text-[#ffd166]">PAUSED</p>
          <nav aria-label="Mobile" className="mt-8 flex flex-col gap-2">
            {sections.map((s) => (
              <a key={s.id} href={`#${s.id}`} onClick={() => setMenuOpen(false)} className="min-h-[52px] flex items-center border-b-[3px] border-[#2f3670] text-[20px]">
                ▸ {s.nav}
              </a>
            ))}
            <a href={site.resumeUrl} target="_blank" rel="noreferrer" onClick={() => setMenuOpen(false)} className="min-h-[52px] flex items-center border-b-[3px] border-[#2f3670] text-[20px] text-[#5cc8ff]">▸ Resume ↓</a>
            <div className="mt-4 flex gap-2">
              <a href={`mailto:${site.email}`} className="inline-flex min-h-[44px] flex-1 items-center justify-center border-[3px] border-[#2F3670] bg-[#1B2045] px-3 font-[family-name:var(--font-jetbrains)] text-[12px] uppercase text-[#5CC8FF]">✉ Email</a>
              <a href={site.githubUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-[44px] flex-1 items-center justify-center border-[3px] border-[#2F3670] bg-[#1B2045] px-3 font-[family-name:var(--font-jetbrains)] text-[12px] uppercase text-[#5CC8FF]">GitHub</a>
              <a href={site.linkedinUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-[44px] flex-1 items-center justify-center border-[3px] border-[#2F3670] bg-[#1B2045] px-3 font-[family-name:var(--font-jetbrains)] text-[12px] uppercase text-[#5CC8FF]">LinkedIn</a>
            </div>
          </nav>
          <button type="button" onClick={() => { setMenuOpen(false); triggerRef.current?.focus(); }} className="btn-pixel mt-auto justify-center">Back to site ✕</button>
        </div>
      )}
    </>
  );
}
