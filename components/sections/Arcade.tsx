import { featured } from "@/content/site";

export default function Arcade() {
  return (
    <section id="builds" className="section-pad" aria-labelledby="builds-title">
      <div className="mx-auto max-w-[1120px] px-5">
        <p className="font-[family-name:var(--font-jetbrains)] uppercase tracking-[0.06em] text-[13px] text-[#ffd166]">District 01</p>
        <h2 id="builds-title" className="font-[family-name:var(--font-silkscreen)] font-bold text-[28px] md:text-[40px] mt-3">The Arcade</h2>
        <p className="mt-4 text-[#b9b6d6] text-[17px] leading-[1.65]">Eight machines, each one a real repository. Pick one to see how it works.</p>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {featured.map((p) => (
            <article key={p.slug} className="pixel-card p-5 flex flex-col gap-3" data-build-card={p.slug} data-reveal>
              <h3 className="font-[family-name:var(--font-silkscreen)] text-[22px]">{p.name}</h3>
              <p className="text-[#b9b6d6] leading-[1.65] flex-1">{p.pitch}</p>
              <ul className="flex flex-wrap gap-2" aria-label={`${p.name} technologies`}>
                {p.tags.map((t) => <li key={t} className="tag-chip">{t}</li>)}
              </ul>
              <a className="btn-pixel justify-center" href={p.repoUrl} target="_blank" rel="noreferrer">▶ Open</a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
