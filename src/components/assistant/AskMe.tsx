"use client";

import { ArrowUp, ArrowUpRight, ChatCircleDots, X } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import portrait from "@/assets/images/portrait-3d-color.webp";
import { useOpenContact } from "@/components/contact/ContactProvider";
import { useReduced } from "@/lib/hooks";
import { useIntroDone } from "@/lib/intro";
import { answer, byId, fallback, greeting, starters, type Answer, type AnswerLink } from "@/lib/assistant";
import { ease } from "@/lib/motion";

type Message = { id: number; from: "me" | "bot"; text: string; links?: AnswerLink[] };

const PEEK_KEY = "ask-me-peeked";

/**
 * "Ask me": a small chat about Shahzaib's work. Answers come from the portfolio's own content
 * (lib/assistant.ts), matched in the browser, so it works on a static host and never makes
 * anything up. Non modal: the page stays usable, Escape closes it and focus returns to the button.
 */
export function AskMe() {
  const reduced = useReduced();
  const introDone = useIntroDone();
  const openContact = useOpenContact();
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [peek, setPeek] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);
  const [messages, setMessages] = useState<Message[]>([{ id: 0, from: "bot", text: greeting }]);
  const [chips, setChips] = useState<string[]>(starters);
  const [typing, setTyping] = useState(false);
  const [value, setValue] = useState("");
  const nextId = useRef(1);
  const launcher = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const titleId = useId();

  // Arrive after the hero settles; step aside for the footer, like the quick view button
  useEffect(() => {
    if (!introDone) return;
    const t = setTimeout(() => setReady(true), 1800);
    const footer = document.getElementById("site-footer");
    let io: IntersectionObserver | undefined;
    if (footer) {
      io = new IntersectionObserver(([e]) => setFooterVisible(e.isIntersecting));
      io.observe(footer);
    }
    return () => {
      clearTimeout(t);
      io?.disconnect();
    };
  }, [introDone]);

  // One gentle hint per visit, a while after arriving, gone on its own
  useEffect(() => {
    if (!ready || open) return;
    if (sessionStorage.getItem(PEEK_KEY)) return;
    const show = setTimeout(() => {
      sessionStorage.setItem(PEEK_KEY, "1");
      setPeek(true);
    }, 9000);
    const hide = setTimeout(() => setPeek(false), 16000);
    return () => {
      clearTimeout(show);
      clearTimeout(hide);
    };
  }, [ready, open]);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => input.current?.focus(), 80);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  // Keep the newest message in view
  useEffect(() => {
    const el = log.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reduced ? "auto" : "smooth" });
  }, [messages, typing, reduced]);

  function close() {
    setOpen(false);
    requestAnimationFrame(() => launcher.current?.focus());
  }

  function ask(text: string, a: Answer) {
    if (typing) return;
    setMessages((m) => [...m, { id: nextId.current++, from: "me", text }]);
    setChips([]);
    setTyping(true);
    // A short pause reads as thinking; longer answers take a touch longer
    const wait = reduced ? 0 : Math.min(450 + a.a.length * 2, 1100);
    timer.current = setTimeout(() => {
      setTyping(false);
      setMessages((m) => [...m, { id: nextId.current++, from: "bot", text: a.a, links: a.links }]);
      setChips((a.next ?? []).filter((id) => byId.has(id)));
    }, wait);
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    const q = value.trim();
    if (!q) return;
    setValue("");
    ask(q, answer(q));
  }

  const show = ready && !footerVisible;

  return (
    <>
      <AnimatePresence>
        {show && !open && (
          <motion.div
            className="fixed bottom-3 left-3 z-40 flex items-end gap-2 sm:bottom-6 sm:left-6"
            initial={{ opacity: 0, y: reduced ? 0 : 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduced ? 0 : 12, transition: { duration: 0.2, ease } }}
            transition={{ duration: 0.5, ease }}
          >
            <button
              ref={launcher}
              type="button"
              onClick={() => {
                setPeek(false);
                setOpen(true);
              }}
              aria-expanded={open}
              aria-controls={titleId}
              aria-label="Ask about Shahzaib’s work"
              className="button-sm inline-flex min-h-11 items-center gap-2 rounded-full border border-surface-3 bg-surface-1/90 p-1.5 text-fg shadow-[0_16px_40px_rgba(0,0,0,0.5)] backdrop-blur-xl transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-3 sm:py-2 sm:pr-4 sm:pl-2"
            >
              <span className="inline-flex size-8 items-center justify-center rounded-full bg-white text-black">
                <ChatCircleDots size={18} weight="fill" aria-hidden />
              </span>
              <span className="hidden sm:inline">Ask me anything</span>
            </button>
            <AnimatePresence>
              {peek && (
                <motion.p
                  role="status"
                  className="caption-1 mb-1 hidden max-w-[220px] rounded-2xl rounded-bl-md border border-surface-3 bg-surface-1 px-3 py-2 text-fg shadow-[0_16px_40px_rgba(0,0,0,0.5)] sm:block"
                  initial={{ opacity: 0, x: reduced ? 0 : -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.2, ease } }}
                  transition={{ duration: 0.4, ease }}
                >
                  Curious about a project? Ask me.
                </motion.p>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.section
            id={titleId}
            role="dialog"
            aria-modal="false"
            aria-label="Ask about Shahzaib’s work"
            data-lenis-prevent
            className="fixed inset-x-3 bottom-3 z-[80] flex h-[min(600px,calc(100dvh-96px))] flex-col overflow-hidden rounded-3xl border border-surface-3 bg-surface-1 shadow-[0_24px_60px_rgba(0,0,0,0.6)] sm:right-auto sm:bottom-6 sm:left-6 sm:w-[380px]"
            style={{ transformOrigin: "bottom left" }}
            initial={{ opacity: 0, y: reduced ? 0 : 16, scale: reduced ? 1 : 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: reduced ? 0 : 12, transition: { duration: 0.2, ease } }}
            transition={{ duration: 0.35, ease }}
          >
            {/* Header */}
            <header className="flex items-center gap-3 border-b border-surface-3 p-3 pl-4">
              <span className="relative size-10 shrink-0 overflow-hidden rounded-full bg-surface-3">
                <Image src={portrait} alt="" fill sizes="40px" className="origin-[42%_24%] scale-[1.9] object-cover" />
              </span>
              <div className="flex-1">
                <h2 className="title-4">Ask about Shahzaib</h2>
                <p className="caption-2 text-muted">Answers from this portfolio</p>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Close chat"
                className="inline-flex size-11 items-center justify-center rounded-full text-muted transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-3 hover:text-fg"
              >
                <X size={20} aria-hidden />
              </button>
            </header>

            {/* Conversation */}
            <div ref={log} role="log" aria-live="polite" aria-label="Conversation" className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
              {messages.map((m) => (
                <motion.div
                  key={m.id}
                  className={`flex max-w-[88%] flex-col gap-2 ${m.from === "me" ? "self-end items-end" : "self-start"}`}
                  initial={reduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, ease }}
                >
                  <p
                    className={`body-6 rounded-2xl px-3.5 py-2.5 ${
                      m.from === "me" ? "rounded-br-md bg-white text-black" : "rounded-bl-md bg-surface-2 text-fg"
                    }`}
                  >
                    {m.text}
                  </p>
                  {m.links && m.links.length > 0 && (
                    <ul className="flex flex-wrap gap-2">
                      {m.links.map((l) => (
                        <li key={l.label}>
                          <ChatLink
                            link={l}
                            onContact={() => {
                              setOpen(false);
                              openContact();
                            }}
                            onNavigate={() => setOpen(false)}
                          />
                        </li>
                      ))}
                    </ul>
                  )}
                </motion.div>
              ))}
              {typing && (
                <div className="flex gap-1 self-start rounded-2xl rounded-bl-md bg-surface-2 px-3.5 py-3" aria-label="Typing">
                  {[0, 1, 2].map((i) => (
                    <motion.span
                      key={i}
                      className="size-1.5 rounded-full bg-muted"
                      animate={reduced ? undefined : { opacity: [0.3, 1, 0.3], y: [0, -2, 0] }}
                      transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15, ease: "easeInOut" }}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Suggested questions */}
            {chips.length > 0 && (
              <div role="group" aria-label="Suggested questions" className="flex gap-2 overflow-x-auto px-4 pb-3 [scrollbar-width:none]">
                {chips.map((id) => {
                  const a = byId.get(id) ?? fallback;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => ask(a.q, a)}
                      className="caption-1 min-h-11 shrink-0 rounded-full border border-surface-3 px-3 text-fg transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-3"
                    >
                      {a.q}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Ask */}
            <form onSubmit={submit} className="flex items-center gap-2 border-t border-surface-3 p-3">
              <label htmlFor={`${titleId}-q`} className="sr-only">
                Ask a question about Shahzaib’s work
              </label>
              <input
                ref={input}
                id={`${titleId}-q`}
                type="text"
                autoComplete="off"
                enterKeyHint="send"
                maxLength={200}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="Ask about his work, process or results"
                className="body-6 min-h-11 flex-1 rounded-full bg-surface-2 px-4 text-fg placeholder:text-muted outline-none focus-visible:ring-1 focus-visible:ring-white/50"
              />
              <button
                type="submit"
                aria-label="Send question"
                disabled={!value.trim() || typing}
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-black transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] disabled:opacity-40"
              >
                <ArrowUp size={18} weight="bold" aria-hidden />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}

function ChatLink({ link, onContact, onNavigate }: { link: AnswerLink; onContact: () => void; onNavigate: () => void }) {
  const cls =
    "caption-1 inline-flex min-h-11 items-center gap-1.5 rounded-full border border-surface-3 px-3 py-1.5 text-fg transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-3";
  if ("action" in link) {
    return (
      <button type="button" onClick={onContact} className={cls}>
        {link.label}
      </button>
    );
  }
  if (link.external) {
    return (
      <a href={link.href} target="_blank" rel="noreferrer" className={cls}>
        {link.label}
        <ArrowUpRight size={14} aria-hidden />
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    );
  }
  return (
    <Link href={link.href} onClick={onNavigate} className={cls}>
      {link.label}
    </Link>
  );
}
