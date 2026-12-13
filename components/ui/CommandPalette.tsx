"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { featured, projects, sections, site } from "@/content/site";
import { useSparks } from "./SparkContext";
import { sfx } from "@/game/sound";

type Item = { id: string; label: string; hint: string; run: () => void };

/** ⌘K navigator (P19): fuzzy-search sections, projects and actions; ↑↓ + Enter, Esc closes. */
export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [sel, setSel] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const { showToast, toggleAnimations, animationsOn, setSoundOn, soundOn } = useSparks();

  const go = (hash: string) => {
    document.querySelector(hash)?.scrollIntoView({ behavior: animationsOn ? "smooth" : "auto", block: "start" });
  };

  const items = useMemo<Item[]>(() => {
    const list: Item[] = [];
    for (const s of sections) {
      if (s.id === "top") continue;
      list.push({ id: `sec-${s.id}`, label: `Go to ${s.nav}`, hint: "Section", run: () => go(`#${s.id}`) });
    }
    list.push({ id: "sec-play", label: "Play Sparks Run", hint: "Level", run: () => go("#play") });
    for (const p of featured) {
      list.push({
        id: `proj-${p.slug}`,
        label: `Open ${p.name}`,
        hint: p.tags.slice(0, 2).join(" · "),
        run: () => { window.location.assign(`${window.location.pathname}?build=${p.slug}#builds`); },
      });
    }
    for (const p of projects.filter((x) => x.tier === "side")) {
      list.push({ id: `side-${p.slug}`, label: `${p.name} on GitHub`, hint: "Side quest", run: () => { window.open(p.repoUrl, "_blank", "noopener"); } });
    }
    list.push({
      id: "act-email",
      label: "Copy email address",
      hint: site.email,
      run: async () => {
        try { await navigator.clipboard.writeText(site.email); showToast("Copied"); }
        catch { showToast(`Email: ${site.email}`); }
      },
    });
    list.push({ id: "act-anim", label: `Animations: ${animationsOn ? "on" : "off"}`, hint: "Toggle", run: () => toggleAnimations() });
    list.push({ id: "act-sound", label: `Sound: ${soundOn ? "on" : "off"}`, hint: "Toggle", run: () => setSoundOn(!soundOn) });
    list.push({ id: "act-resume", label: "Résumé (PDF)", hint: "Open", run: () => { window.open(site.resumeUrl, "_blank", "noopener"); } });
    list.push({ id: "act-github", label: "GitHub profile", hint: "Open", run: () => { window.open(site.githubUrl, "_blank", "noopener"); } });
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animationsOn, soundOn]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    const scored = items
      .map((it) => {
        const hay = `${it.label} ${it.hint}`.toLowerCase();
        let score = -1;
        if (hay === q) score = 100;
        else if (hay.startsWith(q)) score = 60;
        else if (hay.includes(q)) score = 40;
        else {
          // subsequence fuzzy
          let qi = 0;
          for (const ch of hay) if (ch === q[qi]) qi++;
          score = qi === q.length ? 10 : -1;
        }
        return { it, score };
      })
      .filter((x) => x.score >= 0)
      .sort((a, b) => b.score - a.score);
    return scored.map((x) => x.it);
  }, [items, query]);

  useEffect(() => { setSel(0); }, [query, open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const close = () => { setOpen(false); setQuery(""); };

  const onInputKeys = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { close(); return; }
    if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(filtered.length - 1, s + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
    else if (e.key === "Enter") {
      e.preventDefault();
      const it = filtered[sel];
      if (it) { close(); sfx.open(soundOn); it.run(); }
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] bg-[#15111F]/60 p-4" onClick={close} role="presentation">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="px-box mx-auto mt-[12vh] w-[min(560px,94vw)] bg-[#FFF7E6] text-[#15111F]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b-[3px] border-[#15111F] px-4 py-3">
          <span aria-hidden="true" className="font-[family-name:var(--font-pixelify)] text-[18px] text-[#1E5B3E]">⌘K</span>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onInputKeys}
            placeholder="Search builds, sections, actions…"
            aria-label="Search commands"
            className="min-w-0 flex-1 bg-transparent text-[17px] text-[#15111F] outline-none placeholder:text-[#15111F]/45"
          />
          <kbd className="border-2 border-[#15111F] px-1.5 py-0.5 font-[family-name:var(--font-jetbrains)] text-[11px]">ESC</kbd>
        </div>
        <ul className="max-h-[46dvh] overflow-y-auto p-2" role="listbox" aria-activedescendant={filtered[sel]?.id}>
          {filtered.length === 0 && (
            <li className="px-3 py-6 text-center text-[#15111F]/80">No matches — try “mcpilot” or “signal”.</li>
          )}
          {filtered.map((it, i) => (
            <li key={it.id} id={it.id}>
              <button
                type="button"
                role="option"
                aria-selected={i === sel}
                onMouseEnter={() => setSel(i)}
                onClick={() => { close(); it.run(); }}
                className={`flex min-h-[44px] w-full items-center justify-between gap-3 px-3 py-2 text-left ${i === sel ? "bg-[#15111F] text-[#FFF7E6]" : "text-[#15111F]"}`}
              >
                <span className="font-[family-name:var(--font-pixelify)] text-[16px]">{it.label}</span>
                <span className={`font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.05em] ${i === sel ? "text-[#F8CC47]" : "text-[#15111F]/80"}`}>{it.hint}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="border-t-[3px] border-[#15111F] bg-[#F3DFBC] px-4 py-2 font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.06em] text-[#15111F]/80">
          ↑↓ move · ↵ open · esc close
        </p>
      </div>
    </div>
  );
}
