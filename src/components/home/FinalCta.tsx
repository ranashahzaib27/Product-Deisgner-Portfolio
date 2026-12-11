import Image from "next/image";
import wave from "@/assets/images/mascot/wave.webp";
import { ScrollScale } from "@/components/ui/ScrollScale";
import { HeroCopy } from "./HeroCopy";

export function FinalCta() {
  return (
    <section aria-label="Start a project" className="mx-auto max-w-6xl px-6 pt-24 pb-24">
      <ScrollScale className="relative rounded-3xl border border-surface-3 bg-surface-1 p-6 sm:p-12">
        <HeroCopy as="h2" animate={false} />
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
