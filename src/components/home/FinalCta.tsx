import Image from "next/image";
import wave from "@/assets/images/mascot/wave.webp";
import { ArrowChip } from "@/components/ui/ArrowChip";
import { CopyEmailButton } from "@/components/ui/CopyEmailButton";
import { ScrollScale } from "@/components/ui/ScrollScale";
import { hiring, site } from "@/lib/site";
import { HiringTitle } from "./HiringTitle";

const linkedIn = site.socials.find((s) => s.label === "LinkedIn");

/** The close of the home page: an invitation to talk about a role, with every way to get in touch. */
export function FinalCta() {
  return (
    <section aria-labelledby="hiring-title" id="contact" className="mx-auto max-w-6xl px-6 pt-24 pb-24">
      <ScrollScale className="relative rounded-3xl border border-surface-3 bg-surface-1 p-6 sm:p-12">
        <div className="max-w-[680px]">
          <h2 id="hiring-title" className="heading-3 sm:heading-2 text-hero">
            <HiringTitle fallback={hiring.title} />
          </h2>
          <p className="body-3 sm:title-2 mt-6 text-muted">{hiring.body}</p>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2">
            <a
              href={`mailto:${site.email}`}
              className="body-3 inline-flex min-h-11 items-center break-all text-fg underline decoration-surface-3 underline-offset-4 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:decoration-white"
            >
              {site.email}
            </a>
            <CopyEmailButton />
            {linkedIn && (
              <a
                href={linkedIn.href}
                target="_blank"
                rel="noreferrer"
                className="body-5 group inline-flex min-h-11 items-center gap-2 text-muted transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-fg"
              >
                Message me on LinkedIn
                <ArrowChip direction="up-right" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            )}
          </div>
        </div>
        <Image
          src={wave}
          alt=""
          aria-hidden
          sizes="240px"
          className="pointer-events-none absolute right-12 bottom-12 hidden h-64 w-auto lg:block"
        />
      </ScrollScale>
    </section>
  );
}
