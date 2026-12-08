import { ViewTransition, type ReactNode } from "react";

/**
 * Wraps each page so route changes fade and rise 16px (400ms on the base
 * curve). Lives in every page, not the layout, so enter and exit fire.
 */
export function Page({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <main id="main" tabIndex={-1} className="focus-visible:outline-none">
        {children}
      </main>
    </ViewTransition>
  );
}
