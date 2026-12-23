import type { ReactNode } from "react";
import { ParallaxLayer } from "@/components/ui/Parallax";
import { HeroMiniCards } from "./HeroMiniCards";

/**
 * The hero's two columns: the copy, then the portrait. As the page scrolls,
 * the portrait lags a little behind the copy and the two mini cards run a
 * little ahead of it, so the hero reads in three layers. The copy never drifts.
 */
export function HeroParallax({ copy, deck }: { copy: ReactNode; deck: ReactNode }) {
  return (
    <div className="mx-auto grid min-h-dvh max-w-7xl items-center gap-12 px-6 pt-24 pb-16 xl:grid-cols-[minmax(0,680px)_1fr] xl:gap-12">
      <div>{copy}</div>
      <div data-collab="deck" data-wire="image" className="relative">
        <ParallaxLayer speed={-60} fromTop>
          {deck}
        </ParallaxLayer>
        <ParallaxLayer speed={36} fromTop className="pointer-events-none absolute inset-0">
          <HeroMiniCards />
        </ParallaxLayer>
      </div>
    </div>
  );
}
