"use client";

import { useVisitor } from "@/lib/visitor";

/** The closing question, naming the company when the visit came from a personal link. */
export function HiringTitle({ fallback }: { fallback: string }) {
  const { company } = useVisitor();
  return <>{company ? `Hiring a product designer at ${company}?` : fallback}</>;
}
