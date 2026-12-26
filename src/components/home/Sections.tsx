import Image from "next/image";
import Link from "next/link";
import confirm from "@/assets/images/dubbix-phone-confirm.webp";
import form from "@/assets/images/dubbix-phone-details.webp";
import { ArrowChip } from "@/components/ui/ArrowChip";
import { ParallaxLayer } from "@/components/ui/Parallax";
import { Reveal } from "@/components/ui/Reveal";
import { featuredDecision } from "@/lib/site";
import { Portrait } from "./Portrait";

/* ---------------------------------------------------------------- */

/** One real decision in place of a slogan: the extra tap before a paid dub. */
export function FeaturedDecision() {
  return (
    <section aria-labelledby="decision-title" className="mx-auto max-w-6xl px-6 py-24">
      <div className="grid gap-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center lg:gap-16">
      <Reveal>
        <h2 id="decision-title" className="heading-4 sm:heading-3 lg:heading-2 max-w-[880px]">
          {featuredDecision.title}
        </h2>
        <div className="mt-6 max-w-[680px] space-y-4">
          {featuredDecision.body.map((t, i) => (
            <p key={i} className={i === 0 ? "body-3 sm:title-2 text-fg" : "body-3 text-muted"}>
              {t}
            </p>
          ))}
        </div>
        <Link
          href={featuredDecision.link.href}
          className="group button-md mt-8 inline-flex min-h-11 items-center gap-2 rounded-full border border-surface-3 px-5 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-3"
        >
          {featuredDecision.link.label}
          <ArrowChip />
        </Link>
      </Reveal>

      {/* The two real screens the story is about: the form, then the extra tap */}
      <Reveal delay={0.08}>
        <ol className="mx-auto grid max-w-[440px] grid-cols-2 items-start gap-4 sm:gap-6">
          {featuredDecision.screens.map((s, i) => (
            <li key={s.label} className={i === 1 ? "pt-10 sm:pt-16" : undefined}>
              <ParallaxLayer speed={i === 1 ? 28 : 12}>
                <Image src={i === 0 ? form : confirm} alt={s.alt} sizes="(min-width: 640px) 210px, 45vw" className="h-auto w-full" />
              </ParallaxLayer>
              <p className="caption-2 mt-4 text-center text-muted">{s.label}</p>
            </li>
          ))}
        </ol>
      </Reveal>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- */

export function About() {
  return (
    <section aria-labelledby="about-title" id="about" className="mx-auto max-w-6xl px-6 py-24">
      <div className="grid gap-12 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:items-center">
        <Portrait />
        <Reveal delay={0.08}>
          <h2 id="about-title" className="heading-4 sm:heading-3 lg:heading-2">
            About me
          </h2>
          <div className="body-3 mt-6 max-w-[680px] space-y-4 text-muted">
            <p>
              I&rsquo;m Shahzaib, a product designer based in Lahore. I started out designing websites and later led a
              team of three graphic designers at Anokhay Digital.
            </p>
            <p>
              One habit has stuck with me from graphic design. Before I start a layout, I ask myself, &ldquo;What should
              someone notice first?&rdquo;
            </p>
            <p>
              In a translated meeting, it might be who&rsquo;s speaking. For an immigration consultant starting the day,
              it might be the one document that expires tomorrow.
            </p>
            <p>
              Today I work with product managers and engineers at Qorden AI. I also built the Figma library we use
              across our products.
            </p>
          </div>
          <Link
            href="/#experience"
            className="group body-5 mt-6 inline-flex min-h-11 items-center gap-2 rounded-full text-fg hover:underline"
          >
            View my experience
            <ArrowChip />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
