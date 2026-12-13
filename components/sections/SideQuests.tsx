import { sideQuests } from "@/content/site";
import DropTitle from "@/components/ui/DropTitle";
import SectionSparks from "@/components/ui/SectionSpark";
import MiniBit from "@/components/ui/MiniBit";

export default function SideQuests() {
  return (
    <section id="side" className="section-pad" aria-labelledby="side-title">
      <div className="mx-auto max-w-[1120px] px-5">
        <div className="flex flex-wrap items-center gap-3">
          <DropTitle id="side-title" className="font-[family-name:var(--font-jersey)] text-[clamp(40px,5vw,64px)] leading-[0.95]">Side Quests</DropTitle>
          <SectionSparks sectionId="side" />
        </div>
        <ul className="mt-10 divide-y divide-[#2F3670] border-y-[3px] border-[#2F3670]">
          {sideQuests.map((p, i) => (
            <li key={p.slug} className="group flex flex-wrap items-center gap-x-5 gap-y-2 py-5" data-slide-left style={{ transitionDelay: `${i * 70}ms` }}>
              <span aria-hidden="true" className="text-[#FFD166]">✦</span>
              <h3 className="flex items-center gap-2 font-[family-name:var(--font-jersey)] text-[20px]">
                {p.name}
                <MiniBit className="mini-bit [image-rendering:pixelated]" />
              </h3>
              <p className="min-w-[200px] flex-1 text-[#B9B6D6]">{p.pitch}</p>
              <ul className="flex flex-wrap gap-2" aria-label={`${p.name} technologies`}>
                {p.tags.map((t) => <li key={t} className="tag-chip">{t}</li>)}
              </ul>
              {p.credit && <span className="font-[family-name:var(--font-jetbrains)] text-[12px] uppercase tracking-[0.06em] text-[#B9B6D6]">{p.credit}</span>}
              <span className="flex gap-4">
                <a className="inline-flex min-h-[44px] items-center text-[#5CC8FF] underline underline-offset-4" href={p.repoUrl} target="_blank" rel="noreferrer">Code ↗</a>
                {p.demoUrl && <a className="inline-flex min-h-[44px] items-center text-[#4ADE9A] underline underline-offset-4" href={p.demoUrl} target="_blank" rel="noreferrer">Demo ↗</a>}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
