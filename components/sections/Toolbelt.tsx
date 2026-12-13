import ToolbeltGrid from "./ToolbeltGrid";
import DropTitle from "@/components/ui/DropTitle";
import SectionSparks from "@/components/ui/SectionSpark";

export default function Toolbelt() {
  return (
    <section id="kit" className="grain-paper relative section-pad bg-[#FFF7E6] text-[#15111F]" aria-labelledby="kit-title">
      <div className="mx-auto max-w-[1200px] px-5">
        <div className="flex flex-wrap items-center gap-3">
          <DropTitle id="kit-title" className="font-[family-name:var(--font-pixelify)] text-[clamp(44px,5vw,96px)] leading-[0.95]">Toolbelt</DropTitle>
          <SectionSparks sectionId="kit" />
        </div>
        <p className="mt-4 text-[#15111F]/80">Tools grouped the way I reach for them. No percentages — only the projects that used each tool count.</p>
        <ToolbeltGrid />
      </div>
    </section>
  );
}
