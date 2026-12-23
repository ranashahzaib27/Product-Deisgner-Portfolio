"use server";

import { Resend } from "resend";
import { contactEmail, type ContactAnswer } from "@/lib/contact-email";
import { site } from "@/lib/site";

export type ContactInput = { name: string; email: string; message: string; company?: string; brief?: ContactAnswer[] };

export type ContactResult =
  | { ok: true }
  | { ok: false; error: "invalid" | "not_configured" | "send_failed" };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Sends the contact form through Resend.
 * Needs RESEND_API_KEY. CONTACT_TO_EMAIL and CONTACT_FROM_EMAIL are optional.
 */
export async function sendMessage(input: ContactInput): Promise<ContactResult> {
  const name = String(input.name ?? "").trim().slice(0, 120);
  const email = String(input.email ?? "").trim().slice(0, 200);
  const message = String(input.message ?? "").trim().slice(0, 5000);

  const brief = (Array.isArray(input.brief) ? input.brief : []).slice(0, 5).map((b) => ({
    question: String(b?.question ?? "").trim().slice(0, 200),
    answer: String(b?.answer ?? "").trim().slice(0, 200),
  }));

  // Honeypot: bots fill the hidden company field. Pretend it worked.
  if (input.company) return { ok: true };

  if (!name || !EMAIL_RE.test(email) || message.length < 10) {
    return { ok: false, error: "invalid" };
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { ok: false, error: "not_configured" };

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: process.env.CONTACT_FROM_EMAIL ?? "Portfolio <onboarding@resend.dev>",
      to: process.env.CONTACT_TO_EMAIL ?? site.email,
      replyTo: email,
      subject: `New message from ${name}`,
      ...contactEmail({ name, email, message, brief }),
    });
    if (error) return { ok: false, error: "send_failed" };
    return { ok: true };
  } catch {
    return { ok: false, error: "send_failed" };
  }
}
