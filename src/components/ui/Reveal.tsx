import type { HTMLAttributes } from "react";

type Props = HTMLAttributes<HTMLElement> & { delay?: number; as?: "div" | "section" | "li" | "article" };

/**
 * Was a scroll fade-in. Sections now stand in place as the page scrolls, so the
 * page's one scroll moment (the work showcase) is the motion people notice.
 */
export function Reveal({ delay, as = "div", children, ...rest }: Props) {
  void delay;
  const Comp = as;
  return <Comp {...rest}>{children}</Comp>;
}
