import { HeroCopy } from "./HeroCopy";

export function FinalCta() {
  return (
    <section aria-label="Start a project" className="mx-auto max-w-6xl px-6 pt-24 pb-24">
      <div className="rounded-3xl border border-surface-3 bg-surface-1 p-6 sm:p-12">
        <HeroCopy as="h2" animate={false} />
      </div>
    </section>
  );
}
