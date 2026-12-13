import ArcadeGrid from "./ArcadeGrid";
import DropTitle from "@/components/ui/DropTitle";
import SectionSparks from "@/components/ui/SectionSpark";

export default function Arcade() {
  return (
    <section id="builds" className="section-pad" aria-labelledby="builds-title">
      <div className="mx-auto max-w-[1120px] px-5">
        <p className="font-[family-name:var(--font-jetbrains)] uppercase tracking-[0.06em] text-[13px] text-[#ffd166]">District 01</p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <DropTitle id="builds-title" className="font-[family-name:var(--font-jersey)] text-[clamp(40px,5vw,64px)] leading-[0.95]">The Arcade</DropTitle>
          <SectionSparks sectionId="builds" />
        </div>
        <p className="mt-4 text-[#b9b6d6] text-[17px] leading-[1.65]">Eight machines, each one a real repository. Pick one to see how it works.</p>
        <div className="mt-10">
          <ArcadeGrid />
        </div>
      </div>
    </section>
  );
}
