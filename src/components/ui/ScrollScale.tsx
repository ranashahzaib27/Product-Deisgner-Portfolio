import type { ReactNode } from "react";

type Props = { children: ReactNode; className?: string };

/** A plain block. Its content stands still while the page scrolls. */
export function ScrollScale({ children, className = "" }: Props) {
  return <div className={className}>{children}</div>;
}

/** A clipping frame for a picture, still at every scroll position. */
export function ScrollZoom({ children, className = "" }: Props) {
  return <div className={`overflow-hidden ${className}`}>{children}</div>;
}

/** A clipping frame for a picture, still at every scroll position. */
export function ScrollDepth({ children, className = "" }: Props) {
  return <div className={`overflow-hidden ${className}`}>{children}</div>;
}
