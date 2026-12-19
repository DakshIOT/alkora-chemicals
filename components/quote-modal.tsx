"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { categories, gradeBySlug, gradesByCategory, SITE } from "@/lib/data";
import { useCart } from "./cart-context";

export interface QuotePrefill { gradeSlug?: string; categorySlug?: string; context?: string }
interface QuoteCtx { openQuote: (prefill?: QuotePrefill) => void }
const Ctx = createContext<QuoteCtx | null>(null);
export function useQuote() { const c = useContext(Ctx); if (!c) throw new Error("useQuote must be used inside QuoteProvider"); return c; }

/** Every "Request a Quote" CTA: opens the short popup form. */
export function QuoteButton({ children, className, prefill, ariaLabel }: { children: ReactNode; className?: string; prefill?: QuotePrefill; ariaLabel?: string }) {
  const { openQuote } = useQuote();
  return <button type="button" className={className} aria-haspopup="dialog" aria-label={ariaLabel}
    onClick={() => openQuote(prefill)}>{children}</button>;
}

const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
const phoneOk = (v: string) => { const d = v.replace(/\D/g, ""); return d.length >= 10 && d.length <= 15; };
type Errors = Partial<Record<string, string>>;

/**
 * SHORT quote popup — essential fields only, fits one screen, NO internal
 * scrolling on desktop or mobile. Company, packaging, delivery location and
 * other detail fields live on the full /request-a-quote page and enquiry cart.
 */
export function QuoteProvider({ children }: { children: ReactNode }) {
  const { items, clear } = useCart();
  const [open, setOpen] = useState(false);
  const [submittedCart, setSubmittedCart] = useState<typeof items>([]);
  const [form, setForm] = useState({ name: "", mobile: "", email: "", product: "", quantity: "", unit: "kg", message: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "loading" | "success">("idle");
  const [reference, setReference] = useState("");
  const dialogRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openQuote = useCallback((p: QuotePrefill = {}) => {
    if (closeTimer.current) { clearTimeout(closeTimer.current); closeTimer.current = null; }
    setSubmittedCart([]);
    returnFocus.current = document.activeElement as HTMLElement | null;
    setErrors({}); setStatus("idle"); setReference("");
    const grade = p.gradeSlug ? gradeBySlug(p.gradeSlug) : undefined;
    setForm((f) => ({ ...f,
      product: grade ? grade.slug : p.categorySlug ? `cat:${p.categorySlug}` : f.product,
      message: p.context && !f.message.includes(p.context) ? `Enquiry for: ${p.context}.` : f.message }));
    setOpen(true);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    if (closeTimer.current) { clearTimeout(closeTimer.current); closeTimer.current = null; }
    setStatus((s) => (s === "loading" ? "idle" : s));
    requestAnimationFrame(() => { returnFocus.current?.focus?.(); });
  }, []);

  // Scroll lock + Escape + focus trap while open.
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    const dialog = dialogRef.current;
    const focusables = () => Array.from(dialog?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])') ?? [])
      .filter((el) => el.offsetParent !== null || el === document.activeElement);
    const t = setTimeout(() => { dialog?.querySelector<HTMLElement>("input, select, textarea")?.focus(); }, 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); close(); return; }
      if (e.key !== "Tab") return;
      const els = focusables(); if (!els.length) return;
      const first = els[0], last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey, true);
    return () => { clearTimeout(t); document.removeEventListener("keydown", onKey, true);
      document.documentElement.style.overflow = prevOverflow; document.body.style.overflow = prevBodyOverflow; };
  }, [open, close, status]);

  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const productLabel = useMemo(() => {
    if (!form.product) return "";
    if (form.product === "recommendation") return "Not sure — need recommendation";
    if (form.product.startsWith("cat:")) return categories.find((c) => c.slug === form.product.slice(4))?.name ?? form.product;
    return gradeBySlug(form.product)?.name ?? form.product;
  }, [form.product]);

  const cartLines = items.map((i) => { const g = gradeBySlug(i.gradeSlug); return g ? { item: i, grade: g } : null; }).filter(Boolean) as Array<{ item: typeof items[number]; grade: NonNullable<ReturnType<typeof gradeBySlug>> }>;
  const cartOneLine = cartLines.length
    ? `Enquiry cart: ${cartLines.length} item${cartLines.length > 1 ? "s" : ""} — ${cartLines.slice(0, 2).map(({ grade }) => grade.code).join(", ")}${cartLines.length > 2 ? ` +${cartLines.length - 2} more` : ""} · included`
    : "";

  const validate = (): Errors => {
    const er: Errors = {};
    if (form.name.trim().length < 2) er.name = "Enter your name.";
    if (!phoneOk(form.mobile)) er.mobile = "Enter a valid mobile (10+ digits).";
    if (!emailOk(form.email)) er.email = "Enter a valid email.";
    if (!form.product && cartLines.length === 0) er.product = "Select a product or grade.";
    if (form.quantity && !(Number(form.quantity) > 0)) er.quantity = "Positive number only.";
    return er;
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const er = validate(); setErrors(er);
    if (Object.keys(er).length) {
      const firstKey = Object.keys(er)[0];
      dialogRef.current?.querySelector<HTMLElement>(`[name="${firstKey}"]`)?.focus();
      return;
    }
    setStatus("loading");
    const ref = `ALK-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    // INTEGRATION POINT: POST to email/CRM API (info@alkorachemicals.com) when domain/email are connected.
    try { sessionStorage.setItem("alkora-last-enquiry", JSON.stringify({ type: "quote-popup", reference: ref, ...form, productLabel, cart: items, submittedAt: new Date().toISOString() })); } catch {}
    const snapshot = items.map((i) => ({ ...i }));
    closeTimer.current = setTimeout(() => { setReference(ref); setSubmittedCart(snapshot); setStatus("success"); if (snapshot.length) clear(); }, 650);
  };

  const summaryText = [
    `Hello Alkora Chemicals, I would like a quotation.`,
    reference ? `Reference: ${reference}` : "",
    `Name: ${form.name}`, `Mobile: ${form.mobile}`, `Email: ${form.email}`,
    productLabel ? `Product: ${productLabel}` : "",
    form.quantity ? `Quantity: ${form.quantity} ${form.unit}` : "",
    ...(status === "success" ? submittedCart : items).map((item) => { const grade = gradeBySlug(item.gradeSlug); return grade ? `Cart: ${grade.name} — ${item.quantity} ${item.unit}, ${item.packaging}${item.deliveryLocation ? `, deliver to ${item.deliveryLocation}` : ""}` : ""; }).filter(Boolean),
    form.message ? `Message: ${form.message}` : "",
  ].filter(Boolean).join("\n");

  const field = (key: keyof typeof form, label: string, control: ReactNode, required = false, full = false) => (
    <div className={`field${full ? " full" : ""}`}>
      <label htmlFor={`quote-${key}`}>{label}{required ? " *" : ""}</label>
      {control}
      {errors[key] && <p className="enh-field-error" id={`quote-${key}-error`} role="alert">{errors[key]}</p>}
    </div>
  );
  const inputProps = (key: keyof typeof form) => ({
    id: `quote-${key}`, name: key, value: form[key], onChange: set(key),
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `quote-${key}-error` : undefined,
  } as const);

  return <Ctx.Provider value={{ openQuote }}>{children}
    {open && <div className="quote-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="quote-dialog quote-dialog--short" role="dialog" aria-modal="true" aria-labelledby="quote-title" aria-describedby="quote-sub"
        ref={dialogRef} data-lenis-prevent>
        <button type="button" className="quote-close" aria-label="Close request a quote form" onClick={close}>×</button>
        {status === "success" ? <div className="quote-success">
          <div className="tick" aria-hidden="true">✓</div>
          <h2 id="quote-title">Thank You — Enquiry Received</h2>
          <p id="quote-sub">Reference <span className="alk-ref">{reference}</span></p>
          <p className="quote-success-note">Our team will get in touch regarding product suitability and commercial details, typically within one to two business days.</p>
          <div className="quote-success-actions">
            <a className="btn btn--olive" target="_blank" rel="noreferrer"
              href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(summaryText)}`}>Send via WhatsApp</a>
            <a className="btn btn--ghost"
              href={`mailto:${SITE.email}?subject=${encodeURIComponent(`Quotation request ${reference} — Alkora Chemicals`)}&body=${encodeURIComponent(summaryText)}`}>Send via Email</a>
            <button type="button" className="btn btn--orange" onClick={close}>Done</button>
          </div>
        </div> : <>
          <p className="eyebrow">Request a Quote</p>
          <h2 id="quote-title">Tell Us Your Resin Requirements</h2>
          <p id="quote-sub" className="quote-sub">Share the essentials — our team replies with suitability and commercial details.</p>
          {cartOneLine && <p className="quote-cart-line" aria-label="Enquiry cart summary">{cartOneLine}</p>}
          <form onSubmit={submit} noValidate>
            <div className="form-grid quote-grid">
              {field("name", "Name", <input {...inputProps("name")} autoComplete="name" placeholder="Your name" required />, true)}
              {field("mobile", "Mobile", <input {...inputProps("mobile")} autoComplete="tel" inputMode="tel" placeholder="+91 …" required />, true)}
              {field("email", "Email", <input {...inputProps("email")} type="email" autoComplete="email" placeholder="you@company.com" required />, true)}
              <div className="field"><label htmlFor="quote-quantity">Quantity</label>
                <div className="quote-qty">
                  <input {...inputProps("quantity")} type="number" min={0} step="any" inputMode="decimal" placeholder="e.g. 2000" />
                  <select id="quote-unit" name="unit" aria-label="Quantity unit" value={form.unit} onChange={set("unit")}>
                    <option value="kg">kg</option><option value="tonnes">tonnes</option>
                  </select>
                </div>
                {errors.quantity && <p className="enh-field-error" id="quote-quantity-error" role="alert">{errors.quantity}</p>}
              </div>
              {field("product", "Product / Grade", <select {...inputProps("product")} required={cartLines.length === 0}>
                <option value="" disabled>Select a product or grade</option>
                {categories.map((c) => <optgroup key={c.slug} label={c.name}>
                  <option value={`cat:${c.slug}`}>{c.name} — general enquiry</option>
                  {gradesByCategory(c.short).map((g) => <option key={g.slug} value={g.slug}>{g.name}</option>)}
                </optgroup>)}
                <option value="recommendation">Not sure — need recommendation</option>
              </select>, cartLines.length === 0, true)}
              <div className="field full"><label htmlFor="quote-message">Message <span className="quote-optional">(optional)</span></label>
                <textarea {...inputProps("message")} rows={2} placeholder="Application, timeline…" /></div>
            </div>
            <button className="btn btn--orange btn--block" type="submit" disabled={status === "loading"} aria-busy={status === "loading"}>
              {status === "loading" ? "Submitting…" : "Request a Quotation →"}</button>
            <p className="quote-footnote">Call <a className="text-link" href={SITE.phone1Href}>{SITE.phone1}</a> · WhatsApp <a className="text-link" target="_blank" rel="noreferrer" href={`https://wa.me/${SITE.whatsapp}`}>{SITE.phone1}</a> · <a className="text-link" href="/request-a-quote">Full quote form</a></p>
          </form>
        </>}
      </div>
    </div>}
  </Ctx.Provider>;
}
