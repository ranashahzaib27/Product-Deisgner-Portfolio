import { ArrowRight, ArrowUpRight } from "@phosphor-icons/react/ssr";

/**
 * The one link icon used across the site: a small solid square holding an
 * arrow. On hover or focus of the parent `.group`, the arrow slides out the
 * way it points and a copy slides in behind it. Transform only.
 */
export function ArrowChip({
  direction = "right",
  tone = "light",
  className = "",
}: {
  direction?: "right" | "up-right";
  /** light: white chip on dark. dark: black chip, for use on white buttons. */
  tone?: "light" | "dark";
  className?: string;
}) {
  const Icon = direction === "right" ? ArrowRight : ArrowUpRight;
  const out =
    direction === "right"
      ? "group-hover:translate-x-[140%] group-focus-visible:translate-x-[140%]"
      : "group-hover:translate-x-[140%] group-hover:-translate-y-[140%] group-focus-visible:translate-x-[140%] group-focus-visible:-translate-y-[140%]";
  const from = direction === "right" ? "-translate-x-[140%]" : "-translate-x-[140%] translate-y-[140%]";
  const into = "group-hover:translate-x-0 group-hover:translate-y-0 group-focus-visible:translate-x-0 group-focus-visible:translate-y-0";
  const motion = "transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";
  return (
    <span
      aria-hidden
      className={`relative inline-flex size-5 shrink-0 items-center justify-center overflow-hidden rounded-md ${
        tone === "light" ? "bg-white text-black" : "bg-black text-white"
      } ${className}`}
    >
      <Icon size={12} weight="bold" className={`${motion} ${out}`} />
      <Icon size={12} weight="bold" className={`absolute ${motion} ${from} ${into}`} />
    </span>
  );
}
