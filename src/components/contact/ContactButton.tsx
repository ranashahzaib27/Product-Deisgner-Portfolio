"use client";

import type { ReactNode } from "react";
import { useOpenContact } from "@/components/contact/ContactProvider";
import { ArrowChip } from "@/components/ui/ArrowChip";
import { MagneticButton } from "@/components/ui/MagneticButton";

/** Opens the contact form. */
export function ContactButton({ children }: { children: ReactNode }) {
  const open = useOpenContact();
  return (
    <MagneticButton onClick={open}>
      {children}
      <ArrowChip tone="dark" />
    </MagneticButton>
  );
}
