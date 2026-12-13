import { sideQuests } from "@/content/site";
import DropTitle from "@/components/ui/DropTitle";
import SectionSparks from "@/components/ui/SectionSpark";

export default function SideQuests() {
  return (
    <section id="side" className="section-pad" aria-labelledby="side-title">
      <div className="mx-auto max-w-[1120px] px-5">
        <div className="flex flex-wrap items-center gap-3">
          <DropTitle id="side-title" className="font-[family-name:var(--font-silkscreen)] font-bold text-[28px] md:text-[40px]">Side Quests</DropTitle>
          <SectionSparks sectionId="side" />
        </div>
        <ul className="mt-10 divide-y divide-[#2f3670] border-y-[3px] border-[#2f3670]">
          {sideQuests.map((p) => (
            <li key={p.slug} className="flex flex-wrap items-baseline gap-x-5 gap-y-2 py-5">
              <span aria-hidden="true" className="text-[#ffd166]">✦</span>
              <h3 className="font-[family-name:var(--font-silkscreen)] text-[18px]">{p.name}</h3>
              <p className="text-[#b9b6d6] flex-1 min-w-[220px]">{p.pitch}</p>
              {p.credit && <span className="text-[13px] font-[family-name:var(--font-jetbrains)] uppercase tracking-[0.06em] text-[#b9b6d6]">{p.credit}</span>}
              <span className="flex gap-4">
                <a className="text-[#5cc8ff] underline underline-offset-4 min-h-[44px] inline-flex items-center" href={p.repoUrl} target="_blank" rel="noreferrer">Code ↗</a>
                {p.demoUrl && <a className="text-[#4ade9a] underline underline-offset-4 min-h-[44px] inline-flex items-center" href={p.demoUrl} target="_blank" rel="noreferrer">Demo ↗</a>}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
