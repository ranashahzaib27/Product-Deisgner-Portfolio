/**
 * What plays on the monitor in the 3D desk scene, in order. Each screen is a
 * real screen from the case study, cropped to 16:10. A tall page scrolls on
 * the glass on its own. `light` is the colour the screen throws onto the desk:
 * colour only ever comes from the work, so it follows the project.
 */
export type DeskScreen = {
  slug: string;
  /** The image, or for a tall page its parts from the top down, each at full width and resolution */
  src: string | string[];
  /** Height over width of the whole image. 0.625 is a 16:10 screen; more than that scrolls. */
  ratio: number;
  light: string;
  /** One short line about what is on the glass */
  caption: string;
};

export const deskScreens: DeskScreen[] = [
  {
    slug: "qordenate",
    src: "/images/desk/qordenate.webp",
    ratio: 0.625,
    light: "#2fb3b1",
    caption: "Translated chat beside a live meeting.",
  },
  {
    slug: "qsap",
    src: "/images/desk/qsap.webp",
    ratio: 0.625,
    light: "#4f6bff",
    caption: "The Moments Board groups calls by the issue flagged for review.",
  },
  {
    slug: "dubbix",
    src: "/images/desk/dubbix.webp",
    ratio: 0.625,
    light: "#7a5cff",
    caption: "Each speaker’s lines sit beside the video preview.",
  },
  {
    slug: "hofcrm",
    src: "/images/desk/hofcrm.webp",
    ratio: 0.625,
    light: "#8c6cff",
    caption: "The consultant’s appointments and follow-ups for the day.",
  },
  {
    slug: "thekyb",
    // 1440 x 8192 in two parts, so the page stays sharp with the screen filling the view
    src: ["/images/desk/thekyb-1.webp", "/images/desk/thekyb-2.webp"],
    ratio: 8192 / 1440,
    light: "#7ed957",
    caption: "A first look at the information a business check can return.",
  },
];

/** The first image of a screen, for a still picture. */
export const firstSrc = (s: DeskScreen) => (Array.isArray(s.src) ? s.src[0] : s.src);

/** Lamp colours in order. Each tap moves to the next one; after the last, the lamp goes off. */
export const lampColors = ["#ffe9cf", "#ff8a65", "#ff5fa2", "#9b7bff", "#4fd1c5", "#ffd166"] as const;

/** Share of the pinned scroll where the screens play, after the screen powers on and before the push-in. */
export const DESK_CYCLE = [0.14, 0.8] as const;

/** Which screen is on the glass at scroll progress p (0 to 1). */
export function screenAt(p: number, n = deskScreens.length) {
  const [a, b] = DESK_CYCLE;
  const t = (p - a) / (b - a);
  return Math.max(0, Math.min(n - 1, Math.floor(t * n)));
}
