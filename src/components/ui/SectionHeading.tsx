import type { ReactNode } from "react";

/** Section title with an optional intro and controls. It stands still as the page scrolls. */
export function SectionHeading({
  id,
  title,
  intro,
  children,
}: {
  id?: string;
  title: string;
  intro?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div className="max-w-[680px]">
        <h2 id={id} className="heading-4 sm:heading-3 lg:heading-2 pb-[0.08em]">
          {title}
        </h2>
        {intro && <p className="body-3 mt-4 text-muted">{intro}</p>}
      </div>
      {children && <div>{children}</div>}
    </div>
  );
}
