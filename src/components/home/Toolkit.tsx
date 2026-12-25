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
import { useState } from "react";
import { GlideTabs } from "@/components/ui/GlideTabs";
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
      { name: "Figma", use: "Product interfaces and prototypes at Qorden AI", icon: FigmaLogo },
      { name: "Framer", use: "Websites and interactive prototypes", icon: FramerLogo },
      { name: "Illustrator", use: "Vector graphics and icons", mark: "Ai" },
      { name: "Photoshop", use: "Photo retouching and mockups", mark: "Ps" },
      { name: "Prototyping", use: "Trying a workflow before engineering starts", icon: CursorClick },
      { name: "AI interfaces", use: "Captions, call flags and document checks", icon: Sparkle },
    ],
  },
  {
    name: "Research",
    tools: [
      { name: "Competitor research", use: "Compared more than 20 agency websites for Market Pro", icon: MagnifyingGlass },
      { name: "Client conversations", use: "Asked how clients chose a marketing agency", icon: Users },
      { name: "User roles", use: "Defined what analysts, team leads and managers need from QSAP", icon: UserFocus },
      { name: "Workflow mapping", use: "Traced a Dubbix video from script to final edit", icon: FlowArrow },
      { name: "Story mapping", use: "Connected call review, scoring and coaching in QSAP", icon: TreeStructure },
    ],
  },
  {
    name: "Brand",
    tools: [
      { name: "Illustrator", use: "Logos, icons and packaging artwork", mark: "Ai" },
      { name: "Photoshop", use: "Photography, retouching and mockups", mark: "Ps" },
      { name: "InDesign", use: "Print and stationery layouts", mark: "Id" },
      { name: "Brand identity", use: "Menus and packaging for Iran Zameen", icon: Swatches },
    ],
  },
  {
    name: "Handoff",
    tools: [
      { name: "Shared components", use: "Built the Figma library for Qorden AI", icon: Stack },
      { name: "Design specifications", use: "Documented how controls behave", icon: Ruler },
      { name: "Error states", use: "Covered failed searches and connection problems", icon: Warning },
      { name: "Themes", use: "Designed light and dark versions of HOF Global CRM", icon: Moon },
    ],
  },
];

const tabId = (name: string) => `toolkit-tab-${name.toLowerCase()}`;

/**
 * Skills and tools as a Figma file: pick a layer on the left and the
 * selected frame on the canvas swaps to show what I use it for.
 */
export function Toolkit() {
  const reduced = useReduced();
  const [active, setActive] = useState(layers[0].name);
  const layer = layers.find((l) => l.name === active) ?? layers[0];

  return (
    <section aria-labelledby="toolkit-title" className="mx-auto max-w-6xl px-6 py-24">
      <SectionHeading
        id="toolkit-title"
        title="Skills and tools"
        intro="Choose a layer to see where I’ve used each skill."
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
            <div className="overflow-x-auto">
              <GlideTabs
                kind="tabs"
                label="Toolkit layers"
                vertical
                items={layers.map((l) => ({
                  id: l.name,
                  label: (
                    <>
                      <Hash aria-hidden size={16} />
                      <span className="flex-1">{l.name}</span>
                      <span className="caption-4 tabular-nums text-muted">{l.tools.length}</span>
                    </>
                  ),
                }))}
                value={layer.name}
                onChange={setActive}
                panelId="toolkit-panel"
                tabId={tabId}
                layout="flex w-max gap-1 md:w-full md:flex-col"
                item="title-4 flex min-h-11 shrink-0 items-center gap-2 rounded-xl px-3 text-left"
                pill="bg-surface-3 text-fg"
                radius="12px"
              />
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
              aria-labelledby={tabId(layer.name)}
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
