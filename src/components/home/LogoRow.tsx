import { withBase } from "@/lib/base";
import { productLogos } from "@/lib/site";

const FRAMES = 36;
/** A different turn of the mascot between each logo, so the row feels alive. */
const turns = [0, 5, 31, 2, 33, 6];

/**
 * Products Shahzaib designed, as a row of logos that glides sideways on its own, in a loop.
 * Every logo is one colour (white on dark, black on light) so different brand colours read as
 * one set. It pauses while hovered, and stands still for reduced motion.
 */
export function LogoRow() {
  const set = (copy: boolean) =>
    productLogos.map((l, i) => (
      <li key={`${copy}-${l.name}`} aria-hidden={copy || undefined} className="flex h-10 shrink-0 items-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={withBase(l.src)}
          alt={copy ? "" : l.name}
          width={l.width}
          height={l.height}
          draggable={false}
          className="h-8 w-auto max-w-[140px] object-contain opacity-70 brightness-0 invert select-none light:invert-0"
        />
        <MascotTurn frame={turns[i % turns.length]} />
      </li>
    ));

  return (
    <section aria-labelledby="logos-title" className="border-y border-surface-3 py-8">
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

/** One still turn of the cursor mascot, cut from the logo sprite, as the mark between logos. */
function MascotTurn({ frame }: { frame: number }) {
  return (
    <span aria-hidden className="mx-8 inline-block size-9 shrink-0 overflow-hidden opacity-70 sm:mx-12">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={withBase("/images/mascot-logo.webp")}
        alt=""
        width={FRAMES * 96}
        height={96}
        loading="lazy"
        className="block h-full max-w-none grayscale"
        style={{ width: `${FRAMES * 100}%`, transform: `translateX(${(-frame * 100) / FRAMES}%)` }}
      />
    </span>
  );
}
