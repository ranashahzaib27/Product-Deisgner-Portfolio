import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/ssr";
import { Page } from "@/components/layout/Page";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How the contact form on this site handles your details.",
};

export default function Privacy() {
  return (
    <Page>
      <article className="mx-auto max-w-[680px] px-6 pt-24 pb-24">
        <Link href="/" className="body-5 inline-flex min-h-11 items-center gap-2 text-muted hover:text-fg">
          <ArrowLeft size={16} aria-hidden />
          Home
        </Link>
        <h1 className="heading-3 mt-6">Privacy</h1>
        <div className="body-3 mt-8 space-y-4 text-muted">
          <p>
            This site has one form. When you send a message, your name, email address and message are delivered to{" "}
            {site.name} by email through Resend, an email delivery service. They are used only to reply to you.
          </p>
          <p>The site does not use cookies, and your details are never sold or shared.</p>
          <p>
            To have a message deleted, email{" "}
            <a href={`mailto:${site.email}`} className="text-fg underline underline-offset-4">
              {site.email}
            </a>
            .
          </p>
          <p>
            There are no analytics. Your browser only stores a few small settings on your own device: your light or
            dark theme choice, and whether you have already seen the intro and the chat hint.
          </p>
        </div>
      </article>
    </Page>
  );
}
