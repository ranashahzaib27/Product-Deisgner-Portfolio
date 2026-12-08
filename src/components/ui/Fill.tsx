import { Fragment } from "react";

/**
 * Renders copy with {{placeholders}} visibly marked, so missing facts are
 * obvious and never mistaken for real content.
 */
export function Fill({ text }: { text: string }) {
  const parts = text.split(/(\{\{[^}]+\}\})/g).filter(Boolean);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("{{") ? (
          <mark
            key={i}
            className="rounded-md border border-dashed border-muted bg-surface-3 px-1 text-fg"
            title="Placeholder: replace with real content"
          >
            {part}
          </mark>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}
