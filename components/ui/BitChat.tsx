"use client";

import { useEffect, useRef, useState } from "react";
import { featured, skillGroups, site, sideQuests } from "@/content/site";
import { useSparks } from "./SparkContext";
import { sfx } from "@/game/sound";
import MiniBit from "./MiniBit";

type Msg = { from: "bit" | "you"; text: string };

const QUIPS = [
  "Beep. The rooftops are quiet tonight. Ask me about the builds.",
  "I walked this whole page so you don't have to scroll it alone.",
  "Sparks charged. Batteries nominal. Curiosity: unlimited.",
];

function answer(raw: string): string {
  const q = raw.toLowerCase();
  if (/(build|project|work|made|created)/.test(q))
    return `Eight featured builds: ${featured.map((p) => p.name).join(", ")}. Plus ${sideQuests.length} side quests. Open a cartridge below to play its game box.`;
  if (/(intern|job|hire|work with|opportunit)/.test(q))
    return site.openToInternships
      ? "Yes — I'm open to a Summer 2027 internship. The Send a Signal section at the bottom has my email and profiles."
      : "Not right now — but my email is open for project talk. Signal section, bottom of the page.";
  if (/(code|github|repo|source)/.test(q))
    return `Everything lives on GitHub: ${site.githubUrl} — every cartridge and party card links straight to its repo.`;
  if (/(skill|tool|stack|language|tech)/.test(q))
    return `My kit: ${skillGroups.map((g) => `${g.title} (${g.tools.slice(0, 3).join(", ")}…)`).join(" · ")}. The Toolbelt section maps each tool to the projects that used it.`;
  if (/(who|about|vishwesh|study|college)/.test(q))
    return `I'm Pip, the plumber who keeps this portfolio running. The operator is ${site.name}: third-year B.E. Computer Science (AI & ML) at Saraswati College of Engineering, Navi Mumbai, expected 2028.`;
  if (/(contact|email|reach|talk|signal)/.test(q))
    return `Send a signal at the bottom of the page — email is ${site.email}. There's a copy button, and a little form that opens your mail app.`;
  if (/(spark|game|level|play|run)/.test(q))
    return `Sparks Run, just above The Arcade: run with ← →, jump with Space, bonk pigeons, reach the sunrise gate. The 24-spark counter up top is site-wide.`;
  if (/(hello|hi|hey)/.test(q))
    return "Hey! Rooftop radio here. Ask me about builds, skills, internships — or just scroll and watch me walk.";
  return QUIPS[Math.floor(Math.random() * QUIPS.length)];
}

const CHIPS = ["What have you built?", "Open to internships?", "Where's the code?", "Who are you?", "Skills?"];

function Typewriter({ text, playSound }: { text: string; playSound: boolean }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    setN(0);
    const step = Math.max(1, Math.ceil(text.length / 40));
    const timer = window.setInterval(() => {
      setN((v) => {
        if (v >= text.length) {
          window.clearInterval(timer);
          return v;
        }
        return Math.min(text.length, v + step);
      });
    }, 24);
    return () => window.clearInterval(timer);
  }, [text]);
  void playSound;
  return <>{text.slice(0, n)}{n < text.length ? "▊" : ""}</>;
}

export default function BitChat() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    { from: "bit", text: "Rooftop radio here. Scroll walks me across the rooftops — ask me anything about the builds." },
  ]);
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { soundOn } = useSparks();

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, open]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const send = (raw: string) => {
    const text = raw.trim();
    if (!text) return;
    sfx.open(soundOn);
    setMsgs((m) => [...m, { from: "you", text }]);
    setDraft("");
    window.setTimeout(() => {
      sfx.step(soundOn, true);
      setMsgs((m) => [...m, { from: "bit", text: answer(text) }]);
    }, 420);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="Chat with Pip, the plumber"
        className="fixed bottom-4 right-4 z-[70] grid h-14 w-14 place-items-center border-[3px] border-[#15111F] bg-[#2A2142] shadow-[4px_4px_0_#15111F] transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
      >
        <MiniBit className="[image-rendering:pixelated]" />
        <span className="sr-only">Chat with Bit</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label="Pip walkie-talkie chat"
          className="px-box fixed bottom-[84px] right-4 z-[70] flex max-h-[70dvh] w-[min(360px,92vw)] flex-col bg-[#FFF7E6] text-[#15111F]"
        >
          <div className="flex items-center justify-between border-b-[3px] border-[#15111F] bg-[#2A2142] px-4 py-2.5">
            <p className="font-[family-name:var(--font-pixelify)] text-[17px] text-[#FFF7E6]">BIT · ROOFTOP RADIO</p>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="min-h-[36px] min-w-[36px] border-[3px] border-[#15111F] bg-[#FFF7E6] text-[#15111F]">✕</button>
          </div>
          <div ref={scrollRef} className="min-h-[180px] flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
            {msgs.map((m, i) =>
              m.from === "bit" ? (
                <div key={i} className="flex items-end gap-2">
                  <span className="grid h-9 w-9 shrink-0 place-items-center border-2 border-[#15111F] bg-[#2A2142] [&>canvas]:h-7 [&>canvas]:w-7" aria-hidden="true">
                    <MiniBit className="[image-rendering:pixelated]" />
                  </span>
                  <p className="max-w-[78%] border-2 border-[#15111F] bg-white px-3 py-2 text-[14px] leading-[1.5]">
                    {i === msgs.length - 1 ? <Typewriter text={m.text} playSound={soundOn} /> : m.text}
                  </p>
                </div>
              ) : (
                <div key={i} className="flex justify-end">
                  <p className="max-w-[78%] border-2 border-[#15111F] bg-[#F8CC47] px-3 py-2 text-[14px] leading-[1.5]">{m.text}</p>
                </div>
              ),
            )}
          </div>
          <div className="flex flex-wrap gap-1.5 border-t-[3px] border-[#15111F] bg-[#F3DFBC] px-3 py-2">
            {CHIPS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => send(c)}
                className="min-h-[36px] border-2 border-[#15111F] bg-[#FFF7E6] px-2.5 py-1 font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.04em] text-[#15111F] transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
              >
                {c}
              </button>
            ))}
          </div>
          <form
            className="flex gap-2 border-t-[3px] border-[#15111F] p-3"
            onSubmit={(e) => { e.preventDefault(); send(draft); }}
          >
            <label htmlFor="bit-chat-input" className="sr-only">Ask Pip a question</label>
            <input
              id="bit-chat-input"
              ref={inputRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ask Pip anything…"
              className="min-w-0 flex-1 border-[3px] border-[#15111F] bg-white px-3 py-2 text-[15px] text-[#15111F] placeholder:text-[#15111F]/45"
              maxLength={140}
            />
            <button type="submit" className="shrink-0 border-[3px] border-[#15111F] bg-[#15111F] px-4 font-[family-name:var(--font-pixelify)] text-[15px] text-[#FFF7E6]">
              SEND
            </button>
          </form>
        </div>
      )}
    </>
  );
}
