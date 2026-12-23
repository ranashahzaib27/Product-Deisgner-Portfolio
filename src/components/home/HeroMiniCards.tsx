"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowChip } from "@/components/ui/ArrowChip";
import { projectHref } from "@/lib/links";
import { cardOf, featured, getProject } from "@/lib/projects";
import { useVisitor } from "@/lib/visitor";
import { hero } from "@/lib/site";

/**
 * Two small cards that float beside the portrait on wide screens. They
 * ride on the portrait's parallax layer: the first case study to read, and a
 * way to get in touch.
 */
export function HeroMiniCards() {
  const { start } = useVisitor();
  const p = (start && getProject(start)) || featured[0];
  if (!p) return null;
  const open = hero.facts.find((f) => f.toLowerCase().startsWith("open to"));
  return (
    <div className="pointer-events-none absolute inset-0 hidden xl:block">
      <div className="absolute top-[8%] -left-6">
        <Link
          href={projectHref(p.slug)}
          className="group m-lift pointer-events-auto flex w-[232px] items-center gap-3 rounded-2xl border border-surface-3 bg-surface-1/85 p-2 pr-3 backdrop-blur-md hover:bg-surface-2"
        >
          <span className="relative size-14 shrink-0 overflow-hidden rounded-xl">
            <Image src={p.cover.src} alt="" fill sizes="56px" className="object-cover" />
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="caption-2 text-muted">Start with {p.name}</span>
            <span className="title-4 truncate">{p.slug === "qordenate" ? "Speak with your mic off" : cardOf(p).title}</span>
          </span>
          <ArrowChip />
        </Link>
      </div>

      <div className="absolute -right-2 bottom-[12%]">
        <Link
          href="/#contact"
          className="group m-lift pointer-events-auto flex min-h-11 w-[216px] items-center gap-3 rounded-2xl border border-surface-3 bg-surface-1/85 p-3 backdrop-blur-md hover:bg-surface-2"
        >
          <span aria-hidden className="relative flex size-2.5 shrink-0">
            <span className="absolute inset-0 rounded-full bg-white" />
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="caption-2 text-muted">{open ?? "Hiring?"}</span>
            <span className="title-4">Email or LinkedIn</span>
          </span>
          <ArrowChip className="ml-auto" />
        </Link>
      </div>
    </div>
  );
}
