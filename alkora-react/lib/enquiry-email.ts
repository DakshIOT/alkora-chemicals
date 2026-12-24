/* Server-side enquiry email: validation + templating.
   Pure functions (no env / no transport) so they can be unit-tested
   with a mock transport. Used only by app/api/enquiry/route.ts. */

export type EnquiryType =
  | "contact"
  | "quote"
  | "quote-popup"
  | "enquiry-cart"
  | "callback"
  | "document-request";

export interface CartItem {
  code?: string;
  name?: string;
  grade?: string;
  qty?: string;
  unit?: string;
  pack?: string;
  location?: string;
  notes?: string;
}

export interface EnquiryPayload {
  type?: string;
  reference?: string;
  fields?: Record<string, unknown>;
  cart?: CartItem[];
  page?: string;
  honeypot?: string;
  submittedAt?: string;
}

export const TYPE_LABELS: Record<EnquiryType, string> = {
  contact: "Contact Enquiry",
  quote: "Request a Quote",
  "quote-popup": "Request a Quote (Popup)",
  "enquiry-cart": "Enquiry Cart — Quotation Request",
  callback: "Expert Callback Request",
  "document-request": "TDS / SDS Document Request",
};

const FIELD_LABELS: Record<string, string> = {
  name: "Name",
  company: "Company Name",
  designation: "Designation",
  mobile: "Mobile / WhatsApp",
  email: "Email",
  grade: "Selected Product / Grade",
  requirement: "Product Requirement",
  quantity: "Quantity",
  qty: "Quantity Required",
  unit: "Unit",
  pack: "Packaging Preference",
  packaging: "Packaging Preference",
  location: "Delivery Location",
  message: "Message / Additional Requirements",
  doc: "Document / Grade Requested",
  topic: "Callback Topic",
  slot: "Preferred Callback Time",
  source: "Form Source",
};

const FIELD_ORDER = [
  "name", "company", "designation", "mobile", "email", "grade", "requirement",
  "quantity", "qty", "unit", "pack", "packaging", "location",
  "doc", "topic", "slot", "message", "source",
];

export function escHtml(v: unknown): string {
  return String(v ?? "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function clean(v: unknown, max = 2000): string {
  return String(v ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max);
}

export function validEmail(v: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) && v.length <= 254;
}

export function normalizePayload(raw: unknown): {
  type: EnquiryType;
  reference: string;
  fields: Record<string, string>;
  cart: CartItem[];
  page: string;
  honeypot: string;
} {
  const p = (raw && typeof raw === "object" ? raw : {}) as EnquiryPayload;
  const type = (Object.keys(TYPE_LABELS) as EnquiryType[]).includes(p.type as EnquiryType)
    ? (p.type as EnquiryType)
    : "contact";
  const fields: Record<string, string> = {};
  const src = p.fields && typeof p.fields === "object" ? p.fields : {};
  for (const [k, v] of Object.entries(src)) {
    if (!/^[a-zA-Z][a-zA-Z0-9_]{0,40}$/.test(k)) continue;
    if (k === "includeCart" || k === "website" || k === "honeypot") continue;
    const val = clean(v);
    if (val) fields[k] = val;
  }
  const cart: CartItem[] = (Array.isArray(p.cart) ? p.cart : [])
    .slice(0, 50)
    .map((c) => ({
      code: clean(c?.code, 40), name: clean(c?.name, 160),
      grade: clean(c?.grade, 200), qty: clean(c?.qty, 40),
      unit: clean(c?.unit, 30), pack: clean(c?.pack, 120),
      location: clean(c?.location, 200), notes: clean(c?.notes, 500),
    }))
    .filter((c) => c.code || c.name || c.grade);
  const ref = clean(p.reference, 40);
  const reference = /^ALK-\d{4}-[A-Z0-9]{3,12}$/i.test(ref)
    ? ref.toUpperCase()
    : "ALK-" + new Date().getFullYear() + "-" +
      Math.random().toString(36).slice(2, 7).toUpperCase();
  return {
    type, reference, fields, cart,
    page: clean(p.page, 500),
    honeypot: clean(p.honeypot ?? (src as Record<string, unknown>).website, 200),
  };
}

export function validateEnquiry(n: ReturnType<typeof normalizePayload>): string[] {
  const errors: string[] = [];
  const f = n.fields;
  if (!f.name || f.name.length < 2) errors.push("Please enter your name.");
  // Quote forms collect the sender's company (required); designation is optional.
  if ((n.type === "quote" || n.type === "quote-popup") && (!f.company || f.company.length < 2))
    errors.push("Please enter your company name.");
  if (f.email && !validEmail(f.email)) errors.push("Enter a valid email address.");
  // Callback form has no email field; every other form collects one.
  if (n.type !== "callback" && !f.email) errors.push("Enter a valid email address.");
  const digits = (f.mobile || "").replace(/[^\d]/g, "");
  if (n.type !== "document-request" && (digits.length < 10 || digits.length > 15))
    errors.push("Enter a valid mobile number.");
  if (f.mobile && (digits.length < 10 || digits.length > 15))
    if (!errors.includes("Enter a valid mobile number."))
      errors.push("Enter a valid mobile number.");
  if (n.type === "enquiry-cart" && !n.cart.length)
    errors.push("Your enquiry cart is empty.");
  for (const c of n.cart)
    if (c.qty && !(Number(c.qty) > 0)) errors.push("Cart quantities must be more than zero.");
  return [...new Set(errors)];
}

function orderedFields(fields: Record<string, string>): [string, string][] {
  const keys = Object.keys(fields).sort((a, b) => {
    const ia = FIELD_ORDER.indexOf(a), ib = FIELD_ORDER.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });
  return keys.map((k) => [FIELD_LABELS[k] || k, fields[k]]);
}

function cartLabel(c: CartItem): string {
  return [c.code, c.name].filter(Boolean).join(" ") || c.grade || "Grade";
}

export function buildEnquiryEmail(n: ReturnType<typeof normalizePayload>, meta: {
  submittedAt?: string; page?: string;
} = {}): { subject: string; text: string; html: string } {
  const label = TYPE_LABELS[n.type];
  const who = n.fields.company || n.fields.name || "Website visitor";
  const subject = `[Alkora Website] ${label} ${n.reference} — ${who}`.slice(0, 180);
  const rows = orderedFields(n.fields);
  const when = meta.submittedAt || new Date().toISOString();

  const textLines = [
    `Alkora Chemicals — ${label}`,
    `Reference: ${n.reference}`,
    `Submitted: ${when}`,
    ...(meta.page || n.page ? [`Page: ${meta.page || n.page}`] : []),
    "",
    ...rows.map(([k, v]) => `${k}: ${v}`),
  ];
  if (n.cart.length) {
    textLines.push("", `Enquiry Cart (${n.cart.length} grade${n.cart.length === 1 ? "" : "s"}):`);
    for (const c of n.cart) {
      textLines.push(
        `- ${cartLabel(c)}` +
        (c.qty ? ` | ${c.qty} ${c.unit || ""}`.trimEnd() : "") +
        (c.pack ? ` | Packaging: ${c.pack}` : "") +
        (c.location ? ` | Delivery: ${c.location}` : "") +
        (c.notes ? ` | Notes: ${c.notes}` : ""));
    }
  }
  textLines.push("", "Reply to this email to respond to the customer directly.",
    "— Alkora Chemicals website (alkorachemicals.com)");
  const text = textLines.join("\n");

  const fieldRows = rows.map(([k, v]) =>
    `<tr><td style="padding:9px 14px;border-bottom:1px solid #eee5d8;color:#7a6a55;font-size:13px;font-weight:700;white-space:nowrap;vertical-align:top">${escHtml(k)}</td>` +
    `<td style="padding:9px 14px;border-bottom:1px solid #eee5d8;color:#1d1a16;font-size:14px;vertical-align:top">${escHtml(v).replace(/\n/g, "<br>")}</td></tr>`
  ).join("");

  const cartHtml = n.cart.length ? `
    <h3 style="margin:22px 0 10px;font-size:15px;color:#1d1a16">Enquiry Cart (${n.cart.length} grade${n.cart.length === 1 ? "" : "s"})</h3>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border:1px solid #eee5d8;border-radius:10px;overflow:hidden">
      <tr style="background:#faf3e7"><th align="left" style="padding:9px 12px;font-size:12px;color:#7a6a55">Grade</th><th align="left" style="padding:9px 12px;font-size:12px;color:#7a6a55">Quantity</th><th align="left" style="padding:9px 12px;font-size:12px;color:#7a6a55">Packaging</th><th align="left" style="padding:9px 12px;font-size:12px;color:#7a6a55">Delivery</th></tr>
      ${n.cart.map((c) => `<tr><td style="padding:9px 12px;border-top:1px solid #eee5d8;font-size:13.5px"><b>${escHtml(cartLabel(c))}</b>${c.notes ? `<br><span style="color:#7a6a55;font-size:12.5px">${escHtml(c.notes)}</span>` : ""}</td><td style="padding:9px 12px;border-top:1px solid #eee5d8;font-size:13.5px">${escHtml([c.qty, c.unit].filter(Boolean).join(" ") || "—")}</td><td style="padding:9px 12px;border-top:1px solid #eee5d8;font-size:13.5px">${escHtml(c.pack || "—")}</td><td style="padding:9px 12px;border-top:1px solid #eee5d8;font-size:13.5px">${escHtml(c.location || "—")}</td></tr>`).join("")}
    </table>` : "";

  const html = `<!doctype html><html><body style="margin:0;background:#f6efe3;font-family:Arial,Helvetica,sans-serif">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6efe3;padding:28px 12px"><tr><td align="center">
  <table role="presentation" width="640" cellpadding="0" cellspacing="0" style="max-width:640px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #ead9bf">
    <tr><td style="background:#171310;padding:22px 28px">
      <div style="color:#f39a2e;font-size:12px;font-weight:700;letter-spacing:2px">ALKORA CHEMICALS</div>
      <div style="color:#ffffff;font-size:22px;font-weight:800;margin-top:6px">${escHtml(label)}</div>
      <div style="color:#d8c9ae;font-size:13px;margin-top:6px">Reference <b style="color:#ffffff">${escHtml(n.reference)}</b> &middot; ${escHtml(when)}</div>
    </td></tr>
    <tr><td style="padding:24px 28px">
      <p style="margin:0 0 16px;color:#4c4438;font-size:14.5px;line-height:1.55">A new enquiry was submitted on <b>alkorachemicals.com</b>. Reply to this email to respond to the customer directly.</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border:1px solid #eee5d8;border-radius:10px;overflow:hidden">${fieldRows}</table>
      ${cartHtml}
      ${(meta.page || n.page) ? `<p style="margin:18px 0 0;color:#7a6a55;font-size:12.5px">Submitted from: ${escHtml(meta.page || n.page)}</p>` : ""}
    </td></tr>
    <tr><td style="background:#faf3e7;padding:16px 28px;color:#7a6a55;font-size:12.5px;line-height:1.6">
      Alkora Chemicals &middot; Shop 2B, Ground Floor, 94 Dinath Building, Cadell Road, Mahim, Mumbai 400016<br>
      info@alkorachemicals.com &middot; +91 89750 90043
    </td></tr>
  </table></td></tr></table></body></html>`;

  return { subject, text, html };
}
