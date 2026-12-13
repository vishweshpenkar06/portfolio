"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { featured, type Project } from "@/content/site";
import Vignette from "@/components/ui/Vignette";
import { useSparks } from "@/components/ui/SparkContext";
import { sfx } from "@/game/sound";

function setBuildParam(slug: string | null) {
  const url = new URL(window.location.href);
  if (slug) url.searchParams.set("build", slug);
  else url.searchParams.delete("build");
  window.history.replaceState(null, "", url);
}

export default function ArcadeGrid() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const lastTrigger = useRef<HTMLElement | null>(null);
  const [current, setCurrent] = useState<Project | null>(null);
  const { soundOn } = useSparks();

  const open = useCallback((p: Project, trigger?: HTMLElement | null) => {
    lastTrigger.current = trigger ?? document.activeElement as HTMLElement | null;
    setCurrent(p);
    setBuildParam(p.slug);
    sfx.open(soundOn);
    dialogRef.current?.showModal();
  }, [soundOn]);

  const close = useCallback(() => {
    dialogRef.current?.close();
    setBuildParam(null);
  }, []);

  // Deep link: ?build=<slug> opens directly on load (Sprint 3 acceptance).
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("build");
    if (slug) {
      const p = featured.find((x) => x.slug === slug);
      if (p) open(p, document.querySelector<HTMLElement>(`[data-build-card="${slug}"] button`));
    }
    const dlg = dialogRef.current;
    if (!dlg) return;
    const onClose = () => {
      setCurrent(null);
      setBuildParam(null);
      lastTrigger.current?.focus();
    };
    dlg.addEventListener("close", onClose);
    return () => dlg.removeEventListener("close", onClose);
  }, [open]);

  const step = (dir: 1 | -1) => {
    if (!current) return;
    const i = featured.findIndex((p) => p.slug === current.slug);
    const next = featured[(i + dir + featured.length) % featured.length];
    setCurrent(next);
    setBuildParam(next.slug);
  };

  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {featured.map((p, i) => (
          <article key={p.slug} className="cabinet pixel-card flex flex-col" data-build-card={p.slug} data-reveal style={{ transitionDelay: `${i * 80}ms` }}>
            <h3 className="cabinet-marquee px-4 py-3 text-center font-[family-name:var(--font-jersey)] text-[20px] leading-tight text-[#ffd166] border-b-[3px] border-[#2f3670] bg-[#07091a]">
              {p.name}
            </h3>
            <div className="aspect-[4/3] w-full border-b-[3px] border-[#2f3670] bg-[#07091a]">
              {p.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.image} alt={`${p.name} screenshot`} className="h-full w-full object-cover" loading="lazy" />
              ) : (
                <Vignette slug={p.slug} title={p.name} />
              )}
            </div>
            <div className="flex flex-1 flex-col gap-3 p-4">
              <p className="flex-1 text-[#b9b6d6] leading-[1.65]">{p.pitch}</p>
              <ul className="flex flex-wrap gap-2" aria-label={`${p.name} technologies`}>
                {p.tags.map((t) => <li key={t} className="tag-chip">{t}</li>)}
              </ul>
              <button type="button" className="btn-pixel justify-center" onClick={(e) => open(p, e.currentTarget)}>
                ▶ Open
              </button>
            </div>
          </article>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby="build-dialog-title"
        className="crt-on pixel-card m-auto w-[min(680px,92vw)] max-w-[680px] bg-[#1b2045] p-0 text-[#f2f0ff] backdrop:bg-black/70 max-md:h-[100dvh] max-md:w-full max-md:max-w-full"
        onClick={(e) => { if (e.target === dialogRef.current) close(); }}
      >
        {current && (
          <div className="max-h-[86dvh] overflow-y-auto p-6 md:p-8">
            <div className="flex items-start justify-between gap-4">
              <h3 id="build-dialog-title" className="font-[family-name:var(--font-jersey)] text-[28px] text-[#ffd166]">{current.name}</h3>
              <button type="button" onClick={close} aria-label={`Close ${current.name} details`} className="min-h-[44px] min-w-[44px] border-[3px] border-[#2f3670] bg-[#0f1226] text-[#f2f0ff] text-lg">✕</button>
            </div>
            <p className="mt-2 text-[17px] leading-[1.65]">{current.pitch}</p>
            {current.problem && (
              <>
                <h4 className="mt-6 font-[family-name:var(--font-jetbrains)] text-[13px] uppercase tracking-[0.06em] text-[#5cc8ff]">The problem</h4>
                <p className="mt-2 text-[#b9b6d6] leading-[1.65]">{current.problem}</p>
              </>
            )}
            {current.how && (
              <>
                <h4 className="mt-6 font-[family-name:var(--font-jetbrains)] text-[13px] uppercase tracking-[0.06em] text-[#5cc8ff]">How it works</h4>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-[#b9b6d6] leading-[1.65]">
                  {current.how.map((h) => <li key={h}>{h}</li>)}
                </ul>
              </>
            )}
            {current.measured && (
              <>
                <h4 className="mt-6 font-[family-name:var(--font-jetbrains)] text-[13px] uppercase tracking-[0.06em] text-[#4ade9a]">Measured</h4>
                <p className="mt-2 text-[#b9b6d6] leading-[1.65]">{current.measured}</p>
              </>
            )}
            {current.credit && <p className="mt-4 text-[13px] font-[family-name:var(--font-jetbrains)] uppercase tracking-[0.06em] text-[#b9b6d6]">{current.credit}</p>}
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="Technologies">
              {current.tags.map((t) => <li key={t} className="tag-chip">{t}</li>)}
            </ul>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a className="btn-pixel" href={current.repoUrl} target="_blank" rel="noreferrer">Code ↗</a>
              {current.demoUrl && (
                <a className="btn-pixel secondary" href={current.demoUrl} target="_blank" rel="noreferrer">
                  <span className="inline-block h-2 w-2 bg-[#4ade9a]" aria-hidden="true" /> Live demo ↗
                </a>
              )}
              <span className="ml-auto flex gap-2">
                <button type="button" onClick={() => step(-1)} aria-label="Previous build" className="min-h-[44px] min-w-[44px] border-[3px] border-[#2f3670] bg-[#0f1226] text-[#ffd166] text-lg">◀</button>
                <button type="button" onClick={() => step(1)} aria-label="Next build" className="min-h-[44px] min-w-[44px] border-[3px] border-[#2f3670] bg-[#0f1226] text-[#ffd166] text-lg">▶</button>
              </span>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
