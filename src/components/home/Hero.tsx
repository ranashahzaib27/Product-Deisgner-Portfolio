import { featured } from "@/lib/projects";
import { CardDeck } from "./CardDeck";
import { HeroCopy } from "./HeroCopy";

export function Hero() {
  return (
    <section aria-label="Introduction" className="relative overflow-x-clip">
      <div className="mx-auto grid min-h-dvh max-w-7xl items-center gap-12 px-6 pt-24 pb-16 xl:grid-cols-[minmax(0,680px)_1fr] xl:gap-12">
        <HeroCopy />
        <CardDeck projects={featured} />
      </div>
    </section>
  );
}
