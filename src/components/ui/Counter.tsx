type Props = { value: number; prefix?: string; suffix?: string; className?: string };

/** A figure, shown as it is. Numbers never count up on view. */
export function Counter({ value, prefix = "", suffix = "", className = "" }: Props) {
  return (
    <span className={`tabular-nums ${className}`}>
      {prefix}
      {value}
      {suffix}
    </span>
  );
}
