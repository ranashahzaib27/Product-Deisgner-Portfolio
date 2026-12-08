"use client";

import { Copy } from "@phosphor-icons/react";
import { useCopyEmail } from "./Toast";

export function CopyEmailButton({ className = "" }: { className?: string }) {
  const copy = useCopyEmail();
  return (
    <button
      type="button"
      onClick={copy}
      className={`body-5 inline-flex min-h-11 items-center gap-2 rounded-full text-muted transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-fg active:scale-[0.98] ${className}`}
    >
      <Copy size={16} aria-hidden />
      Copy email
    </button>
  );
}
