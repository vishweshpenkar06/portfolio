import type { Metadata } from "next";
import { Silkscreen, IBM_Plex_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const silkscreen = Silkscreen({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-silkscreen", display: "swap" });
const plex = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-plex", display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], weight: ["500"], variable: "--font-jetbrains", display: "swap" });

export const metadata: Metadata = {
  title: "Vishwesh Penkar · AI/ML and Full-Stack Projects",
  description:
    "Playable night-skyline portfolio of Vishwesh Penkar: fine-tuned LLM tool routing, a from-scratch HNSW index, cited RAG, and full-stack products — measured, not marketed.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${silkscreen.variable} ${plex.variable} ${jetbrains.variable}`}>
      <body>
        <a className="skip-link" href="#builds">Skip to projects</a>
        {children}
      </body>
    </html>
  );
}
