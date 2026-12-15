"use client";

import { useState } from "react";
import { StickerLabels, type Sticker } from "@/components/ui/StickerLabels";
import { WordReveal } from "./WordReveal";

export type { Sticker };

/** The design principle, lit word by word, with labels dropping on once the last word lights. */
export function TaglineText({ lines, stickers }: { lines: string[]; stickers?: Sticker[] }) {
  const [done, setDone] = useState(false);
  return (
    <div className="relative max-w-[680px]">
      <WordReveal lines={lines} onDone={setDone} className="heading-3 sm:heading-2 lg:heading-1" />
      {stickers && <StickerLabels items={stickers} show={done} />}
    </div>
  );
}
