"use client";

import { useSparks } from "./SparkContext";
import { sfx } from "@/game/sound";
import { site } from "@/content/site";

export default function CopyEmail() {
  const { showToast, soundOn } = useSparks();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      showToast("Copied");
      sfx.open(soundOn);
    } catch {
      showToast(`Email: ${site.email}`);
    }
  };

  return (
    <button type="button" onClick={copy} className="px-box inline-flex min-h-[52px] items-center justify-center bg-[#FFF7E6] px-6 py-3 font-[family-name:var(--font-pixelify)] text-[18px] text-[#15111F]">
      Copy email
    </button>
  );
}
