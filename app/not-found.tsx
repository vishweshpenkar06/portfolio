import MiniBit from "@/components/ui/MiniBit";

export default function NotFound() {
  return (
    <main className="grid min-h-[100svh] place-items-center bg-[#2A2142] p-6 text-center text-[#FFF7E6]">
      <div>
        <div className="animate-bounce">
          <MiniBit className="[image-rendering:pixelated] [&>canvas]:h-24 [&>canvas]:w-20 mx-auto" />
        </div>
        <h1 className="mt-6 font-[family-name:var(--font-pixelify)] text-[clamp(44px,9vw,96px)] leading-[0.95]">GAME OVER</h1>
        <p className="mx-auto mt-4 max-w-[28rem] leading-[1.65] text-[#B9AEE6]">
          The cartridge you asked for isn&apos;t in this machine. Bit checked every shelf twice.
        </p>
        <a
          href="/"
          className="mt-8 inline-block border-[3px] border-[#15111F] bg-[#F8CC47] px-6 py-3 font-[family-name:var(--font-pixelify)] text-[19px] text-[#15111F] shadow-[6px_6px_0_#15111F] transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
        >
          PRESS START → HOME
        </a>
        <p className="mt-4 font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.06em] text-[#B9AEE6]/70">or jump back to World 1-1</p>
      </div>
    </main>
  );
}
