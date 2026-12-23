/* Small helpers for movement, kept free of three.js. */

/** Move a towards b at a rate that does not depend on the frame rate. */
export const damp = (a: number, b: number, lambda: number, dt: number) => a + (b - a) * (1 - Math.exp(-lambda * dt));

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** A weight on a spring: give it somewhere to be and it gets there with a little life. */
export class Spring {
  v = 0;
  constructor(
    public x: number,
    private stiffness = 180,
    private friction = 18,
    public to = x,
  ) {}
  step(dt: number) {
    // Short steps, so a slow frame can't make the spring blow up
    for (let left = Math.min(dt, 0.05); left > 0; left -= 0.008) {
      const h = Math.min(left, 0.008);
      this.v += (-this.stiffness * (this.x - this.to) - this.friction * this.v) * h;
      this.x += this.v * h;
    }
    return this.x;
  }
}
