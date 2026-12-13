import ToolbeltGrid from "./ToolbeltGrid";

export default function Toolbelt() {
  return (
    <section id="kit" className="section-pad" aria-labelledby="kit-title">
      <div className="mx-auto max-w-[1120px] px-5">
        <h2 id="kit-title" className="font-[family-name:var(--font-silkscreen)] font-bold text-[28px] md:text-[40px]">Toolbelt</h2>
        <p className="mt-4 text-[#b9b6d6]">Tools grouped the way I reach for them. No percentages — only the projects that used each tool count.</p>
        <ToolbeltGrid />
      </div>
    </section>
  );
}
