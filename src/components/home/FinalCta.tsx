import Image from "next/image";
import wave from "@/assets/images/mascot/wave.webp";
import { ContactButton } from "@/components/contact/ContactButton";
import { ScrollScale } from "@/components/ui/ScrollScale";
import { hiring } from "@/lib/site";
import { HiringTitle } from "./HiringTitle";

/** The close of the home page: an invitation to talk about a role, which opens the contact form. */
export function FinalCta() {
  return (
    <section aria-labelledby="hiring-title" id="contact" className="mx-auto max-w-6xl px-6 pt-24 pb-24">
      <ScrollScale className="relative rounded-3xl border border-surface-3 bg-surface-1 p-6 sm:p-12">
        <div className="max-w-[680px]">
          <h2 id="hiring-title" className="heading-3 sm:heading-2 text-hero">
            <HiringTitle fallback={hiring.title} />
          </h2>
          <p className="body-3 sm:title-2 mt-6 text-muted">{hiring.body}</p>

          {/* Email and LinkedIn sit in the footer, right below */}
          <div className="mt-8">
            <ContactButton>Get in touch</ContactButton>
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
