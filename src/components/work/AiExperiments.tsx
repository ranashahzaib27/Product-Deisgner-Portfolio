import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/ssr";
import deskDark from "@/assets/images/desk-still-dark.webp";
import deskLight from "@/assets/images/desk-still-light.webp";

const link =
  "button-md group m-press inline-flex min-h-11 items-center gap-2 rounded-full border border-surface-3 px-4 whitespace-nowrap hover:bg-surface-3";

/** The playable pieces, each linking to the part of the case study it sits in */
const demos = [
  { q: "Which case would you open first?", project: "HOF Global CRM", href: "/work/hofcrm#manager" },
  { q: "Is one more tap worth it?", project: "Dubbix Mobile", href: "/work/dubbix-mobile#decision" },
  { q: "Did “Fine” mean the problem was solved?", project: "Qorden QSAP", href: "/work/qsap#transcript" },
];

/** Things made with AI, one line each. Only what is on this site and can be opened. */
export function AiExperiments() {
  return (
    <section aria-labelledby="ai-title" id="ai-experiments" className="mx-auto max-w-6xl px-6 pb-24">
      <h2 id="ai-title" className="heading-4 sm:heading-3">
        Built with AI
      </h2>
      <p className="body-3 mt-4 max-w-[680px] text-muted">Two things I made with Claude for this site. You can use both of them.</p>
      <div className="mt-8 grid gap-3 lg:grid-cols-2">
        <article className="flex flex-col overflow-hidden rounded-3xl border border-surface-3 bg-surface-1">
          <div className="relative aspect-[16/10]">
            <Image src={deskDark} alt="A 3D desk at night: a monitor showing Qordenate, a keyboard, a mug, a calendar, a lamp with a pull cord and a dial" fill placeholder="blur" sizes="(min-width: 1024px) 560px, 100vw" className="object-cover light:hidden" />
            <Image src={deskLight} alt="The same 3D desk in daylight" fill placeholder="blur" sizes="(min-width: 1024px) 560px, 100vw" className="hidden object-cover light:block" />
          </div>
          <div className="flex flex-1 flex-col items-start p-6">
            <h3 className="heading-6">A desk you can use</h3>
            <p className="body-3 mt-2 mb-6 text-muted">
              Turn the dial, pull the lamp cord or type a project name. The monitor shows my real screens.
            </p>
            <Link href="/#desk-title" className={`${link} mt-auto`}>
              Go to the desk
              <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
        </article>
        <article className="flex flex-col rounded-3xl border border-surface-3 bg-surface-1 p-6">
          <h3 className="heading-6">Case studies you can try</h3>
          <p className="body-3 mt-2 text-muted">
            I turned three design decisions into small working screens. Each one asks you a question first.
          </p>
          <ul className="mt-6 flex flex-1 flex-col gap-2">
            {demos.map((d) => (
              <li key={d.href} className="flex-1">
                <Link
                  href={d.href}
                  className="group m-lift flex h-full min-h-20 items-center justify-between gap-4 rounded-2xl border border-surface-3 p-4 hover:bg-surface-2"
                >
                  <span>
                    <span className="title-2 block">{d.q}</span>
                    <span className="body-6 mt-1 block text-muted">{d.project}</span>
                  </span>
                  <ArrowRight size={18} aria-hidden className="shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  );
}
