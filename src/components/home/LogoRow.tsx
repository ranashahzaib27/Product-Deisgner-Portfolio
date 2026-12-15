import { withBase } from "@/lib/base";
import { productLogos } from "@/lib/site";

/**
 * Products Shahzaib designed, as a row of logos that glides sideways on its own, in a loop.
 * Every logo is one colour (white on dark, black on light) so different brand colours read as
 * one set. It pauses while hovered, and stands still for reduced motion.
 */
export function LogoRow() {
  const set = (copy: boolean) =>
    productLogos.map((l) => (
      <li key={`${copy}-${l.name}`} aria-hidden={copy || undefined} className="flex h-10 shrink-0 items-center px-8 sm:px-12">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={withBase(l.src)}
          alt={copy ? "" : l.name}
          width={l.width}
          height={l.height}
          draggable={false}
          className="h-8 w-auto max-w-[140px] object-contain opacity-70 brightness-0 invert select-none light:invert-0"
        />
      </li>
    ));

  return (
    <section aria-labelledby="logos-title" className="pt-4 pb-12">
      <h2 id="logos-title" className="caption-1 mx-auto max-w-6xl px-6 text-center text-muted">
        Products I designed
      </h2>
      <div className="group mt-6 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
        <ul className="flex w-max animate-[marquee_40s_linear_infinite] group-hover:[animation-play-state:paused] motion-reduce:animate-none">
          {set(false)}
          {set(true)}
        </ul>
      </div>
    </section>
  );
}
