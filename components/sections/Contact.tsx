import { site } from "@/content/site";
import DropTitle from "@/components/ui/DropTitle";
import SectionSparks from "@/components/ui/SectionSpark";
import CopyEmail from "@/components/ui/CopyEmail";
import SunriseCanvas from "./SunriseCanvas";
import MailComposer from "./MailComposer";

export default function Contact() {
  return (
    <>
      <section id="contact" className="grain-paper relative section-pad bg-[#FFF7E6] text-[#15111F]" aria-labelledby="contact-title">
        <div className="mx-auto max-w-[1200px] px-5">
          <div className="flex flex-wrap items-center gap-3">
            <DropTitle id="contact-title" className="font-[family-name:var(--font-pixelify)] text-[clamp(44px,5vw,96px)] leading-[0.95]">Send a Signal</DropTitle>
            <SectionSparks sectionId="contact" />
          </div>
          <p className="mt-4 max-w-[36rem] text-[17px] leading-[1.65] text-[#15111F]/75">
            Want to talk about a project, or just compare notes? Start a new game below — it opens your mail app, nothing is stored anywhere else.
          </p>
          {site.openToInternships && (
            <p className="mt-5 inline-block border-[3px] border-[#15111F] bg-[#74C48C] px-3 py-2 font-[family-name:var(--font-jetbrains)] text-[13px] uppercase tracking-[0.06em] text-[#15111F]">
              ● Open to internships — Summer 2027
            </p>
          )}
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-start">
            <div className="flex flex-col gap-3">
              <a className="px-box inline-flex min-h-[52px] items-center justify-center bg-[#15111F] px-6 py-3 font-[family-name:var(--font-pixelify)] text-[18px] text-[#FFF7E6]" href={`mailto:${site.email}`}>Email ↗</a>
              <a className="px-box inline-flex min-h-[52px] items-center justify-center bg-[#FFF7E6] px-6 py-3 font-[family-name:var(--font-pixelify)] text-[18px] text-[#15111F]" href={site.githubUrl} target="_blank" rel="noreferrer">GitHub ↗</a>
              <a className="px-box inline-flex min-h-[52px] items-center justify-center bg-[#FFF7E6] px-6 py-3 font-[family-name:var(--font-pixelify)] text-[18px] text-[#15111F]" href={site.linkedinUrl} target="_blank" rel="noreferrer">LinkedIn ↗</a>
              <a className="px-box inline-flex min-h-[52px] items-center justify-center bg-[#F8CC47] px-6 py-3 font-[family-name:var(--font-pixelify)] text-[18px] text-[#15111F]" href={site.resumeUrl} target="_blank" rel="noreferrer">Resume ↓</a>
              <CopyEmail />
              <p className="font-[family-name:var(--font-jetbrains)] text-[13px] text-[#15111F]/80">{site.email}</p>
            </div>
            <div>
              <p className="mb-2 rotate-[-1.5deg] font-[family-name:var(--font-hand)] text-[24px] text-[#15111F]/80" aria-hidden="true">no backend, no tracking — it just opens your mail app ↓</p>
              <MailComposer />
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-[#2A2142] pb-10 text-[#FFF7E6]" aria-label="Site footer">
        <div className="mx-auto max-w-[1200px] px-5">
          <div className="overflow-hidden border-[3px] border-[#FFF7E6]/25">
            <SunriseCanvas />
          </div>
          <p className="mt-10 text-center font-[family-name:var(--font-pixelify)] text-[clamp(40px,9vw,150px)] leading-[0.95] text-[#FFF7E6]" style={{ textShadow: "6px 6px 0 #15111F" }} aria-hidden="true">
            VISHWESH PENKAR
          </p>
          <div className="mx-auto mt-5 flex w-fit items-center gap-2" aria-hidden="true">
            <span className="block h-[10px] w-24 bg-[#F8CC47]" />
            <span className="block h-[10px] w-24 bg-[#E14B3B]" />
            <span className="block h-[10px] w-24 bg-[#8ED2F2]" />
          </div>
          <p className="sr-only">Thanks for playing.</p>
          <div className="mt-10 grid gap-4 border-t-[3px] border-[#FFF7E6]/25 pt-6 text-center font-[family-name:var(--font-jetbrains)] text-[12px] uppercase tracking-[0.06em] text-[#B9AEE6] sm:grid-cols-3">
            <p>Type<span className="mt-1 block text-[#FFF7E6]">Pixelify Sans · Figtree</span></p>
            <p>Build<span className="mt-1 block text-[#FFF7E6]">Next.js static export · Canvas scheduler</span></p>
            <p>Score<span className="mt-1 block text-[#FFF7E6]">Lighthouse 99 · 100 · 100 · 100</span></p>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t-[3px] border-[#FFF7E6]/25 pt-6 font-[family-name:var(--font-jetbrains)] text-[12px] uppercase tracking-[0.06em] text-[#B9AEE6]">
            <p>© 2026 Vishwesh Penkar · Navi Mumbai</p>
            <a href="#top" className="inline-flex min-h-[44px] items-center text-[#F8CC47]">Back to start ▲</a>
          </div>
        </div>
      </footer>
    </>
  );
}
