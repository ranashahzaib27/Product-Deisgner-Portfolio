import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/ssr";
import { Page } from "@/components/layout/Page";
import Image from "next/image";
import surprised from "@/assets/images/faces/surprised.webp";

export default function NotFound() {
  return (
    <Page>
      <section className="mx-auto flex min-h-dvh max-w-6xl flex-col items-center justify-center px-6 pt-24 pb-24 text-center">
        <span aria-hidden className="relative size-36 overflow-hidden rounded-full bg-surface-3">
          <Image src={surprised} alt="" priority fill sizes="144px" className="object-cover" />
        </span>
        <p className="body-5 mt-12 text-muted">Error 404</p>
        <h1 className="heading-3 sm:heading-2 text-hero mt-3">This page drifted off the deck</h1>
        <p className="body-3 mt-4 max-w-md text-muted">
          The link may be old or mistyped. The work is still on the home page.
        </p>
        <Link
          href="/"
          className="button-md mt-8 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-3 py-2 text-black transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[var(--ink-hover)] active:scale-[0.98]"
        >
          <ArrowLeft size={18} aria-hidden />
          Back to home
        </Link>
      </section>
    </Page>
  );
}
