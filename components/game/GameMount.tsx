"use client";

import dynamic from "next/dynamic";

/**
 * Lazy-loads the game after first paint so the H1 stays the LCP element (spec §12).
 * The loading placeholder reserves the exact canvas height (340/420px) so the
 * mount causes zero layout shift (CLS).
 */
const HeroGameInner = dynamic(() => import("./HeroGameInner"), {
  ssr: false,
  loading: () => <div className="h-[340px] md:h-[420px]" aria-hidden="true" />,
});

export default function GameMount() {
  return <HeroGameInner />;
}
