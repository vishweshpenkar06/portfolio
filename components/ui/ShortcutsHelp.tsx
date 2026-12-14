"use client";

import { useEffect, useState } from "react";

/** "?" keyboard shortcuts overlay (P26): power-user map, Esc/click closes. */
const ROWS: [string, string][] = [
  ["⌘K / Ctrl+K", "Command palette — search everything"],
  ["` (backtick)", "Open the terminal"],
  ["?", "This shortcuts card"],
  ["1–8", "Warp to sections (Start → Signal)"],
  ["← → / A D", "Walk Pip (hero pin & level)"],
  ["Space", "Jump (hero & level) · start run"],
  ["E / Enter", "Enter billboard doorway (hero)"],
  ["R", "Restart level run"],
  ["↑ ↓", "History in terminal · move in palette"],
  ["Tab", "Complete command in terminal"],
  ["Esc", "Close dialog / palette / terminal"],
  ["↑↑↓↓←→←→BA", "You know this one"],
];

export default function ShortcutsHelp() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA");
      if (e.key === "?" && !typing) {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[95] grid place-items-center bg-[#15111F]/70 p-4" onClick={() => setOpen(false)} role="presentation">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Keyboard shortcuts"
        className="px-box max-h-[86dvh] w-[min(480px,94vw)] overflow-y-auto bg-[#FFF7E6] p-6 text-[#15111F]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-[family-name:var(--font-pixelify)] text-[26px] leading-none">Keyboard shortcuts</h2>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close shortcuts" className="min-h-[40px] min-w-[40px] border-[3px] border-[#15111F] bg-[#FFF7E6] text-lg leading-none">✕</button>
        </div>
        <dl className="mt-5 space-y-2.5">
          {ROWS.map(([keys, what]) => (
            <div key={keys} className="flex items-baseline justify-between gap-4 border-b-2 border-dashed border-[#15111F]/25 pb-2">
              <dt><kbd className="border-2 border-[#15111F] bg-[#F3DFBC] px-2 py-0.5 font-[family-name:var(--font-jetbrains)] text-[12px]">{keys}</kbd></dt>
              <dd className="text-right text-[15px] text-[#15111F]/80">{what}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 font-[family-name:var(--font-hand)] text-[22px] text-[#15111F]/70" aria-hidden="true">mouse optional, keyboard welcome ↴</p>
      </div>
    </div>
  );
}
