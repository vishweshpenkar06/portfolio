import DropTitle from "@/components/ui/DropTitle";
import SectionSparks from "@/components/ui/SectionSpark";
import QuestLog from "./QuestLog";

export default function Process() {
  return (
    <section id="process" className="dither-dark relative section-pad bg-[#2A2142] text-[#FFF7E6]" aria-labelledby="process-title">
      <div className="mx-auto max-w-[1200px] px-5">
        <div className="flex flex-wrap items-center gap-3">
          <DropTitle id="process-title" className="font-[family-name:var(--font-pixelify)] text-[clamp(44px,5vw,96px)] leading-[0.95]">How I Build</DropTitle>
          <SectionSparks sectionId="process" />
        </div>
        <p className="mt-4 max-w-[36rem] leading-[1.65] text-[#B9AEE6]">
          Every project runs the same four quests. You always know which one I&apos;m on — and what unlocks next.
        </p>
        <QuestLog />
      </div>
    </section>
  );
}
