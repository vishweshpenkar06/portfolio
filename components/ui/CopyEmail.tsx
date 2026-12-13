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
    <button type="button" onClick={copy} className="btn-pixel secondary">
      Copy email
    </button>
  );
}
