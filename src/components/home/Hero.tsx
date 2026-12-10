import { Collaborator } from "./Collaborator";
import { HeroAvatar } from "./HeroAvatar";
import { HeroCopy } from "./HeroCopy";
import { HeroParallax } from "./HeroParallax";

export function Hero() {
  return (
    <section aria-label="Introduction" className="relative overflow-x-clip">
      <HeroParallax copy={<HeroCopy />} deck={<HeroAvatar />} />
      <Collaborator />
    </section>
  );
}
