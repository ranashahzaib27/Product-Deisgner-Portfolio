import { Reveal } from "@/components/ui/Reveal";
import { withBase } from "@/lib/base";
import { productLogos } from "@/lib/site";

/**
 * Products Shahzaib has worked on, as one quiet row of logos. Every logo is shown in a single
 * colour (white on dark, black on light) so different brand colours read as one set.
 */
export function LogoRow() {
  return (
    <section aria-labelledby="logos-title" className="mx-auto max-w-6xl px-6 pt-4 pb-12">
      <h2 id="logos-title" className="caption-1 text-center text-muted">
        Products I have worked on
      </h2>
      <Reveal>
        <ul className="mt-6 grid grid-cols-2 items-center gap-x-6 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
          {productLogos.map((l) => (
            <li key={l.name} className="flex h-10 items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={withBase(l.src)}
                alt={l.name}
                width={l.width}
                height={l.height}
                loading="lazy"
                draggable={false}
                className="h-auto max-h-8 w-auto max-w-[140px] opacity-70 brightness-0 invert transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] select-none hover:opacity-100 light:invert-0"
              />
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
