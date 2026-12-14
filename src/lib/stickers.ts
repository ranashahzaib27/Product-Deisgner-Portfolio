import type { StaticImageData } from "next/image";
import idle from "@/assets/images/mascot/sticker-idle.webp";
import jump from "@/assets/images/mascot/sticker-jump.webp";
import pointing from "@/assets/images/mascot/sticker-pointing.webp";
import thinking from "@/assets/images/mascot/sticker-thinking.webp";
import wave from "@/assets/images/mascot/sticker-wave.webp";

export type Sticker = { src: StaticImageData; tilt: number };

/** One mascot pose per project, stuck on its cover like a sticker. */
const bySlug: Record<string, Sticker> = {
  dubbix: { src: wave, tilt: -8 },
  qordenate: { src: pointing, tilt: 7 },
  qsap: { src: thinking, tilt: -6 },
  hofcrm: { src: idle, tilt: 8 },
  marketpro: { src: jump, tilt: -7 },
  thekyb: { src: thinking, tilt: 6 },
  iranzameen: { src: pointing, tilt: -5 },
};

export const stickerFor = (slug: string): Sticker | undefined => bySlug[slug];
