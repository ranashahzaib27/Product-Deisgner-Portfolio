/** Lays out the email a contact form message arrives as. Inline styles and tables, because mail apps drop the rest. */
export type ContactAnswer = { question: string; answer: string };
export type ContactEmail = { name: string; email: string; message: string; brief: ContactAnswer[] };

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const FONT = "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";

function row(label: string, value: string) {
  return `<tr><td style="padding:14px 0;border-top:1px solid #e8e8e8;${FONT}">
<div style="font-size:13px;line-height:18px;color:#666666">${label}</div>
<div style="font-size:16px;line-height:24px;color:#111111;padding-top:2px">${value}</div></td></tr>`;
}

export function contactEmail({ name, email, message, brief }: ContactEmail) {
  const sent = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Asia/Karachi",
  }).format(new Date());
  const reply = `mailto:${encodeURIComponent(email).replace("%40", "@")}?subject=${encodeURIComponent("Re: your message on my portfolio")}`;

  const html = `<!doctype html><html lang="en"><body style="margin:0;padding:0;background:#f4f4f5">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f5"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px"><tr><td style="padding:32px">
<div style="${FONT};font-size:14px;line-height:20px;color:#666666">Portfolio contact form</div>
<h1 style="${FONT};margin:4px 0 24px;font-size:24px;line-height:32px;font-weight:600;color:#111111">New message from ${esc(name)}</h1>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
${row("Name", esc(name))}
${row("Email", `<a href="${esc(reply)}" style="color:#111111">${esc(email)}</a>`)}
${brief.map((b) => row(esc(b.question), esc(b.answer))).join("\n")}
${row("Message", esc(message).replace(/\r?\n/g, "<br>"))}
</table>
<a href="${esc(reply)}" style="${FONT};display:inline-block;margin-top:16px;padding:12px 20px;border-radius:999px;background:#111111;color:#ffffff;font-size:15px;line-height:20px;font-weight:600;text-decoration:none">Reply by email</a>
<div style="${FONT};margin-top:24px;font-size:13px;line-height:18px;color:#666666">Sent ${sent}, Lahore time</div>
</td></tr></table></td></tr></table></body></html>`;

  const text = [
    `New message from ${name}`,
    "",
    `Name: ${name}`,
    `Email: ${email}`,
    ...brief.map((b) => `${b.question} ${b.answer}`),
    "",
    message,
    "",
    `Sent ${sent}, Lahore time`,
  ].join("\n");

  return { html, text };
}
