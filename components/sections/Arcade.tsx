import ArcadeGrid from "./ArcadeGrid";

export default function Arcade() {
  return (
    <section id="builds" className="section-pad" aria-labelledby="builds-title">
      <div className="mx-auto max-w-[1120px] px-5">
        <p className="font-[family-name:var(--font-jetbrains)] uppercase tracking-[0.06em] text-[13px] text-[#ffd166]">District 01</p>
        <h2 id="builds-title" className="font-[family-name:var(--font-silkscreen)] font-bold text-[28px] md:text-[40px] mt-3">The Arcade</h2>
        <p className="mt-4 text-[#b9b6d6] text-[17px] leading-[1.65]">Eight machines, each one a real repository. Pick one to see how it works.</p>
        <div className="mt-10">
          <ArcadeGrid />
        </div>
      </div>
    </section>
  );
}
