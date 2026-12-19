"use client";

import {
  CursorClick,
  FigmaLogo,
  FlowArrow,
  FramerLogo,
  Hash,
  MagnifyingGlass,
  Moon,
  Ruler,
  Sparkle,
  Stack,
  Swatches,
  TreeStructure,
  UserFocus,
  Users,
  Warning,
  type Icon,
} from "@phosphor-icons/react";
import { AnimatePresence, motion } from "framer-motion";
import { useRef, useState, type KeyboardEvent } from "react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useReduced } from "@/lib/hooks";
import { ease } from "@/lib/motion";

type Tool = { name: string; use: string; icon?: Icon; mark?: string };
type Layer = { name: string; tools: Tool[] };

/** Every line comes from the case studies or the resume. */
const layers: Layer[] = [
  {
    name: "Design",
    tools: [
      { name: "Figma", use: "Product UI, prototypes and the Qorden AI design system", icon: FigmaLogo },
      { name: "Framer", use: "Websites and interactive prototypes", icon: FramerLogo },
      { name: "Prototyping", use: "Clickable flows to try an idea before it is built", icon: CursorClick },
      { name: "AI interfaces", use: "Agent confidence scores, live captions and AI recaps", icon: Sparkle },
    ],
  },
  {
    name: "Research",
    tools: [
      { name: "Competitive research", use: "20+ competitor sites reviewed for Market Pro", icon: MagnifyingGlass },
      { name: "Client interviews", use: "Learned why Market Pro's clients chose the agency", icon: Users },
      { name: "Personas", use: "Natalie, the QA manager QSAP was designed around", icon: UserFocus },
      { name: "Workflow mapping", use: "Dubbix mapped from first idea to global distribution", icon: FlowArrow },
      { name: "Story maps", use: "A user story map of every QSAP module", icon: TreeStructure },
    ],
  },
  {
    name: "Brand",
    tools: [
      { name: "Illustrator", use: "Logos, icons and packaging artwork", mark: "Ai" },
      { name: "Photoshop", use: "Imagery, retouching and mockups", mark: "Ps" },
      { name: "InDesign", use: "Print and stationery layouts", mark: "Id" },
      { name: "Brand identity", use: "Iran Zameen across menu, packaging, stationery and print", icon: Swatches },
    ],
  },
  {
    name: "Handoff",
    tools: [
      { name: "Design systems", use: "The shared Figma component library at Qorden AI", icon: Stack },
      { name: "Annotated specs", use: "Developer ready Figma files, screen by screen", icon: Ruler },
      { name: "Every state", use: "Empty, not found, lost connection and 404 states for QSAP", icon: Warning },
      { name: "Light and dark", use: "A full dark theme alongside the HOF CRM light screens", icon: Moon },
    ],
  },
];

/**
 * Skills and tools as a Figma file: pick a layer on the left and the
 * selected frame on the canvas swaps to show what I use it for.
 */
export function Toolkit() {
  const reduced = useReduced();
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const layer = layers[active];

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (active + step + layers.length) % layers.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <section aria-labelledby="toolkit-title" className="mx-auto max-w-6xl px-6 py-24">
      <SectionHeading
        id="toolkit-title"
        title="Skills and tools"
        intro="What I reach for, and what I use it for. Pick a layer."
      />

      <div className="mt-12 overflow-hidden rounded-3xl border border-surface-3 bg-surface-1">
        {/* Title bar */}
        <div aria-hidden className="flex items-center gap-4 border-b border-surface-3 px-4 py-3">
          <span className="flex gap-1.5">
            {[0, 1, 2].map((i) => (
              <span key={i} className="size-3 rounded-full bg-surface-3" />
            ))}
          </span>
          <span className="caption-2 text-muted">shahzaib-toolkit.fig</span>
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)] md:grid-cols-[220px_minmax(0,1fr)]">
          {/* Layers panel */}
          <div className="border-b border-surface-3 p-3 md:border-r md:border-b-0">
            <p className="caption-2 px-3 pt-1 pb-2 text-muted">Layers</p>
            <div
              role="tablist"
              aria-label="Toolkit layers"
              aria-orientation="vertical"
              onKeyDown={onKey}
              className="flex gap-1 overflow-x-auto md:flex-col"
            >
              {layers.map((l, i) => {
                const on = i === active;
                return (
                  <button
                    key={l.name}
                    ref={(el) => {
                      tabs.current[i] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`toolkit-tab-${i}`}
                    aria-selected={on}
                    aria-controls="toolkit-panel"
                    tabIndex={on ? 0 : -1}
                    onClick={() => setActive(i)}
                    className={`title-4 flex min-h-11 shrink-0 items-center gap-2 rounded-xl px-3 text-left transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      on ? "bg-surface-3 text-fg" : "text-muted hover:bg-surface-2 hover:text-fg"
                    }`}
                  >
                    <Hash aria-hidden size={16} />
                    <span className="flex-1">{l.name}</span>
                    <span className="caption-4 tabular-nums text-muted">{l.tools.length}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Canvas */}
          <div
            className="relative min-h-[340px] bg-surface-2 p-6 sm:p-10"
            style={{ backgroundImage: "radial-gradient(var(--surface-3) 1px, transparent 1px)", backgroundSize: "20px 20px" }}
          >
            <div
              role="tabpanel"
              id="toolkit-panel"
              aria-labelledby={`toolkit-tab-${active}`}
              className="relative mt-4"
            >
              {/* The selected frame: name tag and handles, like Figma */}
              <span aria-hidden className="caption-4 absolute -top-7 left-0 rounded-md bg-white px-2 py-0.5 text-black">
                {layer.name}
              </span>
              <div aria-hidden className="pointer-events-none absolute -inset-2 rounded-sm border border-white">
                {["-top-1 -left-1", "-top-1 -right-1", "-bottom-1 -left-1", "-bottom-1 -right-1"].map((c) => (
                  <span key={c} className={`absolute size-2 border border-white bg-black ${c}`} />
                ))}
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.ul
                  key={layer.name}
                  className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3"
                  initial="hidden"
                  animate="shown"
                  exit={{ opacity: 0, transition: { duration: 0.15, ease } }}
                  variants={{ shown: { transition: { staggerChildren: reduced ? 0 : 0.05 } } }}
                >
                  {layer.tools.map((t) => (
                    <motion.li
                      key={t.name}
                      variants={{
                        hidden: { opacity: 0, y: reduced ? 0 : 12 },
                        shown: { opacity: 1, y: 0, transition: { duration: 0.4, ease } },
                      }}
                      className="flex items-center gap-3 rounded-xl border border-surface-3 bg-surface-1 p-3"
                    >
                      <span
                        aria-hidden
                        className="title-4 flex size-11 shrink-0 items-center justify-center rounded-lg bg-surface-3"
                      >
                        {t.icon ? <t.icon size={22} /> : t.mark}
                      </span>
                      <span className="min-w-0">
                        <span className="title-4 block">{t.name}</span>
                        <span className="caption-2 mt-0.5 block text-muted">{t.use}</span>
                      </span>
                    </motion.li>
                  ))}
                </motion.ul>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
