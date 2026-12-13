import { site } from "@/content/site";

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
      {/* Sprint 4: playable canvas mounts here (lazy, client-only). */}
      <div data-game-slot className="min-h-[320px]" aria-hidden="true" />
      <ul className="sr-only">
        <li><a href="#builds">Enter ▸ The Arcade</a></li>
        <li><a href="#side">Enter ▸ Side Quests</a></li>
        <li><a href="#operator">Enter ▸ Operator File</a></li>
        <li><a href="#kit">Enter ▸ Toolbelt</a></li>
        <li><a href="#process">Enter ▸ How I Build</a></li>
        <li><a href="#contact">Enter ▸ Send a Signal</a></li>
      </ul>
    </section>
  );
}
