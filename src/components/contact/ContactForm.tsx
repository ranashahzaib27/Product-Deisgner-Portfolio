"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle, EnvelopeSimple, WarningCircle } from "@phosphor-icons/react";
import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { sendMessage, type ContactResult } from "@/app/actions";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { ease } from "@/lib/motion";
import { site } from "@/lib/site";

type Field = "name" | "email" | "message";
type Values = Record<Field, string>;
type Errors = Partial<Record<Field, string>>;
type Status = "idle" | "sending" | "sent" | "failed";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(v: Values): Errors {
  const e: Errors = {};
  if (!v.name.trim()) e.name = "Enter your name.";
  if (!v.email.trim()) e.email = "Enter your email so Shahzaib can reply.";
  else if (!EMAIL_RE.test(v.email.trim())) e.email = "Enter an email address like name@company.com.";
  if (v.message.trim().length < 10) e.message = "Write at least 10 characters about the role or project.";
  return e;
}

const fade = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.3, ease },
};

const inputCls =
  "body-3 mt-2 w-full rounded-xl border bg-surface-2 px-3 py-3 text-fg placeholder:text-muted transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus:border-white focus:outline-none focus-visible:outline-none";

export function ContactForm({ onClose }: { onClose: () => void }) {
  const [values, setValues] = useState<Values>({ name: "", email: "", message: "" });
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [serverError, setServerError] = useState<ContactResult | null>(null);
  const [, startTransition] = useTransition();
  const company = useRef<HTMLInputElement>(null);
  const successHeading = useRef<HTMLHeadingElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);

  const errors = validate(values);
  const show = (f: Field) => (submitted || touched[f]) && errors[f];

  useEffect(() => {
    if (status === "sent") successHeading.current?.focus();
    if (status === "failed") errorRef.current?.focus();
  }, [status]);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
    const errs = validate(values);
    const first = (Object.keys(errs) as Field[])[0];
    if (first) {
      document.getElementById(`contact-${first}`)?.focus();
      return;
    }
    setStatus("sending");
    setServerError(null);
    startTransition(async () => {
      // A static host (GitHub Pages) has no server, so the call itself can fail.
      const res: ContactResult = await sendMessage({ ...values, company: company.current?.value }).catch(
        () => ({ ok: false, error: "send_failed" }) as const,
      );
      if (res.ok) setStatus("sent");
      else {
        setServerError(res);
        setStatus("failed");
      }
    });
  };

  const mailto = `mailto:${site.email}?subject=${encodeURIComponent(
    `Role or project enquiry from ${values.name || "your portfolio"}`,
  )}&body=${encodeURIComponent(values.message)}`;

  return (
    <div aria-live="polite">
      <AnimatePresence mode="wait" initial={false}>
        {status === "sending" && (
          <motion.div key="sending" {...fade} role="status" aria-label="Sending your message">
            <div className="space-y-6" aria-hidden>
              {[0, 1].map((i) => (
                <div key={i}>
                  <div className="skeleton h-4 w-24 rounded-md" />
                  <div className="skeleton mt-2 h-12 w-full rounded-xl" />
                </div>
              ))}
              <div>
                <div className="skeleton h-4 w-32 rounded-md" />
                <div className="skeleton mt-2 h-32 w-full rounded-xl" />
              </div>
              <div className="skeleton h-11 w-40 rounded-full" />
            </div>
            <p className="sr-only">Sending your message</p>
          </motion.div>
        )}

        {status === "sent" && (
          <motion.div key="sent" {...fade} className="py-4">
            <CheckCircle size={40} weight="fill" aria-hidden />
            <h3 ref={successHeading} tabIndex={-1} className="heading-5 mt-4 focus-visible:outline-none">
              Message sent to Shahzaib
            </h3>
            <p className="body-3 mt-2 text-muted">
              Replies will go to <span className="text-fg">{values.email.trim()}</span>.
            </p>
            <div className="mt-8">
              <MagneticButton onClick={onClose}>Close</MagneticButton>
            </div>
          </motion.div>
        )}

        {(status === "idle" || status === "failed") && (
          <motion.form key="form" {...fade} onSubmit={onSubmit} noValidate className="space-y-6">
            {/* Honeypot, hidden from people and assistive tech */}
            <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
              <label>
                Company
                <input ref={company} type="text" name="company" tabIndex={-1} autoComplete="off" />
              </label>
            </div>

            <FieldWrap id="name" label="Name" error={show("name")}>
              <input
                id="contact-name"
                name="name"
                autoComplete="name"
                value={values.name}
                onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))}
                onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                aria-invalid={Boolean(show("name"))}
                aria-describedby={show("name") ? "contact-name-error" : undefined}
                className={`${inputCls} ${show("name") ? "border-white" : "border-[var(--field-border)]"}`}
                placeholder="Your name"
              />
            </FieldWrap>

            <FieldWrap id="email" label="Email" error={show("email")}>
              <input
                id="contact-email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={values.email}
                onChange={(e) => setValues((v) => ({ ...v, email: e.target.value }))}
                onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                aria-invalid={Boolean(show("email"))}
                aria-describedby={show("email") ? "contact-email-error" : undefined}
                className={`${inputCls} ${show("email") ? "border-white" : "border-[var(--field-border)]"}`}
                placeholder="name@company.com"
              />
            </FieldWrap>

            <FieldWrap id="message" label="Role or project details" error={show("message")}>
              <textarea
                id="contact-message"
                name="message"
                rows={5}
                value={values.message}
                onChange={(e) => setValues((v) => ({ ...v, message: e.target.value }))}
                onBlur={() => setTouched((t) => ({ ...t, message: true }))}
                aria-invalid={Boolean(show("message"))}
                aria-describedby={show("message") ? "contact-message-error" : undefined}
                className={`${inputCls} resize-y ${show("message") ? "border-white" : "border-[var(--field-border)]"}`}
                placeholder="The role or project, your team and when you would like to start"
              />
            </FieldWrap>

            {status === "failed" && (
              <div
                ref={errorRef}
                tabIndex={-1}
                role="alert"
                className="flex gap-3 rounded-2xl border border-surface-3 bg-surface-2 p-4 focus-visible:outline-none"
              >
                <WarningCircle size={20} weight="fill" className="mt-0.5 shrink-0" aria-hidden />
                <div className="body-6">
                  {serverError && !serverError.ok && serverError.error === "invalid" ? (
                    <p>Some details look incomplete. Check the fields above and send again.</p>
                  ) : serverError && !serverError.ok && serverError.error === "not_configured" ? (
                    <>
                      <p className="text-fg">The form is not connected yet, so your message was not sent.</p>
                      <p className="mt-1 text-muted">
                        <a href={mailto} className="text-fg underline underline-offset-4">
                          Email {site.email}
                        </a>{" "}
                        instead. Your message will open ready to send.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-fg">Your message could not be sent.</p>
                      <p className="mt-1 text-muted">
                        Try again in a moment, or{" "}
                        <a href={mailto} className="text-fg underline underline-offset-4">
                          email {site.email}
                        </a>{" "}
                        and your message will open ready to send.
                      </p>
                    </>
                  )}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <MagneticButton type="submit">
                {status === "failed" ? "Try again" : "Send message"}
              </MagneticButton>
              <a
                href={`mailto:${site.email}`}
                className="body-5 inline-flex min-h-11 items-center gap-2 rounded-full text-muted transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-fg"
              >
                <EnvelopeSimple size={18} aria-hidden />
                Prefer email?
              </a>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

function FieldWrap({
  id,
  label,
  error,
  children,
}: {
  id: Field;
  label: string;
  error?: string | false;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={`contact-${id}`} className="title-4">
        {label}
      </label>
      {children}
      {error && (
        <p id={`contact-${id}-error`} className="caption-2 mt-2 flex items-center gap-2 text-fg">
          <WarningCircle size={16} aria-hidden />
          {error}
        </p>
      )}
    </div>
  );
}
