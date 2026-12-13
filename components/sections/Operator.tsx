import DropTitle from "@/components/ui/DropTitle";
import SectionSparks from "@/components/ui/SectionSpark";

export default function Operator() {
  return (
    <section id="operator" className="section-pad" aria-labelledby="operator-title">
      <div className="mx-auto max-w-[1120px] px-5">
        <div className="flex flex-wrap items-center gap-3">
          <DropTitle id="operator-title" className="font-[family-name:var(--font-jersey)] text-[clamp(40px,5vw,64px)] leading-[0.95]">Operator File</DropTitle>
          <SectionSparks sectionId="operator" />
        </div>
        <div className="mt-10 grid gap-8 md:grid-cols-[320px_1fr]">
          <aside className="pixel-card p-5 h-fit" aria-label="Operator identity card" data-reveal>
            <div className="flex h-24 items-center justify-center border-[3px] border-[#2f3670] bg-[#0f1226] font-[family-name:var(--font-jetbrains)] text-[#5cc8ff] uppercase tracking-[0.06em]" aria-hidden="true">VP · BIT-01</div>
            <dl className="mt-5 space-y-3 font-[family-name:var(--font-jetbrains)] text-[13px] uppercase tracking-[0.06em]">
              <div><dt className="text-[#b9b6d6]">Name</dt><dd className="mt-1">Vishwesh Penkar</dd></div>
              <div><dt className="text-[#b9b6d6]">Class</dt><dd className="mt-1">AI/ML engineer in training</dd></div>
              <div><dt className="text-[#b9b6d6]">Base</dt><dd className="mt-1">Navi Mumbai, India</dd></div>
              <div><dt className="text-[#b9b6d6]">Current level</dt><dd className="mt-1">3rd year</dd></div>
            </dl>
          </aside>
          <div className="space-y-5 text-[17px] leading-[1.65]">
            <p>I&apos;m a third-year B.E. student in Computer Science (AI &amp; ML) at Saraswati College of Engineering, Navi Mumbai. I like building things end to end: the model or algorithm, the API around it, and the interface people actually touch.</p>
            <p>My recent work includes fine-tuning a small model for tool routing, writing a vector search index from scratch in Java, and building a retrieval service that cites its sources.</p>
            <p className="font-[family-name:var(--font-jetbrains)] text-[13px] uppercase tracking-[0.06em] text-[#b9b6d6]">Education: B.E. Computer Science (AI &amp; ML), Saraswati College of Engineering. Expected 2028.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
