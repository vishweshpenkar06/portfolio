import { skillGroups } from "@/content/site";

export default function Toolbelt() {
  return (
    <section id="kit" className="section-pad" aria-labelledby="kit-title">
      <div className="mx-auto max-w-[1120px] px-5">
        <h2 id="kit-title" className="font-[family-name:var(--font-silkscreen)] font-bold text-[28px] md:text-[40px]">Toolbelt</h2>
        <p className="mt-4 text-[#b9b6d6]">Tools grouped the way I reach for them. No percentages — only the projects that used each tool count.</p>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {skillGroups.map((g) => (
            <div key={g.title} className="pixel-card p-5" data-reveal>
              <h3 className="font-[family-name:var(--font-jetbrains)] uppercase tracking-[0.06em] text-[13px] text-[#ffd166]">{g.title}</h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {g.tools.map((t) => <li key={t} className="tag-chip">{t}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
