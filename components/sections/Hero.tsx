import { site, featured } from "@/content/site";
import HeroGameInner from "@/components/game/HeroGameInner";

export default function Hero() {
  const tickerItems = [
    ...featured.map((p) => p.name),
    "Python", "Java", "TypeScript", "Next.js", "PostgreSQL", "QLoRA", "RAG", "llama.cpp",
  ];
  const tickerLine = tickerItems.join(" ✦ ");

  return (
    <section id="top" aria-label="Introduction">
      <HeroGameInner>
        <p className="font-[family-name:var(--font-jetbrains)] text-[13px] uppercase tracking-[0.06em] text-[#5CC8FF]">
          Navi Mumbai · AI/ML Engineering
        </p>
        <h1 className="font-[family-name:var(--font-jersey)] text-[clamp(56px,9vw,128px)] leading-[0.95] mt-4">
          Vishwesh Penkar
        </h1>
        <p className="mt-5 max-w-[34rem] text-[17px] leading-[1.65] text-[#F2F0FF]">
          I build AI systems and full-stack products, and I measure whether they work.
        </p>
        <div className="pointer-events-auto mt-8 flex flex-wrap gap-4">
          <a className="btn-pixel" href="#builds">See my builds ▸</a>
          <a className="btn-pixel secondary" href={site.githubUrl} target="_blank" rel="noreferrer">GitHub ↗</a>
        </div>
        <p className="mt-6 font-[family-name:var(--font-jetbrains)] text-[13px] uppercase tracking-[0.06em] text-[#B9B6D6]">
          Bit strolls the rooftop on his own — click / tap to make him jump
        </p>
      </HeroGameInner>

      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          <span>{tickerLine} ✦&nbsp;</span>
          <span>{tickerLine} ✦&nbsp;</span>
        </div>
      </div>
      <p className="sr-only">Projects: {tickerItems.join(", ")}.</p>
    </section>
  );
}
