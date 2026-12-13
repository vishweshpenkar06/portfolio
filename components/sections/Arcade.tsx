import ArcadeGrid from "./ArcadeGrid";
import DropTitle from "@/components/ui/DropTitle";
import SectionSparks from "@/components/ui/SectionSpark";

export default function Arcade() {
  return (
    <section id="builds" className="section-pad bg-[#2A2142] text-[#FFF7E6]" style={{ paddingBottom: 120 }} aria-labelledby="builds-title">
      <div className="mx-auto max-w-[1200px] px-5">
        <p className="font-[family-name:var(--font-jetbrains)] uppercase tracking-[0.06em] text-[13px] text-[#F8CC47]">World 1 · Choose a level</p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <DropTitle id="builds-title" className="font-[family-name:var(--font-pixelify)] text-[clamp(44px,5vw,96px)] leading-[0.95]">The Arcade</DropTitle>
          <SectionSparks sectionId="builds" />
        </div>
        <p className="mt-4 text-[#B9AEE6] text-[17px] leading-[1.65]">Eight machines, each one a real repository. Pick one to see how it works.</p>
        <div className="mt-10">
          <ArcadeGrid />
        </div>
      </div>
    </section>
  );
}
