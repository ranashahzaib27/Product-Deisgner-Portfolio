"use client";

import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { ViewTransition, useEffect, useRef, useState } from "react";
import { useMediaQuery, useReduced, useRichMotion } from "@/lib/hooks";
import { useIntroDone } from "@/lib/intro";
import { dur, ease, spring, stagger } from "@/lib/motion";
import type { Project } from "@/lib/projects";

// Deal the cards once per visit; coming back to the page shows them fanned.
let hasDealt = false;

type Props = { projects: Project[] };

export function CardDeck({ projects }: Props) {
  const rich = useRichMotion();
  const reduced = useReduced();
  const small = !useMediaQuery("(min-width: 640px)");
  const wrap = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(520);
  const [hovered, setHovered] = useState<number | null>(null);
  const [deal] = useState(() => !hasDealt);
  const ready = useIntroDone();

  useEffect(() => {
    hasDealt = true;
  }, []);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Pointer position over the hero, normalised to -0.5..0.5 and smoothed
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, spring.pointer);
  const sy = useSpring(py, spring.pointer);
  const rotateY = useTransform(sx, [-0.5, 0.5], [-6, 6]);
  const rotateX = useTransform(sy, [-0.5, 0.5], [6, -6]);

  useEffect(() => {
    if (!rich) {
      px.set(0);
      py.set(0);
      return;
    }
    const section = wrap.current?.closest("section") ?? document.body;
    const onMove = (e: PointerEvent) => {
      const r = section.getBoundingClientRect();
      px.set((e.clientX - r.left) / r.width - 0.5);
      py.set((e.clientY - r.top) / r.height - 0.5);
    };
    const onLeave = () => {
      px.set(0);
      py.set(0);
    };
    section.addEventListener("pointermove", onMove as EventListener);
    section.addEventListener("pointerleave", onLeave);
    return () => {
      section.removeEventListener("pointermove", onMove as EventListener);
      section.removeEventListener("pointerleave", onLeave);
    };
  }, [rich, px, py]);

  const cardW = small ? 200 : 240;
  const cardH = small ? 272 : 320;
  const step = Math.max(36, Math.min(104, (width - cardW - 16) / 3));

  return (
    <div
      ref={wrap}
      className="relative h-[360px] w-full sm:h-[440px]"
      style={{ perspective: 1200 }}
      role="list"
      aria-label="Selected projects"
    >
      <motion.div
        className="absolute inset-0"
        style={{ rotateX: rich ? rotateX : 0, rotateY: rich ? rotateY : 0, transformStyle: "preserve-3d" }}
      >
        {projects.map((p, i) => (
          <DeckCard
            key={p.slug}
            project={p}
            index={i}
            count={projects.length}
            step={step}
            cardW={cardW}
            cardH={cardH}
            deal={deal}
            ready={ready}
            rich={rich}
            reduced={reduced}
            hovered={hovered}
            setHovered={setHovered}
            pointerX={sx}
            pointerY={sy}
          />
        ))}
      </motion.div>
    </div>
  );
}

type CardProps = {
  project: Project;
  index: number;
  count: number;
  step: number;
  cardW: number;
  cardH: number;
  deal: boolean;
  ready: boolean;
  rich: boolean;
  reduced: boolean;
  hovered: number | null;
  setHovered: (i: number | null) => void;
  pointerX: MotionValue<number>;
  pointerY: MotionValue<number>;
};

function DeckCard({
  project: p,
  index: i,
  count,
  step,
  cardW,
  cardH,
  deal,
  ready,
  rich,
  reduced,
  hovered,
  setHovered,
  pointerX,
  pointerY,
}: CardProps) {
  const k = i - (count - 1) / 2; // -1.5, -0.5, 0.5, 1.5
  const isHover = hovered === i;
  const dimmed = hovered !== null && !isHover;
  const dragged = useRef(false);

  // Fanned resting pose
  const pose = { x: k * step, y: Math.abs(k) * 14, rotate: k * 7 };

  // Cards further forward move more for depth
  const depth = 6 + i * 4;
  const parX = useTransform(pointerX, [-0.5, 0.5], [-depth, depth]);
  const parY = useTransform(pointerY, [-0.5, 0.5], [-depth * 0.6, depth * 0.6]);

  const light = p.onColor === "light";
  // Where a card waits before the deal (held there until the intro lifts)
  const stacked = reduced ? { opacity: 0, ...pose, scale: 1 } : { opacity: 0, x: 0, y: 48, rotate: 0, scale: 0.92 };

  return (
    <motion.div
      role="listitem"
      className="absolute top-1/2 left-1/2"
      style={{
        width: cardW,
        height: cardH,
        marginLeft: -cardW / 2,
        marginTop: -cardH / 2,
        zIndex: isHover ? 20 : i,
      }}
      initial={deal ? stacked : false}
      animate={
        deal && !ready
          ? stacked
          : {
              opacity: 1,
              x: pose.x,
              y: pose.y + (isHover && !reduced ? -28 : 0),
              rotate: isHover && !reduced ? pose.rotate * 0.4 : pose.rotate,
              scale: isHover && !reduced ? 1.05 : 1,
            }
      }
      transition={
        reduced
          ? { duration: 0.3, ease }
          : {
              default: { ...spring.deal, delay: deal ? 0.15 + i * stagger.deck : 0 },
              opacity: { duration: dur.hover, ease, delay: deal ? 0.15 + i * stagger.deck : 0 },
            }
      }
    >
      <motion.div className="size-full" style={rich ? { x: parX, y: parY } : undefined}>
        <motion.div
          className="size-full"
          drag={rich}
          dragSnapToOrigin
          dragElastic={0.35}
          dragTransition={spring.drag}
          whileDrag={{ scale: 1.06, cursor: "grabbing" }}
          onDragStart={() => {
            dragged.current = true;
          }}
        >
          <Link
            href={`/work/${p.slug}`}
            draggable={false}
            data-cursor="View"
            aria-label={`${[p.name, p.discipline, p.years].filter(Boolean).join(", ")}. Open case study`}
            onPointerEnter={() => setHovered(i)}
            onPointerLeave={() => setHovered(null)}
            onFocus={() => setHovered(i)}
            onBlur={() => setHovered(null)}
            onClick={(e) => {
              if (dragged.current) {
                e.preventDefault();
                dragged.current = false;
              }
            }}
            onPointerDown={() => {
              dragged.current = false;
            }}
            className="block size-full rounded-3xl focus-visible:outline-offset-4"
          >
            <ViewTransition name={`project-${p.slug}`} share="morph" default="none">
              <div
                className="relative flex size-full flex-col rounded-3xl p-3 shadow-[0_24px_48px_rgba(0,0,0,0.5)]"
                style={{ backgroundColor: p.color, color: light ? "#FFFFFF" : "#000000" }}
              >
                {/* Dims cards that are not hovered, without making them see through */}
                <motion.span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 z-10 rounded-3xl bg-black"
                  initial={false}
                  animate={{ opacity: dimmed ? 0.55 : 0 }}
                  transition={{ duration: dur.hover, ease }}
                />
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-black/10">
                  <Image
                    src={p.cover.src}
                    alt=""
                    fill
                    sizes="240px"
                    style={{ objectPosition: p.cover.focus }}
                    className="pointer-events-none object-cover"
                    priority={i < 2}
                    draggable={false}
                  />
                </div>
                <div className="mt-auto px-1 pb-1">
                  <p className="title-2">{p.name}</p>
                  <p className={`caption-2 mt-0.5 ${light ? "text-pure-white" : "text-pure-black/70"}`}>
                    {p.discipline}
                  </p>
                  <p className={`caption-4 mt-3 ${light ? "text-pure-white" : "text-pure-black/70"}`}>{p.years}</p>
                </div>
              </div>
            </ViewTransition>
          </Link>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
