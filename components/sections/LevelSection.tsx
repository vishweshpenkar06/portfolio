import DropTitle from "@/components/ui/DropTitle";
import LevelMount from "@/components/game/LevelMount";

export default function LevelSection() {
  return (
    <section id="play" className="dither-dark relative bg-[#2A2142] py-[120px] text-[#FFF7E6]" aria-labelledby="play-title">
      <div className="mx-auto max-w-[1200px] px-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <DropTitle id="play-title" className="font-[family-name:var(--font-pixelify)] text-[clamp(44px,5vw,96px)] leading-[0.95]">Sparks Run</DropTitle>
            <p className="mt-4 max-w-[36rem] leading-[1.65] text-[#B9AEE6]">
              A playable rooftop sprint. Grab the sparks, bonk the pigeons, mind the steam, reach the sunrise gate.
            </p>
          </div>
          <p className="rotate-[-2deg] font-[family-name:var(--font-hand)] text-[26px] leading-tight text-[#F8CC47]" aria-hidden="true">
            yes, it's actually playable ↴
          </p>
        </div>
        <div className="mt-10">
          <LevelMount />
        </div>
      </div>
    </section>
  );
}
