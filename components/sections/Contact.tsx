import { site } from "@/content/site";
import DropTitle from "@/components/ui/DropTitle";
import SectionSparks from "@/components/ui/SectionSpark";
import CopyEmail from "@/components/ui/CopyEmail";
import SunriseCanvas from "./SunriseCanvas";

export default function Contact() {
  return (
    <section id="contact" className="section-pad" aria-labelledby="contact-title" style={{ background: "linear-gradient(180deg,#1b2045 0%,#6b5b95 55%,#ff9e7a 130%)" }}>
      <div className="mx-auto max-w-[1120px] px-5">
        <div className="flex flex-wrap items-center gap-3">
          <DropTitle id="contact-title" className="font-[family-name:var(--font-jersey)] text-[clamp(40px,5vw,64px)] leading-[0.95]">Send a Signal</DropTitle>
          <SectionSparks sectionId="contact" />
        </div>
        <p className="mt-4 max-w-[36rem] text-[17px] leading-[1.65]">Want to talk about a project, or just compare notes? Send a signal.</p>
        {site.openToInternships && (
          <p className="mt-5 inline-block border-[3px] border-[#4ade9a] bg-[#0f1226] px-3 py-2 font-[family-name:var(--font-jetbrains)] text-[13px] uppercase tracking-[0.06em] text-[#4ade9a]">● Open to internships</p>
        )}
        <div className="mt-8 flex flex-wrap gap-4">
          <a className="btn-pixel" href={`mailto:${site.email}`}>Email ↗</a>
          <a className="btn-pixel secondary" href={site.githubUrl} target="_blank" rel="noreferrer">GitHub ↗</a>
          <a className="btn-pixel secondary" href={site.linkedinUrl} target="_blank" rel="noreferrer">LinkedIn ↗</a>
          <a className="btn-pixel secondary" href={site.resumeUrl} target="_blank" rel="noreferrer">Resume ↓</a>
          <CopyEmail />
        </div>
        <div className="pixel-card mt-16 overflow-hidden">
          <SunriseCanvas />
        </div>
        <footer className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t-[3px] border-[#2F3670] pt-6 font-[family-name:var(--font-jetbrains)] text-[13px] uppercase tracking-[0.06em] text-[#B9B6D6]">
          <p>© 2026 Vishwesh Penkar</p>
          <a href="#top" className="min-h-[44px] inline-flex items-center text-[#5cc8ff]">Back to start ▲</a>
        </footer>
      </div>
    </section>
  );
}
