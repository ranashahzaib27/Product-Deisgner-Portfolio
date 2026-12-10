import { featured } from "@/lib/projects";
import { CardDeck } from "./CardDeck";
import { Collaborator } from "./Collaborator";
import { HeroCopy } from "./HeroCopy";
import { HeroParallax } from "./HeroParallax";

export function Hero() {
  return (
    <section aria-label="Introduction" className="relative overflow-x-clip">
      <HeroParallax copy={<HeroCopy />} deck={<CardDeck projects={featured} />} />
      <Collaborator />
    </section>
  );
}
