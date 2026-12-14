"use client";

import dynamic from "next/dynamic";

/** Lazy-loads the Sparks Run level so hero LCP stays clean (P16). */
const LevelGame = dynamic(() => import("./LevelGame"), {
  ssr: false,
  loading: () => <div className="h-[420px] border-[3px] border-[#15111F] bg-[#0F1226] md:h-[540px]" aria-hidden="true" />,
});

export default function LevelMount({ levelId = "1" }: { levelId?: "1" | "2" | "3" | "daily" }) {
  return <LevelGame key={levelId} levelId={levelId} />;
}
