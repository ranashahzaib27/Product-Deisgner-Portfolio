import type { ReactNode } from "react";
import { ParallaxLayer } from "@/components/ui/Parallax";
import { HeroMiniCards } from "./HeroMiniCards";

/**
 * The hero's two columns: the copy, then the portrait. As the page scrolls,
 * the portrait and the two mini cards beside it lag a little behind the
 * copy, so the hero reads in two layers. The text itself never drifts.
 */
export function HeroParallax({ copy, deck }: { copy: ReactNode; deck: ReactNode }) {
  return (
    <div className="mx-auto grid min-h-dvh max-w-7xl items-center gap-12 px-6 pt-24 pb-16 xl:grid-cols-[minmax(0,680px)_1fr] xl:gap-12">
      <div>{copy}</div>
      <div data-collab="deck" data-wire="image" className="relative">
        <ParallaxLayer speed={-60} className="relative">
          {deck}
          <HeroMiniCards />
        </ParallaxLayer>
      </div>
    </div>
  );
}
