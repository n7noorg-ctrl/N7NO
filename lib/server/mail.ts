import "server-only";

export const mailConfigured = () => !!(process.env.RESEND_API_KEY && process.env.MAIL_FROM);

/** Sends one email through Resend. Without configuration it prints the message in development. */
export async function sendMail(to: string, subject: string, text: string, html: string) {
  if (!mailConfigured()) {
    if (process.env.NODE_ENV !== "production") console.info(`\n[mail] to ${to}: ${subject}\n${text}\n`);
    return false;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.MAIL_FROM, to: [to], subject, text, html }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) console.error("[mail] Resend error", res.status, await res.text().catch(() => ""));
  return res.ok;
}
