import { site } from "@/content/site";
import GameMount from "@/components/game/GameMount";

export default function Hero() {
  return (
    <section id="top" className="relative" aria-label="Introduction">
      <div className="mx-auto max-w-[1120px] px-5 pt-36 pb-16 relative z-10">
        <p className="font-[family-name:var(--font-jetbrains)] text-[13px] uppercase tracking-[0.06em] text-[#5cc8ff]">
          Navi Mumbai · AI/ML Engineering
        </p>
        <h1 className="font-[family-name:var(--font-silkscreen)] font-bold text-[40px] md:text-[72px] leading-none mt-4">
          Vishwesh Penkar
        </h1>
        <p className="mt-5 max-w-[34rem] text-[17px] leading-[1.65] text-[#f2f0ff]">
          I build AI systems and full-stack products, and I measure whether they work.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <a className="btn-pixel" href="#builds">See my builds ▸</a>
          <a className="btn-pixel secondary" href={site.githubUrl} target="_blank" rel="noreferrer">GitHub ↗</a>
        </div>
        <p className="mt-6 font-[family-name:var(--font-jetbrains)] text-[13px] uppercase tracking-[0.06em] text-[#b9b6d6]">
          ← → or A D to walk · Space to jump
        </p>
      </div>
      <div data-game-slot>
        <GameMount />
      </div>
      <nav aria-label="Rooftop doorways" className="mx-auto flex max-w-[1120px] flex-wrap gap-x-5 gap-y-1 px-5 pb-8 font-[family-name:var(--font-jetbrains)] text-[12px] uppercase tracking-[0.06em]">
        <span className="text-[#b9b6d6]" aria-hidden="true">Enter ▸</span>
        <a className="text-[#5cc8ff] min-h-[32px] inline-flex items-center" href="#builds">The Arcade</a>
        <a className="text-[#5cc8ff] min-h-[32px] inline-flex items-center" href="#side">Side Quests</a>
        <a className="text-[#5cc8ff] min-h-[32px] inline-flex items-center" href="#operator">Operator File</a>
        <a className="text-[#5cc8ff] min-h-[32px] inline-flex items-center" href="#kit">Toolbelt</a>
        <a className="text-[#5cc8ff] min-h-[32px] inline-flex items-center" href="#process">How I Build</a>
        <a className="text-[#5cc8ff] min-h-[32px] inline-flex items-center" href="#contact">Send a Signal</a>
      </nav>
    </section>
  );
}
