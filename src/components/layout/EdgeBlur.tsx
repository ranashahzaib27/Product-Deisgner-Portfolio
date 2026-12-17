/**
 * A soft lens at the top and bottom of the screen: content goes gradually out
 * of focus as it scrolls under either edge. Each edge is a stack of layers
 * whose blur doubles, each masked to its own band, so the blur ramps up
 * smoothly instead of starting at a hard line. Sits under the nav and the
 * floating buttons, ignores the pointer, and is removed when the system asks
 * for less transparency.
 */
const layers = [0.25, 0.5, 1, 2, 4, 8];

function Edge({ side }: { side: "top" | "bottom" }) {
  const n = layers.length;
  // At the top the blur is strongest at the very edge, so the gradient runs upward
  const dir = side === "top" ? "to top" : "to bottom";
  return (
    <div
      aria-hidden
      data-edge-blur
      className={`pointer-events-none fixed inset-x-0 z-30 print:hidden ${
        side === "top" ? "top-0 h-16 sm:h-20" : "bottom-0 h-20 sm:h-24"
      }`}
    >
      {layers.map((b, i) => {
        const a = (i / (n + 1)) * 100;
        const c = ((i + 1) / (n + 1)) * 100;
        const d = ((i + 2) / (n + 1)) * 100;
        const mask = `linear-gradient(${dir}, transparent ${a}%, #000 ${c}%, #000 ${Math.min(d, 100)}%${
          i < n - 1 ? `, transparent ${Math.min(((i + 3) / (n + 1)) * 100, 100)}%` : ""
        })`;
        return (
          <div
            key={b}
            className="absolute inset-0"
            style={{
              backdropFilter: `blur(${b}px)`,
              WebkitBackdropFilter: `blur(${b}px)`,
              maskImage: mask,
              WebkitMaskImage: mask,
            }}
          />
        );
      })}
    </div>
  );
}

export function EdgeBlur() {
  return (
    <>
      <Edge side="top" />
      <Edge side="bottom" />
    </>
  );
}
