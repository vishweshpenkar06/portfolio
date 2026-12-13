import ArcadeGrid from "./ArcadeGrid";
import DropTitle from "@/components/ui/DropTitle";
import SectionSparks from "@/components/ui/SectionSpark";

export default function Arcade() {
  return (
    <section id="builds" className="dither-dark relative section-pad bg-[#2A2142] text-[#FFF7E6]" style={{ paddingBottom: 120 }} aria-labelledby="builds-title">
      <div className="mx-auto max-w-[1200px] px-5">
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <DropTitle id="builds-title" className="font-[family-name:var(--font-pixelify)] text-[clamp(44px,5vw,96px)] leading-[0.95]">The Arcade</DropTitle>
          <SectionSparks sectionId="builds" />
        </div>
        <p className="mt-4 text-[#B9AEE6] text-[17px] leading-[1.65]">Eight machines, each one a real repository. Pick one to see how it works.</p>
        <p className="mt-1 rotate-[-1.5deg] text-left font-[family-name:var(--font-hand)] text-[24px] text-[#F8CC47] md:text-right" aria-hidden="true">the wide one is the main quest ↴</p>
        <div className="mt-10">
          <ArcadeGrid />
        </div>
      </div>
    </section>
  );
}
