"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { MagnifyingGlass } from "@phosphor-icons/react";
import { useOpenContact } from "@/components/contact/ContactProvider";
import { useCommandMenu } from "@/components/hiring/CommandMenu";
import { useQuickView } from "@/components/hiring/QuickView";
import { useGlide } from "@/components/ui/useGlide";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { NavLogo } from "./NavLogo";
import { withBase } from "@/lib/base";
import { useReduced } from "@/lib/hooks";
import { dur, ease, rise, stagger } from "@/lib/motion";
import { quickView, site } from "@/lib/site";
import { scrollToId, useLenis } from "./SmoothScroll";

/** Home sections are anchors; pages carry their own href. */
const links: readonly { id: "work" | "about" | "resume"; label: string; href?: string }[] = [
  { id: "work", label: "Work", href: "/work" },
  { id: "about", label: "About & experience" },
  { id: "resume", label: "Resume", href: "/resume" },
];

type Id = (typeof links)[number]["id"];

function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState<Id | null>(null);
  useEffect(() => {
    if (!enabled) return;
    const els = links
      .map((l) => document.getElementById(l.id))
      .filter((el): el is HTMLElement => Boolean(el));
    const visible = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => visible.set(e.target.id, e.isIntersecting));
        const current = links.find((l) => visible.get(l.id));
        setActive(current ? current.id : null);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [enabled]);
  return active;
}

export function Nav() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const lenis = useLenis();
  const openContact = useOpenContact();
  const openCommand = useCommandMenu();
  const openQuickView = useQuickView();
  const reduced = useReduced();
  const [menuOpen, setMenuOpen] = useState(false);
  const sectionActive = useActiveSection(isHome);
  const active: Id | null = isHome
    ? sectionActive
    : pathname.startsWith("/work")
      ? "work"
      : pathname.startsWith("/resume")
        ? "resume"
        : null;
  // One pill marks the page you are on, a softer one follows the mouse
  const bar = useRef<HTMLUListElement>(null);
  const [hover, setHover] = useState<Id | null>(null);
  const pillLayer = useGlide(bar, active);
  const ghostLayer = useGlide(bar, hover === active || reduced ? null : hover);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Close the menu on route change and on Escape
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenuOpen(false);
  }
  useEffect(() => {
    if (!menuOpen) return;
    lenis?.stop();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      lenis?.start();
    };
  }, [menuOpen, lenis]);

  const onAnchor = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (!isHome) return; // let Next navigate to /#id
    e.preventDefault();
    setMenuOpen(false);
    history.replaceState(null, "", `#${id}`);
    // Wait a frame so the scroll lock is released after the menu closes
    requestAnimationFrame(() => scrollToId(lenis, id));
  };

  const startProject = () => {
    setMenuOpen(false);
    openContact();
  };

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-3 sm:top-4">
        <nav
          aria-label="Main"
          data-glass data-wire="nav" className="pointer-events-auto flex w-full max-w-xl items-center justify-between gap-2 rounded-full border border-surface-3 bg-black/60 p-1 backdrop-blur-xl md:w-auto md:max-w-none"
        >
          <Link
            href="/"
            className="title-4 inline-flex min-h-11 items-center gap-2 rounded-full px-3"
            aria-current={isHome ? "page" : undefined}
          >
            <NavLogo>
              {/* The handwritten signature is the wordmark; white on transparent, inverted on the light theme */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={withBase("/images/shahzaib-signature.png")}
                alt={site.fullName}
                width={683}
                height={313}
                draggable={false}
                className="-my-1 block h-10 w-auto select-none light:invert"
              />
            </NavLogo>
          </Link>

          <div className="relative isolate hidden md:block">
            <motion.span aria-hidden className="pointer-events-none absolute inset-0 bg-surface-2" style={ghostLayer} />
            <motion.span aria-hidden data-glide-pill className="pointer-events-none absolute inset-0 bg-surface-3" style={pillLayer} />
            <ul ref={bar} onPointerLeave={() => setHover(null)} className="relative flex items-center">
              {links.map((l) => {
                const isActive = active === l.id;
                return (
                  <li key={l.id}>
                    <Link
                      href={l.href ?? (isHome ? `#${l.id}` : `/#${l.id}`)}
                      data-glide={l.id}
                      onClick={l.href ? undefined : (e) => onAnchor(e, l.id)}
                      onPointerEnter={(e) => e.pointerType === "mouse" && setHover(l.id)}
                      aria-current={isActive ? (isHome && !l.href ? "location" : "page") : undefined}
                      className={`title-4 inline-flex min-h-11 items-center rounded-full px-3 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isActive ? "text-fg" : "text-muted hover:text-fg"
                      }`}
                    >
                      {l.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={(e) => {
                setMenuOpen(false);
                openCommand(e.currentTarget);
              }}
              aria-label="Search the portfolio (Ctrl or Command plus K)"
              aria-haspopup="dialog"
              aria-keyshortcuts="Control+K Meta+K"
              className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full text-muted transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-3 hover:text-fg md:px-3"
            >
              <MagnifyingGlass size={18} aria-hidden />
              <kbd aria-hidden className="caption-4 hidden rounded-md border border-surface-3 px-2 py-0.5 md:block">⌘K</kbd>
            </button>
            <div className="hidden md:block">
              <MagneticButton size="sm" onClick={startProject}>
                Get in touch
              </MagneticButton>
            </div>
            <ThemeToggle />
            <MenuToggle ref={toggleRef} open={menuOpen} onToggle={() => setMenuOpen((o) => !o)} />
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            className="fixed inset-0 z-40 flex flex-col bg-black/90 px-6 pt-24 pb-10 backdrop-blur-2xl md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.25, ease } }}
            transition={{ duration: dur.hover, ease }}
          >
            <nav aria-label="Mobile">
              <ul className="space-y-2">
                {[...links, { id: "contact", label: "Get in touch" }, { id: "quick", label: quickView.title }].map((l, i) => (
                  <motion.li
                    key={l.id}
                    initial={{ opacity: 0, y: reduced ? 0 : rise.menu }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: dur.reveal, ease, delay: Math.min(i * stagger.menu, 0.4) }}
                  >
                    {l.id === "quick" ? (
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          openQuickView();
                        }}
                        className="heading-3 inline-flex min-h-11 items-center py-2 text-left text-muted"
                      >
                        {l.label}
                      </button>
                    ) : l.id === "contact" ? (
                      <button
                        type="button"
                        onClick={startProject}
                        className="heading-3 inline-flex min-h-11 items-center py-2 text-left"
                      >
                        {l.label}
                      </button>
                    ) : (
                      <Link
                        href={"href" in l && l.href ? l.href : isHome ? `#${l.id}` : `/#${l.id}`}
                        onClick={"href" in l && l.href ? () => setMenuOpen(false) : (e) => onAnchor(e, l.id)}
                        aria-current={active === l.id || ("href" in l && l.href === pathname) ? "page" : undefined}
                        className={`heading-3 inline-flex min-h-11 items-center py-2 ${
                          active === l.id || ("href" in l && l.href === pathname) ? "text-fg" : "text-muted"
                        }`}
                      >
                        {l.label}
                      </Link>
                    )}
                  </motion.li>
                ))}
              </ul>
            </nav>
            <motion.div
              className="mt-auto space-y-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: dur.reveal, ease, delay: 0.3 }}
            >
              {site.cvUrl && (
                <a href={site.cvUrl} download className="title-2 inline-flex min-h-11 items-center">
                  Download resume (PDF)
                </a>
              )}
              <a href={`mailto:${site.email}`} className="body-3 inline-flex min-h-11 items-center break-all">
                {site.email}
              </a>
              <ul className="flex gap-6">
                {site.socials.map((s) => (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noreferrer"
                      className="body-5 inline-flex min-h-11 items-center text-muted"
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/** Two lines that morph into an X. */
function MenuToggle({
  open,
  onToggle,
  ref,
}: {
  open: boolean;
  onToggle: () => void;
  ref: React.Ref<HTMLButtonElement>;
}) {
  const t = { duration: 0.3, ease };
  return (
    <button
      ref={ref}
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-controls="mobile-menu"
      aria-label={open ? "Close menu" : "Open menu"}
      className="relative inline-flex size-11 items-center justify-center rounded-full bg-surface-3 md:hidden"
    >
      <motion.span
        aria-hidden
        className="absolute h-0.5 w-4 rounded-full bg-white"
        initial={false}
        animate={open ? { y: 0, rotate: 45 } : { y: -3, rotate: 0 }}
        transition={t}
      />
      <motion.span
        aria-hidden
        className="absolute h-0.5 w-4 rounded-full bg-white"
        initial={false}
        animate={open ? { y: 0, rotate: -45 } : { y: 3, rotate: 0 }}
        transition={t}
      />
    </button>
  );
}
