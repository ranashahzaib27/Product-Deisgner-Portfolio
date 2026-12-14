"use client";

import { AnimatePresence, motion } from "framer-motion";
import { DesktopTower, DeviceMobile } from "@phosphor-icons/react";
import Image from "next/image";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { useReduced } from "@/lib/hooks";
import { dur, ease, tLayout } from "@/lib/motion";
import { dubbixTiers } from "@/lib/projects";

type Key = keyof typeof dubbixTiers;
const keys: Key[] = ["app", "studio"];
const icons = { app: DeviceMobile, studio: DesktopTower };

/** App vs Studio segmented toggle with an animated pill and crossfading panels. */
export function DubbixTiers({ color }: { color: string }) {
  const [tab, setTab] = useState<Key>("app");
  const reduced = useReduced();
  const id = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tier = dubbixTiers[tab];

  const onKey = (e: KeyboardEvent, i: number) => {
    let n = i;
    if (e.key === "ArrowRight") n = (i + 1) % keys.length;
    else if (e.key === "ArrowLeft") n = (i - 1 + keys.length) % keys.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = keys.length - 1;
    else return;
    e.preventDefault();
    setTab(keys[n]);
    tabRefs.current[n]?.focus();
  };

  return (
    <div className="rounded-3xl border border-surface-3 bg-surface-1 p-3 sm:p-6">
      <div
        role="tablist"
        aria-label="Dubbix products"
        className="inline-flex w-full rounded-full bg-black p-1 sm:w-auto"
      >
        {keys.map((k, i) => {
          const on = k === tab;
          const Icon = icons[k];
          return (
            <button
              key={k}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              role="tab"
              id={`${id}-tab-${k}`}
              aria-selected={on}
              aria-controls={`${id}-panel`}
              tabIndex={on ? 0 : -1}
              onClick={() => setTab(k)}
              onKeyDown={(e) => onKey(e, i)}
              className={`title-4 relative inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full px-4 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:flex-none ${
                on ? "text-pure-white" : "text-muted hover:text-fg"
              }`}
            >
              {on && (
                <motion.span
                  layoutId={`${id}-pill`}
                  className="absolute inset-0 rounded-full"
                  style={{ backgroundColor: color }}
                  transition={reduced ? { duration: 0 } : tLayout}
                />
              )}
              <Icon size={18} aria-hidden className="relative" />
              <span className="relative">{dubbixTiers[k].label}</span>
            </button>
          );
        })}
      </div>

      <div
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-tab-${tab}`}
        tabIndex={0}
        className="relative mt-6 rounded-xl focus-visible:outline-offset-4"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: reduced ? 0 : 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduced ? 0 : -8 }}
            transition={{ duration: dur.hover + 0.05, ease }}
          >
            <div className="px-1">
              <p className="title-3">{tier.audience}</p>
              <p className="body-3 mt-1 max-w-[680px] text-muted">{tier.intro}</p>
            </div>
            <div className="mt-6 overflow-hidden rounded-2xl">
              <Image
                src={tier.shot.src}
                alt={tier.shot.alt}
                sizes="(min-width: 1280px) 860px, 100vw"
                className="h-auto w-full"
                placeholder="blur"
              />
            </div>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {tier.features.map((f) => (
                <li key={f.title} className="rounded-2xl bg-surface-2 p-4">
                  <p className="title-3">{f.title}</p>
                  <p className="body-6 mt-1 text-muted">{f.body}</p>
                </li>
              ))}
            </ul>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
