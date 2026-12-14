import { sideQuests, repoStats, fmtPushed } from "@/content/site";
import DropTitle from "@/components/ui/DropTitle";
import SectionSparks from "@/components/ui/SectionSpark";
import MiniBit from "@/components/ui/MiniBit";

const ACCENTS = ["#74C48C", "#8ED2F2", "#F8CC47", "#F29B38", "#B9AEE6", "#E14B3B"];
const initials = (name: string) =>
  name.replace(/[^A-Za-z ]/g, "").split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

export default function SideQuests() {
  return (
    <section id="side" className="dither-dark art-plum relative section-pad text-[#FFF7E6]" aria-labelledby="side-title">
      <div className="mx-auto max-w-[1200px] px-5">
        <div className="flex flex-wrap items-center gap-3">
          <DropTitle id="side-title" className="font-[family-name:var(--font-pixelify)] text-[clamp(44px,5vw,96px)] leading-[0.95]">Side Quests</DropTitle>
          <SectionSparks sectionId="side" />
        </div>
        <p className="mt-4 max-w-[36rem] leading-[1.65] text-[#B9AEE6]">
          Smaller builds, same workshop. Every one of these is a real repository too — recruit a party member and open its code.
        </p>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {sideQuests.map((p, i) => (
            <li key={p.slug} className={`group ${i === sideQuests.length - 1 ? "sm:col-span-2 lg:col-span-3" : ""}`} data-slide-left style={{ transitionDelay: `${i * 70}ms` }}>
              <div className="h-3 w-full" style={{ background: ACCENTS[i % ACCENTS.length] }} aria-hidden="true" />
              <div className="px-box bg-[#FFF7E6] p-4 text-[#15111F]">
                <div className="flex items-start gap-3">
                  <span className="relative grid h-14 w-14 shrink-0 place-items-center border-[3px] border-[#15111F] font-[family-name:var(--font-pixelify)] text-[20px]" style={{ background: ACCENTS[i % ACCENTS.length] }} aria-hidden="true">
                    {initials(p.name)}
                    <MiniBit className="mini-bit absolute -bottom-1 -right-2 h-8 w-8 [image-rendering:pixelated]" />
                  </span>
                  <h3 className="font-[family-name:var(--font-pixelify)] text-[20px] leading-tight">{p.name}</h3>
                </div>
                <p className="mt-3 min-h-[66px] text-[15px] leading-[1.55] text-[#15111F]/75">{p.pitch}</p>
                <ul className="mt-3 flex flex-wrap gap-1.5" aria-label={`${p.name} technologies`}>
                  {p.tags.map((t) => (
                    <li key={t} className="border-2 border-[#15111F]/70 px-1.5 py-0.5 font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.05em] text-[#15111F]/80">{t}</li>
                  ))}
                </ul>
                {p.credit && <p className="mt-2 font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.06em] text-[#15111F]/75">{p.credit}</p>}
                {(() => {
                  const st = p.privateRepo ? undefined : repoStats(p.repoUrl);
                  if (!st) return null;
                  const parts = [st.stars > 0 ? `★ ${st.stars}` : null, st.language, st.pushedAt ? fmtPushed(st.pushedAt) : null].filter(Boolean);
                  return parts.length ? <p className="mt-1 font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.06em] text-[#15111F]/80">{parts.join(" · ")}</p> : null;
                })()}
                <div className="mt-4 flex gap-4">
                  {p.privateRepo ? (
                    <span className="inline-flex min-h-[44px] items-center border-[2px] border-dashed border-[#15111F]/50 px-2 font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.05em] text-[#15111F]/70" title="This repository is private — code available on request">
                      🔒 Private repo · link on request
                    </span>
                  ) : (
                    <a href={p.repoUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-[44px] items-center font-[family-name:var(--font-pixelify)] text-[15px] text-[#15111F] underline decoration-[#2F7A5B] decoration-[3px] underline-offset-4">
                      Code ↗
                    </a>
                  )}
                  {p.demoUrl && (
                    <a href={p.demoUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-[44px] items-center font-[family-name:var(--font-pixelify)] text-[15px] text-[#1E5B3E] underline underline-offset-4">
                      Demo ↗
                    </a>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
