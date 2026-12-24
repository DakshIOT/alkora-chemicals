import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import {
  normalizePayload, validateEnquiry, buildEnquiryEmail, validEmail,
} from "../../../lib/enquiry-email";

export const runtime = "nodejs";
/* force-static is required for the static-export (GitHub preview)
   build; in standalone production the POST handler still runs per
   request (verified locally), and GET is a build-time config snapshot.
   In the static preview the frontend fetch 404s and forms fall back
   to the WhatsApp flow. */
export const dynamic = "force-static";

/* Form email notifications -> info@alkorachemicals.com via Google
   Workspace SMTP. Credentials come ONLY from server environment
   variables (set in Hostinger), never from code or chat:
     SMTP_USER / GOOGLE_SMTP_USER   info@alkorachemicals.com
     SMTP_PASS / GOOGLE_SMTP_PASS   Google App Password (16 chars)
     SMTP_HOST / GOOGLE_SMTP_HOST   optional, default smtp.gmail.com
     SMTP_PORT / GOOGLE_SMTP_PORT   optional, default 587 (465 = SSL)
     SMTP_FROM                      optional, default SMTP_USER
     ENQUIRY_TO_EMAIL               optional, default info@alkorachemicals.com
   If user/pass are missing the enquiry is accepted and logged with
   status "queued" so the visitor UX never breaks. */

const TO_DEFAULT = "info@alkorachemicals.com";
const RATE_LIMIT = 20;               // submissions per IP …
const RATE_WINDOW_MS = 10 * 60_000; // … per 10 minutes
const hits = new Map<string, number[]>();

function env(...names: string[]): string {
  for (const n of names) {
    const v = process.env[n];
    if (v && v.trim()) return v.trim();
  }
  return "";
}

function smtpConfig() {
  const user = env("SMTP_USER", "GOOGLE_SMTP_USER");
  const pass = env("SMTP_PASS", "SMTP_PASSWORD", "GOOGLE_SMTP_PASS", "GOOGLE_SMTP_PASSWORD");
  const host = env("SMTP_HOST", "GOOGLE_SMTP_HOST") || "smtp.gmail.com";
  const port = Number(env("SMTP_PORT", "GOOGLE_SMTP_PORT") || "587");
  const from = env("SMTP_FROM", "GOOGLE_SMTP_FROM") || user;
  const to = env("ENQUIRY_TO_EMAIL", "SMTP_TO") || TO_DEFAULT;
  return { user, pass, host, port, from, to, configured: Boolean(user && pass) };
}

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (list.length >= RATE_LIMIT) { hits.set(ip, list); return true; }
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return false;
}

/* Health/config check — booleans only, never secret values. */
export async function GET(req: NextRequest) {
  void req.headers.get("host"); // force dynamic in standalone mode
  const c = smtpConfig();
  return NextResponse.json({
    ok: true, endpoint: "enquiry", emailConfigured: c.configured,
    to: c.to, host: c.host, port: c.port,
  });
}

export async function POST(req: NextRequest) {
  const len = Number(req.headers.get("content-length") || 0);
  if (len > 65_536)
    return NextResponse.json({ ok: false, error: "Request too large." }, { status: 413 });

  let raw: unknown;
  try { raw = await req.json(); }
  catch { return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 }); }

  const n = normalizePayload(raw);

  // Honeypot: bots fill the hidden field. Pretend success, send nothing.
  if (n.honeypot) {
    console.log(`[enquiry] honeypot dropped type=${n.type} ref=${n.reference}`);
    return NextResponse.json({ ok: true, status: "received", reference: n.reference });
  }

  const errors = validateEnquiry(n);
  if (errors.length)
    return NextResponse.json({ ok: false, errors }, { status: 422 });

  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim()
    || req.headers.get("x-real-ip") || "unknown";
  if (rateLimited(ip))
    return NextResponse.json(
      { ok: false, status: "rate-limited", emailDelivered: false, reference: n.reference,
        error: "Too many submissions. Please wait a few minutes or WhatsApp us." },
      { status: 429 });

  const cfg = smtpConfig();
  const { subject, text, html } = buildEnquiryEmail(n, {
    submittedAt: new Date().toISOString(),
    page: n.page || req.headers.get("referer") || "",
  });
  const replyTo = n.fields.email && validEmail(n.fields.email)
    ? { name: n.fields.name || undefined, address: n.fields.email }
    : undefined;

  if (!cfg.configured) {
    console.log(
      `[enquiry] SMTP not configured — queued (demo) type=${n.type} ref=${n.reference} ` +
      `to=${cfg.to} subject="${subject}"`);
    return NextResponse.json({
      ok: true, status: "queued", demo: true, emailDelivered: false,
      reference: n.reference,
    });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: cfg.host,
      port: cfg.port,
      secure: cfg.port === 465,          // 465 = implicit SSL, 587 = STARTTLS
      requireTLS: cfg.port !== 465,
      auth: { user: cfg.user, pass: cfg.pass },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    });
    const info = await transporter.sendMail({
      from: { name: "Alkora Chemicals Website", address: cfg.from },
      to: cfg.to,
      replyTo,
      subject, text, html,
      headers: { "X-Alkora-Reference": n.reference, "X-Alkora-Form": n.type },
    });
    console.log(`[enquiry] email sent type=${n.type} ref=${n.reference} id=${info.messageId}`);
    return NextResponse.json({
      ok: true, status: "sent", emailDelivered: true, reference: n.reference,
    });
  } catch (err) {
    const code = (err as { code?: string; responseCode?: number })?.code
      || (err as { responseCode?: number })?.responseCode || "unknown";
    console.error(`[enquiry] SMTP send failed type=${n.type} ref=${n.reference} code=${code}`);
    // Never break the visitor flow: accept + queue, WhatsApp stays available.
    return NextResponse.json({
      ok: true, status: "queued", emailDelivered: false, reference: n.reference,
    });
  }
}
