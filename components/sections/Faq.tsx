import DropTitle from "@/components/ui/DropTitle";
import SectionSparks from "@/components/ui/SectionSpark";
import { site } from "@/content/site";

// Every answer restates facts already in content/site.ts / the Operator File — nothing invented.
const FAQS = [
  {
    q: "What does Vishwesh build?",
    a: `AI systems and full-stack products, measured end to end: a fine-tuned tool-routing model (MCPilot), a vector index written from scratch (HNSWForge), a cited RAG service (RepoPrism), and more — see The Arcade above.`,
  },
  {
    q: "Where is he based, and what is he studying?",
    a: "Navi Mumbai, India. Third-year B.E. in Computer Science (AI & ML) at Saraswati College of Engineering, expected 2028.",
  },
  {
    q: "Is he open to internships?",
    a: site.openToInternships
      ? "Yes — he is seeking a Summer 2027 internship where rigorous evaluation and full-stack delivery matter. Use Send a Signal below."
      : "Not at the moment — links below still work for project questions.",
  },
  {
    q: "Where is the code?",
    a: "Every project cards links to its GitHub repository, and the measured numbers in each game box come from those repos' own READMEs and eval harnesses.",
  },
];

export default function Faq() {
  return (
    <section id="faq" className="section-pad bg-[#FFF7E6] text-[#15111F]" style={{ paddingTop: 120, paddingBottom: 120 }} aria-labelledby="faq-title">
      <div className="mx-auto max-w-[1200px] px-5">
        <div className="flex flex-wrap items-center gap-3">
          <DropTitle id="faq-title" className="font-[family-name:var(--font-pixelify)] text-[clamp(44px,5vw,96px)] leading-[0.95]">Questions</DropTitle>
          <SectionSparks sectionId="faq" />
        </div>
        <div className="mt-10 space-y-4">
          {FAQS.map((f, i) => (
            <details key={f.q} className="px-box group bg-[#F3DFBC] p-5" data-reveal style={{ transitionDelay: `${i * 70}ms` }}>
              <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 font-[family-name:var(--font-pixelify)] text-[20px] leading-tight [&::-webkit-details-marker]:hidden">
                {f.q}
                <span aria-hidden="true" className="text-2xl transition-transform duration-300 group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 max-w-[46rem] leading-[1.65] text-[#15111F]/75">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
