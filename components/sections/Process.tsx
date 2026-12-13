import { processSteps } from "@/content/site";

export default function Process() {
  return (
    <section id="process" className="section-pad" aria-labelledby="process-title">
      <div className="mx-auto max-w-[1120px] px-5">
        <h2 id="process-title" className="font-[family-name:var(--font-silkscreen)] font-bold text-[28px] md:text-[40px]">How I Build</h2>
        <ol className="mt-10 grid gap-6 md:grid-cols-4">
          {processSteps.map((s, i) => (
            <li key={s.title} className="pixel-card p-5" data-process-station={i} data-reveal>
              <p aria-hidden="true" className="text-[#ffd166] text-xl">✦</p>
              <h3 className="mt-3 font-[family-name:var(--font-silkscreen)] text-[20px]">{s.title}</h3>
              <p className="mt-2 text-[#b9b6d6] leading-[1.65]">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
