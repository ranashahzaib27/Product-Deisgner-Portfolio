import { ArrowsClockwise, Code, PencilSimple } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { ArrowChip } from "@/components/ui/ArrowChip";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { withAi } from "@/lib/site";

const icons = [PencilSimple, Code, ArrowsClockwise];

/** How I work with AI: one real example, split into what I decided, what Claude did and what I changed. */
export function WithAi() {
  return (
    <section aria-labelledby="ai-title" id="ai" className="mx-auto max-w-6xl px-6 py-24">
      <SectionHeading id="ai-title" title={withAi.title} intro={withAi.lead}>
        <Link
          href={withAi.link.href}
          className="button-md group m-press inline-flex min-h-11 items-center gap-2 rounded-full border border-surface-3 px-4 py-2 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-3"
        >
          {withAi.link.label}
          <ArrowChip />
        </Link>
      </SectionHeading>
      <ol className="mt-12 grid gap-3 md:grid-cols-3">
        {withAi.parts.map((p, i) => {
          const Icon = icons[i];
          return (
            <li key={p.k} className="rounded-3xl border border-surface-3 bg-surface-1 p-6">
              <span aria-hidden className="inline-flex size-11 items-center justify-center rounded-full bg-surface-3">
                <Icon size={20} />
              </span>
              <h3 className="heading-6 mt-6">{p.k}</h3>
              <p className="body-3 mt-2 text-muted">{p.v}</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
