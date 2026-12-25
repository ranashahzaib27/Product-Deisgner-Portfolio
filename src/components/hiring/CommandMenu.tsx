"use client";

import { findSecret } from "@/lib/secrets";
import {
  ArrowRight,
  ArrowUpRight,
  ChatCircleText,
  Copy,
  FileText,
  Hash,
  IdentificationBadge,
  MagnifyingGlass,
  Moon,
  Sun,
  X,
} from "@phosphor-icons/react";
import {
  animate,
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  usePresence,
} from "framer-motion";
import { usePathname, useRouter } from "next/navigation";
import { toggleTheme, useTheme } from "@/lib/theme";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { useOpenContact } from "@/components/contact/ContactProvider";
import { scrollToId, useLenis } from "@/components/layout/SmoothScroll";
import { useCopyEmail } from "@/components/ui/Toast";
import { useDialog } from "@/lib/dialog";
import { useReduced } from "@/lib/hooks";
import { projectHref, sectionHref } from "@/lib/links";
import { ease, spring } from "@/lib/motion";
import { caseStudies } from "@/lib/projects";
import { site } from "@/lib/site";
import { useQuickView } from "./QuickView";

type Command = {
  id: string;
  group: "Projects" | "Actions" | "Go to";
  label: string;
  hint?: string;
  keywords?: string;
  icon: ReactNode;
  run: () => void;
};

/** Pass the button that was pressed and the field grows out of it. */
type Ctx = { open: (from?: HTMLElement) => void };
const CommandContext = createContext<Ctx>({ open: () => {} });
export const useCommandMenu = () => useContext(CommandContext).open;

export function CommandMenuProvider({ children }: { children: ReactNode }) {
  const [isOpen, setOpen] = useState(false);
  const [from, setFrom] = useState<HTMLElement | null>(null);
  // The panel covers the nav bar, so it takes the bar's width
  const [width, setWidth] = useState<number>();
  const place = useCallback((el?: HTMLElement) => {
    setFrom(el ?? null);
    setWidth(document.querySelector<HTMLElement>('nav[aria-label="Main"]')?.offsetWidth || undefined);
  }, []);
  const open = useCallback(
    (el?: HTMLElement) => {
      place(el);
      setOpen(true);
    },
    [place],
  );
  const close = useCallback(() => setOpen(false), []);
  useEffect(() => {
    if (isOpen) findSecret("command");
  }, [isOpen]);

  // Ctrl+K or Cmd+K from anywhere
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        // The shortcut is for people in a hurry, so it opens in place, without the growing field
        place();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [place]);

  return (
    <CommandContext.Provider value={{ open }}>
      {children}
      <AnimatePresence>{isOpen && <CommandPalette from={from} width={width} onClose={close} />}</AnimatePresence>
    </CommandContext.Provider>
  );
}

/* ------------------------------------------------------------------ */

/** Height of the field, border included: the same as the nav bar it covers. */
const FIELD = 54;
const RADIUS = FIELD / 2;

/**
 * Opens the panel out of the button that was pressed, and closes it back into it.
 * The panel lies exactly over the nav bar and is cut down to the button; the cut
 * widens to the whole bar, the magnifier rides along on its front edge, and then
 * the results unfold underneath. Only clip-path, transform and opacity change.
 */
function useExpand(from: HTMLElement | null, panel: RefObject<HTMLElement | null>, icon: RefObject<HTMLElement | null>) {
  const reduced = useReduced();
  const [present, remove] = usePresence();
  const top = useMotionValue(0);
  const right = useMotionValue(0);
  const bottom = useMotionValue(0);
  const left = useMotionValue(0);
  const opacity = useMotionValue(0);
  const text = useMotionValue(0);
  const iconX = useMotionValue(0);
  const clipPath = useMotionTemplate`inset(${top}px ${right}px ${bottom}px ${left}px round ${RADIUS}px)`;

  useLayoutEffect(() => {
    const el = panel.current;
    if (!el) return;

    /** The button, as insets of the panel. Null when there is none to grow from, or it is off screen. */
    const button = () => {
      const b = from?.getBoundingClientRect();
      if (reduced || !b?.width) return null;
      const p = el.getBoundingClientRect();
      const min = (n: number) => Math.max(0, n);
      return { top: min(b.top - p.top), left: min(b.left - p.left), right: min(p.right - b.right), bottom: min(p.bottom - b.bottom), height: p.height };
    };

    if (present) {
      const b = button();
      if (!b) {
        const all = [animate(opacity, 1, { duration: 0.12, ease }), animate(text, 1, { duration: 0 })];
        return () => all.forEach((a) => a.stop());
      }
      const at = from?.querySelector("svg")?.getBoundingClientRect();
      const to = icon.current?.getBoundingClientRect();
      // Pressed again while it was closing, it turns round from where it is
      if (opacity.get() === 0) {
        top.jump(b.top);
        left.jump(b.left);
        right.jump(b.right);
        bottom.jump(b.bottom);
        iconX.jump(at && to ? at.left - to.left : 0);
      }
      const all = [
        animate(opacity, 1, { duration: 0.1, ease }),
        animate(left, 0, spring.expand),
        animate(iconX, 0, spring.expand),
        animate(right, 0, spring.expand),
        animate(top, 0, { duration: 0.2, ease }),
        // The bar first, then what hangs under it
        animate(bottom, [null, b.height - FIELD, 0], { duration: 0.46, times: [0, 0.3, 1], ease: [ease, ease] }),
        animate(text, 1, { duration: 0.2, delay: 0.1, ease }),
      ];
      return () => all.forEach((a) => a.stop());
    }

    const b = button();
    const back = { duration: 0.22, ease };
    const all = b
      ? [
          animate(top, b.top, back),
          animate(left, b.left, back),
          animate(right, b.right, back),
          animate(bottom, b.bottom, back),
          animate(iconX, b.left, back),
          animate(text, 0, { duration: 0.1, ease }),
          animate(opacity, 0, { duration: 0.1, delay: 0.14, ease }),
        ]
      : [animate(opacity, 0, { duration: 0.12, ease })];
    let live = true;
    Promise.all(all).then(() => live && remove?.());
    return () => {
      live = false;
      all.forEach((a) => a.stop());
    };
  }, [present, remove, from, reduced, panel, icon, top, right, bottom, left, opacity, text, iconX]);

  return { panelStyle: { clipPath, opacity }, iconStyle: { x: iconX }, textStyle: { opacity: text } };
}

/** The site's search: a field that grows out of the nav's magnifier, with the results under it. */
function CommandPalette({ from, width, onClose }: { from: HTMLElement | null; width?: number; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const icon = useRef<HTMLSpanElement>(null);
  const { panelStyle, iconStyle, textStyle } = useExpand(from, panel, icon);
  const reduced = useReduced();
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useLenis();
  const openContact = useOpenContact();
  const openQuickView = useQuickView();
  const copyEmail = useCopyEmail();
  const listId = useId();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  useDialog(true, onClose, panel);

  useEffect(() => {
    input.current?.focus();
  }, []);

  const go = useCallback(
    (href: string) => {
      onClose();
      router.push(href);
    },
    [onClose, router],
  );

  const goSection = useCallback(
    (id: string) => {
      onClose();
      const isHome = pathname === "/" || pathname.endsWith("/index.html");
      if (isHome) requestAnimationFrame(() => scrollToId(lenis, id));
      else go(sectionHref(id));
    },
    [onClose, pathname, lenis, go],
  );

  const theme = useTheme();
  const commands = useMemo<Command[]>(
    () => [
      ...caseStudies.map((p) => ({
        id: `p-${p.slug}`,
        group: "Projects" as const,
        label: p.name,
        hint: p.discipline,
        keywords: `${p.summary} ${p.tags.join(" ")}`,
        icon: <span aria-hidden className="size-3 rounded-full" style={{ backgroundColor: p.color }} />,
        run: () => go(projectHref(p.slug)),
      })),
      {
        id: "a-quick",
        group: "Actions",
        label: "60-second overview",
        hint: "Experience, proof and skills",
        keywords: "recruiter cv resume summary hire",
        icon: <IdentificationBadge size={18} aria-hidden />,
        run: () => {
          onClose();
          openQuickView();
        },
      },
      {
        id: "a-copy",
        group: "Actions",
        label: "Copy email address",
        hint: site.email,
        keywords: "mail contact",
        icon: <Copy size={18} aria-hidden />,
        run: () => {
          onClose();
          copyEmail();
        },
      },
      {
        id: "a-contact",
        group: "Actions",
        label: "Get in touch",
        hint: "Send a message",
        keywords: "contact hire form message",
        icon: <ChatCircleText size={18} aria-hidden />,
        run: () => {
          onClose();
          openContact();
        },
      },
      ...(site.cvUrl
        ? [
            {
              id: "a-resume",
              group: "Actions" as const,
              label: "Download resume",
              hint: "PDF",
              keywords: "cv resume download pdf",
              icon: <FileText size={18} aria-hidden />,
              run: () => {
                onClose();
                window.open(site.cvUrl as string, "_blank", "noreferrer");
              },
            },
          ]
        : []),
      {
        id: "a-linkedin",
        group: "Actions",
        label: "Open LinkedIn",
        hint: "linkedin.com/in/shahzaibejaz",
        keywords: "profile social",
        icon: <ArrowUpRight size={18} aria-hidden />,
        run: () => {
          onClose();
          window.open(site.socials[0].href, "_blank", "noreferrer");
        },
      },
      {
        id: "a-theme",
        group: "Actions",
        label: theme === "light" ? "Switch to dark theme" : "Switch to light theme",
        hint: theme === "light" ? "Black background" : "White background",
        keywords: "theme light dark mode appearance colour color",
        icon: theme === "light" ? <Moon size={18} aria-hidden /> : <Sun size={18} aria-hidden />,
        run: () => {
          onClose();
          toggleTheme();
        },
      },
      ...[
        { id: "work", label: "Selected work" },
        { id: "experience", label: "Experience" },
        { id: "about", label: "About" },
        { id: "faq", label: "Questions" },
      ].map((s) => ({
        id: `s-${s.id}`,
        group: "Go to" as const,
        label: s.label,
        icon: <Hash size={18} aria-hidden />,
        run: () => goSection(s.id),
      })),
      ...[
        { href: "/work", label: "Work", hint: "Every project and case study" },
        { href: "/shots", label: "Shots", hint: "Every screen, on one wall" },
        { href: "/resume", label: "Resume", hint: "Experience, skills and PDF" },
      ].map((pg) => ({
        id: `g-${pg.href}`,
        group: "Go to" as const,
        label: pg.label,
        hint: pg.hint,
        keywords: "page cv screens gallery",
        icon: <Hash size={18} aria-hidden />,
        run: () => go(pg.href),
      })),
    ],
    [go, goSection, onClose, openQuickView, copyEmail, openContact, theme],
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((c) => `${c.label} ${c.hint ?? ""} ${c.keywords ?? ""}`.toLowerCase().includes(q));
  }, [commands, query]);

  const current = Math.min(active, Math.max(results.length - 1, 0));

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((current + 1) % Math.max(results.length, 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((current - 1 + results.length) % Math.max(results.length, 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      results[current]?.run();
    }
  };

  // Keep the active option in view
  useEffect(() => {
    document.getElementById(`${listId}-${current}`)?.scrollIntoView({ block: "nearest" });
  }, [current, listId]);

  let lastGroup = "";

  return (
    <div className="fixed inset-0 z-[90] flex items-start justify-center px-3 pt-3 sm:pt-4">
      <motion.div
        aria-hidden
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2, ease }}
      />
      <motion.div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label="Search the portfolio"
        className="relative w-full max-w-xl overflow-hidden rounded-[27px] border border-surface-3 bg-surface-1"
        style={{ maxWidth: width, ...panelStyle }}
      >
        <div className="flex h-[52px] items-center gap-3 border-b border-surface-3 pr-1 pl-5 sm:pr-4">
          <motion.span ref={icon} aria-hidden className="shrink-0 text-muted" style={iconStyle}>
            <MagnifyingGlass size={18} />
          </motion.span>
          <motion.input
            style={textStyle}
            ref={input}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={results.length ? `${listId}-${current}` : undefined}
            aria-autocomplete="list"
            placeholder="Search projects, experience and skills"
            className="body-3 h-full w-full min-w-0 bg-transparent text-fg placeholder:text-muted focus:outline-none focus-visible:outline-none"
          />
          <motion.kbd style={textStyle} className="caption-4 hidden shrink-0 rounded-md border border-surface-3 px-2 py-1 text-muted sm:block">
            Esc
          </motion.kbd>
          {/* Phones have no Esc key */}
          <motion.button
            type="button"
            style={textStyle}
            onClick={onClose}
            aria-label="Close search"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-muted sm:hidden"
          >
            <X size={18} aria-hidden />
          </motion.button>
        </div>

        <div data-lenis-prevent className="max-h-[min(60vh,420px)] overflow-y-auto p-2">
          {results.length ? (
            <ul id={listId} role="listbox" aria-label="Results">
              {results.map((c, i) => {
                const showGroup = c.group !== lastGroup;
                lastGroup = c.group;
                const on = i === current;
                return (
                  <li key={c.id} role="presentation">
                    {showGroup && (
                      <p role="presentation" className="caption-4 px-3 pt-3 pb-2 text-muted">
                        {c.group}
                      </p>
                    )}
                    <div
                      id={`${listId}-${i}`}
                      role="option"
                      aria-selected={on}
                      onPointerMove={() => setActive(i)}
                      onClick={() => c.run()}
                      className="relative flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 py-2"
                    >
                      {on && (
                        <motion.span
                          layoutId="command-active"
                          className="absolute inset-0 rounded-xl bg-surface-3"
                          transition={reduced ? { duration: 0 } : { duration: 0.2, ease }}
                        />
                      )}
                      <span className="relative inline-flex size-6 shrink-0 items-center justify-center text-muted">
                        {c.icon}
                      </span>
                      <span className="relative min-w-0 flex-1">
                        <span className="body-5 block truncate">{c.label}</span>
                        {c.hint && <span className="caption-2 block truncate text-muted">{c.hint}</span>}
                      </span>
                      <ArrowRight
                        size={16}
                        aria-hidden
                        className={`relative shrink-0 transition-opacity duration-200 ${on ? "opacity-100" : "opacity-0"}`}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="px-4 py-10 text-center">
              <p className="body-5">No matches. Try a project name or a skill like prototyping.</p>
            </div>
          )}
        </div>

        <div className="caption-4 hidden items-center justify-between gap-4 border-t border-surface-3 px-4 py-3 text-muted sm:flex">
          <span>Use the arrow keys to move and Enter to open</span>
          <span className="hidden sm:inline">Ctrl or ⌘ + K</span>
        </div>
      </motion.div>
    </div>
  );
}
