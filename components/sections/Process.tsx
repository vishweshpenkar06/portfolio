import { processSteps } from "@/content/site";
import DropTitle from "@/components/ui/DropTitle";
import SectionSparks from "@/components/ui/SectionSpark";

export default function Process() {
  return (
    <section id="process" className="section-pad" aria-labelledby="process-title">
      <div className="mx-auto max-w-[1120px] px-5">
        <div className="flex flex-wrap items-center gap-3">
          <DropTitle id="process-title" className="font-[family-name:var(--font-jersey)] text-[clamp(40px,5vw,64px)] leading-[0.95]">How I Build</DropTitle>
          <SectionSparks sectionId="process" />
        </div>
        <div className="conveyor-belt mt-10" aria-hidden="true">
          <div className="conveyor-stripes" />
          <div className="conveyor-crate" />
        </div>
        <ol className="grid gap-6 md:grid-cols-4">
          {processSteps.map((s, i) => (
            <li key={s.title} className="pixel-card p-5" data-process-station={i} data-reveal style={{ transitionDelay: `${i * 90}ms` }}>
              <p className="flex items-center justify-between">
                <span className="station-lamp" aria-hidden="true" />
                <span aria-hidden="true" className="text-[#FFD166]">✦</span>
              </p>
              <h3 className="mt-3 font-[family-name:var(--font-jersey)] text-[24px]">{s.title}</h3>
              <p className="mt-2 leading-[1.65] text-[#B9B6D6]">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
