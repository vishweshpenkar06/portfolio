import Hero from "@/components/sections/Hero";
import Arcade from "@/components/sections/Arcade";
import SideQuests from "@/components/sections/SideQuests";
import Operator from "@/components/sections/Operator";
import Toolbelt from "@/components/sections/Toolbelt";
import Process from "@/components/sections/Process";
import Contact from "@/components/sections/Contact";
import Faq from "@/components/sections/Faq";
import LevelSection from "@/components/sections/LevelSection";
import Guestbook from "@/components/sections/Guestbook";
import TopBar from "@/components/ui/TopBar";
import ProgressRail from "@/components/ui/ProgressRail";
import Reveal from "@/components/ui/Reveal";
import { SparkProvider, Toast } from "@/components/ui/SparkContext";
import BootScreen from "@/components/ui/BootScreen";
import BitChat from "@/components/ui/BitChat";
import CommandPalette from "@/components/ui/CommandPalette";
import Terminal from "@/components/ui/Terminal";
import ShortcutsHelp from "@/components/ui/ShortcutsHelp";
import DividerBit from "@/components/ui/DividerBit";

export const dynamic = "force-static";

export default function Home() {
  return (
    <SparkProvider>
      <BootScreen />
      <TopBar />
      <ProgressRail />
      <Reveal />
      <main className="relative z-10 bg-[#2A2142]">
        <Hero />
        <LevelSection />
        <DividerBit />
        <Arcade />
        <DividerBit />
        <SideQuests />
        <DividerBit />
        <Operator />
        <DividerBit />
        <Toolbelt />
        <DividerBit />
        <Process />
        <DividerBit />
        <Faq />
        <DividerBit />
        <Guestbook />
        <DividerBit />
        <Contact />
      </main>
      <Toast />
      <BitChat />
      <CommandPalette />
      <Terminal />
      <ShortcutsHelp />
    </SparkProvider>
  );
}
