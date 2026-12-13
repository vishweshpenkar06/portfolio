import Hero from "@/components/sections/Hero";
import Arcade from "@/components/sections/Arcade";
import SideQuests from "@/components/sections/SideQuests";
import Operator from "@/components/sections/Operator";
import Toolbelt from "@/components/sections/Toolbelt";
import Process from "@/components/sections/Process";
import Contact from "@/components/sections/Contact";
import { sections, site } from "@/content/site";

export const dynamic = "force-static";

export default function Home() {
  return (
    <>
      {/* Sprint 1 placeholder bar — replaced by the Sprint 2 top bar. */}
      <header className="fixed inset-x-0 top-0 z-40 h-16 bg-[#0f1226]/90 border-b-[3px] border-[#2f3670]">
        <nav aria-label="Primary" className="mx-auto flex h-full max-w-[1120px] items-center gap-6 px-5 overflow-x-auto whitespace-nowrap">
          <a href="#top" className="font-[family-name:var(--font-silkscreen)] font-bold text-[#ffd166]" aria-label="Vishwesh Penkar — back to top">VP</a>
          {sections.slice(1).map((s) => (
            <a key={s.id} href={`#${s.id}`} className="text-[#b9b6d6] hover:text-[#f2f0ff] min-h-[44px] inline-flex items-center">{s.nav}</a>
          ))}
          <a href={site.resumeUrl} className="ml-auto text-[#5cc8ff] min-h-[44px] inline-flex items-center">Resume ↓</a>
        </nav>
      </header>
      <main>
        <Hero />
        <Arcade />
        <SideQuests />
        <Operator />
        <Toolbelt />
        <Process />
        <Contact />
      </main>
    </>
  );
}
