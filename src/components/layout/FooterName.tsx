/** The name set across the full width of the footer. Decorative, the name is already written above it. */
export function FooterName({ name }: { name: string }) {
  return (
    <div aria-hidden className="overflow-hidden px-4 select-none">
      <p className="text-center uppercase font-semibold leading-[0.8] tracking-[-0.01em] whitespace-nowrap text-surface-3 text-[16.8vw] pb-[2vw]">
        {name}
      </p>
    </div>
  );
}
