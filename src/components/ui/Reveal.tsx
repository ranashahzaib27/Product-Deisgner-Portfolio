import type { HTMLAttributes } from "react";

type Props = HTMLAttributes<HTMLElement> & { delay?: number; as?: "div" | "section" | "li" | "article" };

/**
 * A plain wrapper. Content stands in place from the first paint: nothing
 * fades or rises as the page scrolls.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function Reveal({ delay, as = "div", children, ...rest }: Props) {
  const Tag = as;
  return <Tag {...rest}>{children}</Tag>;
}
