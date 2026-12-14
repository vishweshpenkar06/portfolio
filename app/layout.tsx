import type { Metadata, Viewport } from "next";
import { Pixelify_Sans, Figtree, JetBrains_Mono, Caveat } from "next/font/google";
import "./globals.css";

// Template-matched type (redesign): Pixelify Sans display + Figtree body.
const jersey = Pixelify_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-pixelify", display: "swap" });
const plex = Figtree({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-plex", display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], weight: ["500"], variable: "--font-jetbrains", display: "swap" });
const caveat = Caveat({ subsets: ["latin"], weight: ["600"], variable: "--font-hand", display: "swap" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://github.com/vishweshpenkar06/portfolio";

export const viewport: Viewport = {
  themeColor: "#2A2142",
}

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  manifest: "/manifest.webmanifest",
  title: "Vishwesh Penkar · AI/ML and Full-Stack Projects",
  description:
    "Playable night-skyline portfolio of Vishwesh Penkar: fine-tuned LLM tool routing, a from-scratch HNSW index, cited RAG, and full-stack products — measured, not marketed.",
  robots: { index: true, follow: true },
  openGraph: {
    title: "Vishwesh Penkar · AI/ML and Full-Stack Projects",
    description:
      "A playable night-skyline portfolio: walk Pip the plumber across Navi Mumbai rooftops and open eight measured builds.",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 632, alt: "Pixel night skyline over Navi Mumbai with the name Vishwesh Penkar" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Vishwesh Penkar · AI/ML and Full-Stack Projects",
    description: "A playable night-skyline portfolio of measured AI/ML and full-stack builds.",
    images: ["/og.png"],
  },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Vishwesh Penkar",
  jobTitle: "AI/ML Engineer",
  email: "mailto:vishweshpenkar2006@gmail.com",
  address: { "@type": "PostalAddress", addressLocality: "Navi Mumbai", addressCountry: "IN" },
  sameAs: [
    "https://github.com/vishweshpenkar06",
    "https://www.linkedin.com/in/vishweshpenkar14072006/",
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jersey.variable} ${plex.variable} ${jetbrains.variable} ${caveat.variable}`}>
      <body>
        <a className="skip-link" href="#builds">Skip to projects</a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
        {children}
      </body>
    </html>
  );
}
