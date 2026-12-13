"use client";

import dynamic from "next/dynamic";

/** Lazy-loads the game after first paint so the H1 stays the LCP element (spec §12). */
const HeroGameInner = dynamic(() => import("./HeroGameInner"), { ssr: false });

export default function GameMount() {
  return <HeroGameInner />;
}
