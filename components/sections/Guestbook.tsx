"use client";

import { useEffect, useState } from "react";
import DropTitle from "@/components/ui/DropTitle";
import { useSparks } from "@/components/ui/SparkContext";
import { sfx } from "@/game/sound";

type Note = { id: number; name: string; msg: string; color: string; dateLabel: string };

const COLORS = ["#74C48C", "#8ED2F2", "#F8CC47", "#F29B38", "#B9AEE6", "#E14B3B"];
const KEY = "nb-guestbook-v1";
const SEEDS: Note[] = [
  { id: 1, name: "Vishwesh", msg: "Built Bit. He walks the divider now — try not to chase him.", color: COLORS[0], dateLabel: "Dec 2026" },
  { id: 2, name: "Bit", msg: "Beep. Measured twice, shipped once.", color: COLORS[2], dateLabel: "Dec 2026" },
];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fmtDate = (ts: number) => {
  const d = new Date(ts);
  return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};

export default function Guestbook() {
  const [notes, setNotes] = useState<Note[]>(SEEDS);
  const [loaded, setLoaded] = useState(false);
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");
  const [color, setColor] = useState(COLORS[2]);
  const { showToast, soundOn } = useSparks();

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setNotes(JSON.parse(raw) as Note[]);
    } catch { /* private mode — seeds stay */ }
    setLoaded(true);
  }, []);

  const persist = (next: Note[]) => {
    setNotes(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const n = name.trim() || "Anonymous";
    const m = msg.trim();
    if (!m) return;
    persist([{ id: Date.now(), name: n.slice(0, 24), msg: m.slice(0, 180), color, dateLabel: fmtDate(Date.now()) }, ...notes]);
    setMsg("");
    sfx.quest(soundOn, true);
    showToast("Note pinned to the rooftop board");
  };

  const remove = (id: number) => {
    persist(notes.filter((n) => n.id !== id));
    sfx.quest(soundOn, false);
  };

  return (
    <section id="notes" className="dither-dark relative bg-[#2A2142] py-[120px] text-[#FFF7E6]" aria-labelledby="guestbook-title">
      <div className="mx-auto max-w-[1200px] px-5">
        <DropTitle id="guestbook-title" className="font-[family-name:var(--font-pixelify)] text-[clamp(44px,5vw,96px)] leading-[0.95]">Guestbook</DropTitle>
        <p className="mt-4 max-w-[36rem] leading-[1.65] text-[#B9AEE6]">
          Leave a note on the rooftop board. Stored **only in this browser** — nothing is sent anywhere, and clearing site data erases it.
        </p>

        <form onSubmit={submit} className="px-box mt-10 bg-[#FFF7E6] p-5 text-[#15111F] md:p-6">
          <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
            <div>
              <label htmlFor="guest-name" className="mb-1.5 block font-[family-name:var(--font-jetbrains)] text-[12px] uppercase tracking-[0.06em] text-[#15111F]/70">Your name</label>
              <input
                id="guest-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ada Lovelace"
                maxLength={24}
                className="w-full border-[3px] border-[#15111F] bg-white px-3 py-2.5 text-[16px] text-[#15111F] placeholder:text-[#15111F]/45"
              />
            </div>
            <fieldset>
              <legend className="mb-1.5 font-[family-name:var(--font-jetbrains)] text-[12px] uppercase tracking-[0.06em] text-[#15111F]/70">Avatar colour</legend>
              <div className="flex gap-2">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={`Avatar colour ${c}`}
                    aria-pressed={color === c}
                    onClick={() => setColor(c)}
                    className={`h-11 w-11 border-[3px] ${color === c ? "border-[#15111F] shadow-[3px_3px_0_#15111F]" : "border-[#15111F]/40"}`}
                    style={{ background: c }}
                  />
                ))}
              </div>
            </fieldset>
          </div>
          <label htmlFor="guest-msg" className="mb-1.5 mt-4 block font-[family-name:var(--font-jetbrains)] text-[12px] uppercase tracking-[0.06em] text-[#15111F]/70">Your note (max 180 characters)</label>
          <textarea
            id="guest-msg"
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
            rows={3}
            maxLength={180}
            required
            placeholder="GG — measured twice, shipped once."
            className="w-full border-[3px] border-[#15111F] bg-white px-3 py-2.5 text-[16px] text-[#15111F] placeholder:text-[#15111F]/45"
          />
          <p className="mt-1 text-right font-[family-name:var(--font-jetbrains)] text-[11px] text-[#15111F]/55">{msg.length}/180 · local only</p>
          <button type="submit" className="mt-3 border-[3px] border-[#15111F] bg-[#15111F] px-6 py-2.5 font-[family-name:var(--font-pixelify)] text-[17px] text-[#FFF7E6] shadow-[5px_5px_0_#15111F] transition-transform hover:-translate-y-0.5 active:translate-y-0.5">
            PIN IT ▸
          </button>
        </form>

        {loaded && notes.length === 0 ? (
          <p className="mt-10 font-[family-name:var(--font-pixelify)] text-[20px] text-[#B9AEE6]">No notes yet — be the first graffiti.</p>
        ) : (
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {notes.map((n, i) => (
              <li key={n.id} className={`px-box relative bg-[#FFF7E6] p-4 text-[#15111F] ${i % 2 ? "rotate-[1deg]" : "-rotate-[1deg]"}`}>
                <div className="flex items-start gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center border-[3px] border-[#15111F] font-[family-name:var(--font-pixelify)] text-[17px] text-[#15111F]" style={{ background: n.color }} aria-hidden="true">
                    {n.name.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-[family-name:var(--font-pixelify)] text-[17px] leading-tight">{n.name}</p>
                    <p className="font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.06em] text-[#15111F]/55">{n.dateLabel}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(n.id)}
                    aria-label={`Delete note by ${n.name}`}
                    className="min-h-[36px] min-w-[36px] shrink-0 border-2 border-[#15111F]/50 text-[#15111F]/70 transition-colors hover:border-[#15111F] hover:bg-[#E14B3B] hover:text-white"
                  >
                    ✕
                  </button>
                </div>
                <p className="mt-3 leading-[1.6] text-[#15111F]/80">{n.msg}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
