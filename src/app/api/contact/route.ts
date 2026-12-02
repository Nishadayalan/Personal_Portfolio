/**
 * POST /api/contact → emails the letter to CONTACT_TO_EMAIL via Resend.
 * Env: RESEND_API_KEY, CONTACT_TO_EMAIL, optional CONTACT_FROM_EMAIL
 *      (defaults to Resend's onboarding sender, which can only deliver to the
 *       Resend account owner's address — fine for a personal contact form).
 * Abuse protection: zod validation, honeypot field, minimum fill time,
 * per-IP rate limit (in-memory, per server instance; see docs/DECISIONS.md).
 */
import { Resend } from "resend";
import { contactSchema } from "@/lib/contact-schema";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 3;
const MIN_FILL_MS = 3000;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear(); // keep memory bounded
  return false;
}

const json = (status: number, body: Record<string, unknown>) => Response.json(body, { status });

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json(400, { ok: false, error: "That letter got smudged in transit. Please try again." });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return json(400, { ok: false, error: parsed.error.issues[0]?.message ?? "Please check the form." });
  }
  const { name, email, message, website, t } = parsed.data;

  // Bots: honeypot filled or submitted impossibly fast → pretend success, send nothing.
  if (website || Date.now() - t < MIN_FILL_MS) return json(200, { ok: true });

  if (rateLimited(ip)) {
    return json(429, { ok: false, error: "The post box is full for now. Please try again in a few minutes." });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !to) {
    console.error("[contact] RESEND_API_KEY or CONTACT_TO_EMAIL is not set");
    return json(503, { ok: false, error: "The post office isn't open yet." });
  }

  const from = process.env.CONTACT_FROM_EMAIL || "NISHA.EXE Post Box <onboarding@resend.dev>";
  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from,
    to: [to],
    replyTo: email,
    subject: `New letter from ${name.slice(0, 60)} (portfolio)`,
    text: `From: ${name} <${email}>\n\n${message}\n\n— sent from the portfolio post box`,
    html: `<p><strong>From:</strong> ${escapeHtml(name)} &lt;${escapeHtml(email)}&gt;</p><pre style="font-family:inherit;white-space:pre-wrap">${escapeHtml(message)}</pre><p style="color:#888">— sent from the portfolio post box</p>`,
  });

  if (error) {
    console.error("[contact] resend error", error);
    return json(502, { ok: false, error: "The letter couldn't be delivered just now." });
  }
  return json(200, { ok: true });
}
