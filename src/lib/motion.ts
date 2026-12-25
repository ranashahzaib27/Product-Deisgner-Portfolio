import type { Transition } from "framer-motion";

/** Base curve for every non spring animation on the site. */
export const ease = [0.22, 1, 0.36, 1] as const;

/** Durations in seconds. */
export const dur = {
  hover: 0.25,
  press: 0.2,
  modal: 0.35,
  page: 0.4,
  layout: 0.5,
  reveal: 0.7,
  counter: 1.2,
} as const;

/** Stagger steps in seconds. Every sequence stays under 500ms in total. */
export const stagger = {
  deck: 0.08,
  menu: 0.06,
  words: 0.04,
} as const;

/** Distances in px. */
export const rise = {
  reveal: 32,
  menu: 24,
  page: 16,
} as const;

export const spring = {
  deal: { type: "spring", stiffness: 260, damping: 24 },
  drag: { bounceStiffness: 400, bounceDamping: 30 },
  magnet: { stiffness: 200, damping: 18, mass: 0.6 },
  pointer: { stiffness: 150, damping: 20, mass: 0.5 },
  /** The front and back edge of a gliding pill: the front one sets off faster */
  glideLead: { type: "spring", stiffness: 520, damping: 44 },
  glideTrail: { type: "spring", stiffness: 240, damping: 30 },
  /** The search field growing out of its icon */
  expand: { type: "spring", stiffness: 320, damping: 34 },
  cursor: { stiffness: 500, damping: 40, mass: 0.4 },
} as const;

export const tBase = (duration: number = dur.hover, delay = 0): Transition => ({
  duration,
  delay,
  ease,
});

export const tLayout: Transition = { duration: dur.layout, ease };
