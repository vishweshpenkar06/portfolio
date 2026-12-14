import DropTitle from "@/components/ui/DropTitle";
import SectionSparks from "@/components/ui/SectionSpark";
import BitPortrait from "@/components/ui/BitPortrait";
import StatCounters from "./StatCounters";
import SkillBars from "./SkillBars";

/** Meet the Player (P34): template composition — sky portrait card left, bio + real-count skill bars + stat tiles right. */
export default function Operator() {
  return (
    <section id="operator" className="grain-paper art-paper relative section-pad text-[#15111F]" style={{ paddingTop: 120 }} aria-labelledby="operator-title">
      <div className="mx-auto max-w-[1200px] px-5">
        <div className="grid items-start gap-10 lg:grid-cols-[340px_1fr]">
          {/* Portrait ID card */}
          <aside className="border-[3px] border-[#15111F] bg-[#8ED2F2] p-4 shadow-[8px_8px_0_#15111F]" aria-label="Operator identity card">
            <div className="border-[3px] border-[#15111F] bg-[#FFF7E6] p-2">
              <div className="flex h-[238px] items-end justify-center overflow-hidden bg-[#BFE9FA]">
                <BitPortrait />
              </div>
            </div>
            <h3 className="mt-4 font-[family-name:var(--font-pixelify)] text-[24px] leading-none">VISHWESH PENKAR</h3>
            <dl className="mt-4 space-y-2.5">
              {[
                ["Class", "AI/ML engineer in training"],
                ["Home", "Navi Mumbai, India"],
                ["Status", "Open to internships — Summer 2027"],
              ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[64px_1fr] gap-2">
                  <dt className="font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.08em] text-[#15111F]/70 pt-0.5">{k}</dt>
                  <dd className="text-[15px] font-medium leading-snug">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 rotate-[-2deg] font-[family-name:var(--font-hand)] text-[21px] leading-tight text-[#15111F]/75" aria-hidden="true">
              that's the Operator — Pip handles rooftops ↙
            </p>
          </aside>

          {/* Bio + skill bars + stats */}
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <DropTitle id="operator-title" className="font-[family-name:var(--font-pixelify)] text-[clamp(44px,5vw,96px)] leading-[0.95]">Meet the Player</DropTitle>
              <SectionSparks sectionId="operator" />
            </div>
            <div className="mt-6 max-w-[42rem] space-y-5 text-[18px] leading-[1.65] text-[#15111F]/85">
              <p>I&apos;m a third-year B.E. student in Computer Science (AI &amp; ML) at Saraswati College of Engineering, Navi Mumbai. I like building things end to end: the model or algorithm, the API around it, and the interface people actually touch.</p>
              <p>My recent work includes fine-tuning a small model for tool routing, writing a vector search index from scratch in Java, and building a retrieval service that cites its sources.</p>
              <p className="font-[family-name:var(--font-jetbrains)] text-[13px] uppercase tracking-[0.06em] text-[#15111F]/80">
                Education: B.E. Computer Science (AI &amp; ML), Saraswati College of Engineering. Expected 2028.
              </p>
            </div>
            <SkillBars />
            <StatCounters />
          </div>
        </div>
      </div>
    </section>
  );
}
