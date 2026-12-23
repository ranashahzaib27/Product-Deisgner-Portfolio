"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

/** The site's one curve, cubic-bezier(0.22, 1, 0.36, 1), for GSAP tweens that are not tied to scroll. */
export const gsapEase = "expo.out";

/** Motion that only runs when the reader has not asked for less. */
export const motionOK = "(prefers-reduced-motion: no-preference)";

/** Phones, where parallax travels less. */
export const phone = "(max-width: 639px)";

/** Seconds a scroll-tied tween takes to catch up with the scrollbar. */
export const SCRUB = 0.5;

export { gsap, ScrollTrigger };
