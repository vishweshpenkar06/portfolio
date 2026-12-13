"use client";

import { useEffect, useRef, useState } from "react";
import { featured, projects, sections, site, skillGroups } from "@/content/site";
import { useSparks } from "./SparkContext";
import { sfx } from "@/game/sound";

type Line = { id: number; text: string; kind: "in" | "out" | "err" };

const COMMANDS = ["help", "projects", "skills", "about", "contact", "email", "open", "goto", "play", "whoami", "ls", "clear", "exit", "sudo"];

function runCommand(raw: string, actions: { close: () => void; openProject: (slug: string) => void; goto: (hash: string) => void }): { lines: string[]; clear?: boolean } {
  const [cmd, ...args] = raw.trim().split(/\s+/);
  const arg = args.join(" ").toLowerCase();
  switch (cmd.toLowerCase()) {
    case "help":
      return { lines: ["commands:", "  projects          list the featured builds", "  skills            the toolbelt, grouped", "  about             who is behind the pixels", "  contact | email   how to reach Vishwesh", "  open <slug>       open a project game box", "  goto <section>    builds · play · about · kit · process · faq · notes · signal", "  play              jump to Sparks Run", "  whoami", "  sudo hire-me      try it", "  clear · exit"] };
    case "projects":
      return { lines: featured.map((p) => `  ${p.slug.padEnd(18)} ${p.pitch}`) };
    case "skills":
      return { lines: skillGroups.map((g) => `  ${g.title}: ${g.tools.join(", ")}`) };
    case "about":
      return { lines: [`${site.name} — AI/ML engineering student, Navi Mumbai.`, "Third-year B.E. CSE (AI & ML), Saraswati College of Engineering, expected 2028.", "Builds end to end, then measures whether it works."] };
    case "contact":
    case "email":
      return { lines: [`email: ${site.email}`, `github: ${site.githubUrl}`, `linkedin: ${site.linkedinUrl}`, "(also copied: email is on your clipboard)"] };
    case "open": {
      const p = projects.find((x) => x.slug === arg || x.name.toLowerCase() === arg);
      if (!p) return { lines: [`open: no project matching "${arg}" — try: projects`] };
      actions.openProject(p.slug);
      return { lines: [`opening ${p.name}…`] };
    }
    case "goto": {
      const s = sections.find((x) => x.id === arg || x.nav.toLowerCase() === arg);
      if (arg === "play") { actions.goto("#play"); return { lines: ["heading to Sparks Run…"] }; }
      if (!s) return { lines: [`goto: unknown section "${arg}"`] };
      actions.goto(`#${s.id}`);
      return { lines: [`heading to ${s.nav}…`] };
    }
    case "play":
      actions.goto("#play");
      return { lines: ["Sparks Run is above The Arcade. ← → run, Space jump. Bonk pigeons responsibly."] };
    case "whoami":
      return { lines: ["visitor@night-build — certified rooftop explorer (unverified)"] };
    case "ls":
      return { lines: [featured.map((p) => p.slug).join("  ")] };
    case "clear":
      return { lines: [], clear: true };
    case "exit":
      actions.close();
      return { lines: ["bye. the rooftops stay open."] };
    case "sudo":
      if (arg.includes("hire")) {
        actions.goto("#contact");
        return { lines: ["[sudo] permission granted. Taking you to Send a Signal…", "No payment processed. This is a portfolio, not a shop."] };
      }
      return { lines: ["sudo: simplicity is not negotiable here."] };
    case "vim":
    case "emacs":
    case "nano":
      return { lines: [`${cmd}: good news — exit works here. try 'exit'`] };
    case "":
      return { lines: [] };
    default:
      return { lines: [`${cmd}: command not found — try 'help'`] };
  }
}

let lineId = 0;

export default function Terminal() {
  const [open, setOpen] = useState(false);
  const [lines, setLines] = useState<Line[]>([
    { id: lineId++, kind: "out", text: "Night Build terminal — type 'help' to begin." },
  ]);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { showToast, soundOn } = useSparks();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA");
      if (e.key === "`" && !typing) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    const onToggle = () => setOpen((o) => !o);
    window.addEventListener("keydown", onKey);
    window.addEventListener("nb-terminal-toggle", onToggle);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("nb-terminal-toggle", onToggle);
    };
  }, []);

  useEffect(() => {
    if (open) inputRef.current?.focus();
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [open, lines]);

  if (!open) return null;

  const actions = {
    close: () => setOpen(false),
    openProject: (slug: string) => { window.location.assign(`${window.location.pathname}?build=${slug}#builds`); },
    goto: (hash: string) => { document.querySelector(hash)?.scrollIntoView({ behavior: "smooth", block: "start" }); },
  };

  const submit = (raw: string) => {
    const input = raw.trim();
    sfx.step(soundOn, true);
    if (input.startsWith("email") || input.startsWith("contact")) {
      navigator.clipboard?.writeText(site.email).then(() => showToast("Copied")).catch(() => showToast(site.email));
    }
    if (!input) return;
    setHistory((h) => [input, ...h]);
    setHistIdx(-1);
    const result = runCommand(input, actions);
    if (result.clear) {
      setLines([]);
    } else {
      setLines((ls) => [
        ...ls,
        { id: lineId++, kind: "in", text: `$ ${input}` },
        ...result.lines.map((text) => ({ id: lineId++, kind: "out" as const, text })),
      ]);
    }
    setValue("");
  };

  const onInputKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") { setOpen(false); return; }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length) { const ni = Math.min(history.length - 1, histIdx + 1); setHistIdx(ni); setValue(history[ni]); }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const ni = histIdx - 1;
      setHistIdx(ni);
      setValue(ni >= 0 ? history[ni] : "");
    } else if (e.key === "Tab") {
      e.preventDefault();
      const partial = value.trim().toLowerCase();
      if (!partial) return;
      const word = partial.split(/\s+/).pop() ?? "";
      const cmdMatch = COMMANDS.filter((c) => c.startsWith(word));
      const slugMatch = projects.map((p) => p.slug).filter((s) => s.startsWith(word));
      const candidates = [...cmdMatch, ...slugMatch];
      if (candidates.length === 1) {
        const parts = value.trim().split(/\s+/);
        parts[parts.length - 1] = candidates[0];
        setValue(parts.join(" "));
      } else if (candidates.length > 1) {
        setLines((ls) => [...ls, { id: lineId++, kind: "out", text: candidates.join("  ") }]);
      }
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label="Night Build terminal"
      className="fixed inset-x-0 bottom-0 z-[85] border-t-[3px] border-[#F8CC47] bg-[#0B0E24] text-[#B9F5D0] shadow-[0_-8px_0_rgba(21,17,31,0.55)]"
    >
      <div className="flex items-center justify-between border-b border-[#2F3670] px-4 py-2">
        <p className="font-[family-name:var(--font-jetbrains)] text-[12px] uppercase tracking-[0.08em] text-[#8ED2F2]">
          vishwesh@night-build:~ — ` to close
        </p>
        <button type="button" onClick={() => setOpen(false)} aria-label="Close terminal" className="min-h-[36px] min-w-[36px] border-2 border-[#2F3670] text-[#B9F5D0]">✕</button>
      </div>
      <div ref={scrollRef} className="h-[34dvh] space-y-1 overflow-y-auto px-4 py-3 font-[family-name:var(--font-jetbrains)] text-[13.5px] leading-[1.55]" aria-live="polite">
        {lines.map((l) => (
          <p key={l.id} className={l.kind === "in" ? "text-[#F8CC47]" : "text-[#B9F5D0]/90"}>{l.text}</p>
        ))}
        <form onSubmit={(e) => { e.preventDefault(); submit(value); }} className="flex items-center gap-2">
          <span className="text-[#F8CC47]" aria-hidden="true">$</span>
          <label htmlFor="terminal-input" className="sr-only">Terminal command</label>
          <input
            id="terminal-input"
            ref={inputRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onInputKey}
            className="min-w-0 flex-1 bg-transparent text-[#FFF7E6] caret-[#F8CC47] outline-none"
            placeholder="type 'help'…"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
          />
        </form>
      </div>
    </div>
  );
}
