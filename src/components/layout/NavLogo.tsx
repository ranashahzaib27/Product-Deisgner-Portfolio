"use client";

import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "framer-motion";
import { useEffect, useRef } from "react";
import { withBase } from "@/lib/base";
import { useReduced } from "@/lib/hooks";
import { useHandoff, useIntroDone } from "@/lib/intro";
import { ease } from "@/lib/motion";

/** Frames in /images/mascot-logo.webp, one full turn laid out left to right. */
const FRAMES = 36;
/** Scroll distance in px that turns the mascot once. */
const PX_PER_TURN = 900;

/**
 * The cursor mascot as the site mark. Motion layers:
 * primary   spins into place after the intro, and hops with a quick turn on hover
 * secondary the contact shadow shrinks as it lifts, the wordmark trails in
 * ambient   a slow breathing bob, and it turns with the page as you scroll,
 *           then eases back to face you when scrolling stops
 */
export function NavLogo({ children }: { children: React.ReactNode }) {
  const reduced = useReduced();
  const introDone = useIntroDone();
  const handoff = useHandoff();

  const play = useMotionValue(0); // turns driven by entrance and hover
  const scrollTurn = useMotionValue(0); // turns driven by scroll
  const lift = useMotionValue(0); // 0 grounded, 1 at the top of the hop
  const squash = useMotionValue(0); // -1 squashed, 0 rest, 1 stretched

  const frame = useTransform<number, number>([play, scrollTurn], ([p, s]) => {
    const f = Math.round((p + s) * FRAMES) % FRAMES;
    return f < 0 ? f + FRAMES : f;
  });
  const stripX = useTransform(frame, (f) => `${(-f * 100) / FRAMES}%`);
  const y = useTransform(lift, (l) => l * -5);
  const scaleX = useTransform(squash, (s) => 1 - s * 0.08);
  const scaleY = useTransform(squash, (s) => 1 + s * 0.1);
  const shadowScale = useTransform(lift, (l) => 1 - l * 0.45);
  const shadowOpacity = useTransform(lift, (l) => 0.5 - l * 0.3);

  // Scroll turns him with the page; a short pause brings him back to face front
  const { scrollY } = useScroll();
  const settle = useRef<ReturnType<typeof setTimeout> | null>(null);
  const last = useRef<number | null>(null);
  useMotionValueEvent(scrollY, "change", (v) => {
    if (reduced) return;
    const prev = last.current ?? v;
    last.current = v;
    scrollTurn.stop();
    scrollTurn.set(scrollTurn.get() + (v - prev) / PX_PER_TURN);
    if (settle.current) clearTimeout(settle.current);
    settle.current = setTimeout(() => {
      const t = scrollTurn.get();
      animate(scrollTurn, Math.round(t), { type: "spring", stiffness: 120, damping: 18 });
    }, 180);
  });
  useEffect(() => () => {
    if (settle.current) clearTimeout(settle.current);
  }, []);

  // Entrance: drop in while spinning one full turn, land with a small squash
  const entered = useRef(false);
  useEffect(() => {
    if (!introDone || reduced || entered.current) return;
    // The intro's mascot is flying here; it lands instead of dropping in
    if (handoff === "flying") return;
    entered.current = true;
    if (handoff === "landed") {
      animate(squash, [-1, 0.35, 0], { duration: 0.4, times: [0, 0.45, 1], ease: "easeOut" });
      return;
    }
    play.set(-1);
    lift.set(1);
    animate(play, 0, { duration: 0.9, ease: [0.16, 1, 0.3, 1] });
    animate(lift, 0, { duration: 0.55, ease: [0.5, 0, 0.75, 0], delay: 0.1 });
    animate(squash, [0, 0, -1, 0.35, 0], {
      duration: 0.95,
      times: [0, 0.68, 0.76, 0.88, 1],
      ease: "easeOut",
    });
  }, [introDone, handoff, reduced, play, lift, squash]);

  // Hover: anticipate, hop with a quick turn, land and settle
  const busy = useRef(false);
  const hop = async () => {
    if (reduced || busy.current) return;
    busy.current = true;
    const start = Math.round(play.get());
    await animate(squash, -0.8, { duration: 0.08, ease: "easeOut" });
    animate(squash, [0.6, 0], { duration: 0.32, ease: "easeOut" });
    animate(play, start + 1, { duration: 0.6, ease: [0.45, 0, 0.2, 1] });
    await animate(lift, 1, { duration: 0.24, ease: [0.2, 0.7, 0.3, 1] });
    await animate(lift, 0, { duration: 0.24, ease: [0.6, 0, 0.8, 0.4] });
    await animate(squash, [-0.6, 0.2, 0], { duration: 0.3, times: [0, 0.45, 1], ease: "easeOut" });
    busy.current = false;
  };

  // Keyboard focus lands on the parent link, so listen there
  const root = useRef<HTMLSpanElement>(null);
  const hopRef = useRef(hop);
  useEffect(() => {
    hopRef.current = hop;
  });
  useEffect(() => {
    const link = root.current?.closest("a");
    if (!link) return;
    const onFocus = () => link.matches(":focus-visible") && hopRef.current();
    link.addEventListener("focus", onFocus);
    return () => link.removeEventListener("focus", onFocus);
  }, []);

  const show = (introDone && handoff !== "flying") || reduced;

  return (
    <span
      ref={root}
      className="inline-flex items-center gap-2"
      onPointerEnter={(e) => e.pointerType === "mouse" && hop()}
    >
      <span aria-hidden data-nav-mascot className="relative -my-2 -ml-1 inline-block size-9 shrink-0">
        {/* contact shadow */}
        <motion.span
          className="absolute bottom-[3px] left-1/2 h-[3px] w-5 -translate-x-1/2 rounded-full bg-white/40 blur-[2px]"
          style={reduced ? { opacity: 0.35 } : { scaleX: shadowScale, opacity: shadowOpacity }}
        />
        {/* ambient breathing bob, on its own layer so it never fights the hop */}
        <motion.span
          className="absolute inset-0 block"
          animate={reduced ? undefined : { y: [0, -1.5, 0] }}
          transition={{ duration: 3.2, ease: "easeInOut", repeat: Infinity }}
        >
          <motion.span
            className="absolute inset-0 block overflow-hidden"
            style={reduced ? undefined : { y, scaleX, scaleY, originY: 1 }}
            initial={false}
            animate={{ opacity: show ? 1 : 0 }}
            transition={{ duration: handoff === "landed" ? 0 : 0.2, ease }}
          >
            <motion.img
              src={withBase("/images/mascot-logo.webp")}
              alt=""
              width={FRAMES * 96}
              height={96}
              draggable={false}
              className="block h-full max-w-none select-none"
              style={{ width: `${FRAMES * 100}%`, x: reduced ? "0%" : stripX }}
            />
          </motion.span>
        </motion.span>
      </span>
      <motion.span
        initial={false}
        animate={show ? { opacity: 1, x: 0 } : { opacity: 0, x: reduced ? 0 : -6 }}
        transition={{ duration: 0.45, ease, delay: show && !reduced ? 0.18 : 0 }}
      >
        {children}
      </motion.span>
    </span>
  );
}
