import DropTitle from "@/components/ui/DropTitle";
import SectionSparks from "@/components/ui/SectionSpark";
import BitPortrait from "@/components/ui/BitPortrait";
import StatCounters from "./StatCounters";

export default function Operator() {
  return (
    <section id="operator" className="section-pad bg-[#FFF7E6] text-[#15111F]" style={{ paddingTop: 120 }} aria-labelledby="operator-title">
      <div className="mx-auto max-w-[1200px] px-5">
        <div className="flex flex-wrap items-center gap-3">
          <DropTitle id="operator-title" className="font-[family-name:var(--font-pixelify)] text-[clamp(44px,5vw,96px)] leading-[0.95]">Operator File</DropTitle>
          <SectionSparks sectionId="operator" />
        </div>
        <div className="flip-in mt-10 grid gap-8 md:grid-cols-[320px_1fr]">
          <aside className="px-box bg-[#F3DFBC] p-5 h-fit -rotate-1 transition-transform duration-300 hover:rotate-0" aria-label="Operator identity card" data-reveal>
            <div className="flex h-28 items-end justify-center overflow-hidden border-[3px] border-[#15111F] bg-[#2A2142]">
              <BitPortrait />
            </div>
            <p className="mt-2 text-center font-[family-name:var(--font-jetbrains)] text-[12px] uppercase tracking-[0.06em] text-[#15111F]/75">VP · BIT-01</p>
            <dl className="mt-5 space-y-3 font-[family-name:var(--font-jetbrains)] text-[13px] uppercase tracking-[0.06em]">
              <div><dt className="text-[#15111F]/70">Name</dt><dd className="mt-1">Vishwesh Penkar</dd></div>
              <div><dt className="text-[#15111F]/70">Class</dt><dd className="mt-1">AI/ML engineer in training</dd></div>
              <div><dt className="text-[#15111F]/70">Base</dt><dd className="mt-1">Navi Mumbai, India</dd></div>
              <div><dt className="text-[#15111F]/70">Current level</dt><dd className="mt-1">3rd year</dd></div>
              <div><dt className="text-[#15111F]/70">Status</dt><dd className="mt-1">Open to internships — Summer 2027</dd></div>
            </dl>
            <p className="mt-4 rotate-[-2deg] font-[family-name:var(--font-hand)] text-[22px] leading-tight text-[#15111F]/70" aria-hidden="true">that's Bit — my first employee ↙</p>
          </aside>
          <div className="space-y-5 text-[17px] leading-[1.65]">
            <p data-reveal className="first-letter:float-left first-letter:mr-3 first-letter:font-[family-name:var(--font-pixelify)] first-letter:text-[64px] first-letter:leading-[0.8] first-letter:text-[#2A2142]">I&apos;m a third-year B.E. student in Computer Science (AI &amp; ML) at Saraswati College of Engineering, Navi Mumbai. I like building things end to end: the model or algorithm, the API around it, and the interface people actually touch.</p>
            <p data-reveal style={{ transitionDelay: "160ms" }}>My recent work includes fine-tuning a small model for tool routing, writing a vector search index from scratch in Java, and building a retrieval service that cites its sources.</p>
            <p className="font-[family-name:var(--font-jetbrains)] text-[13px] uppercase tracking-[0.06em] text-[#15111F]/60">Education: B.E. Computer Science (AI &amp; ML), Saraswati College of Engineering. Expected 2028.</p>
          </div>
        </div>
        <StatCounters />
      </div>
    </section>
  );
}
