import type { ReactNode } from "react";

/** The hero's two columns: the copy, then the card deck. Both stay put as the page scrolls. */
export function HeroParallax({ copy, deck }: { copy: ReactNode; deck: ReactNode }) {
  return (
    <div className="mx-auto grid min-h-dvh max-w-7xl items-center gap-12 px-6 pt-24 pb-16 xl:grid-cols-[minmax(0,680px)_1fr] xl:gap-12">
      <div>{copy}</div>
      <div data-collab="deck" data-wire="image">{deck}</div>
    </div>
  );
}
