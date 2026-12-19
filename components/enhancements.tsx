"use client";

/**
 * Alkora Chemicals enhancements: wishlist, recently viewed, spec visualisers,
 * TDS/SDS download pack, expert callback, WhatsApp, cert badges,
 * animated numbers and skeletons.
 *
 * Styles live in app/enhancements.css (import it once, e.g. in app/layout.tsx
 * after globals.css). Everything here is front-end only.
 */

import Image from "next/image";
import Link from "next/link";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type ReactNode,
} from "react";
import { gradeBySlug, grades } from "@/lib/data";
import { asset } from "@/lib/base";

/* ------------------------------------------------------------------ */
/* Grade theming                                                       */
/* ------------------------------------------------------------------ */

/** Contrast-safe accent per resin category (dark enough on cream/white). */
export const GRADE_COLORS: Record<string, string> = {
  Alkyd: "#8f520e",
  Epoxy: "#1c6247",
  Polyester: "#17617d",
  "Amine Hardeners": "#6d3484",
};

export const DEFAULT_GRADE_COLOR = "#b45f12";

export function gradeColor(category: string): string {
  return GRADE_COLORS[category] ?? DEFAULT_GRADE_COLOR;
}

/** Sets <html data-grade="…"> and the --grade-accent CSS variable. */
export function applyGradeTheme(category: string): void {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.grade = category.toLowerCase();
  document.documentElement.style.setProperty("--grade-accent", gradeColor(category));
}

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ------------------------------------------------------------------ */
/* Wishlist                                                            */
/* ------------------------------------------------------------------ */

export const WISHLIST_KEY = "alkora-shortlist";
const WISHLIST_EVENT = "alkora-shortlist-change";

export interface WishlistState {
  ids: string[];
  count: number;
  has: (productId: string) => boolean;
  toggle: (productId: string) => void;
  clear: () => void;
}

const WishlistCtx = createContext<WishlistState | null>(null);

function readStoredIds(key: string): string[] {
  try {
    const raw = window.localStorage.getItem(key);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((v): v is string => typeof v === "string")
      : [];
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setIds(readStoredIds(WISHLIST_KEY));
    setHydrated(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === WISHLIST_KEY) setIds(readStoredIds(WISHLIST_KEY));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(ids));
    } catch {
      /* storage unavailable (private mode) — wishlist stays in memory */
    }
  }, [ids, hydrated]);

  const value = useMemo<WishlistState>(
    () => ({
      ids,
      count: ids.length,
      has: (id) => ids.includes(id),
      toggle: (id) =>
        setIds((prev) =>
          prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
        ),
      clear: () => setIds([]),
    }),
    [ids],
  );

  return <WishlistCtx.Provider value={value}>{children}</WishlistCtx.Provider>;
}

/**
 * Reads the wishlist. Works inside <WishlistProvider>; if no provider is
 * mounted yet it falls back to a localStorage-backed store synced across
 * buttons on the page via a custom event, so cards never crash.
 */
export function useWishlist(): WishlistState {
  const ctx = useContext(WishlistCtx);
  const [fallbackIds, setFallbackIds] = useState<string[]>([]);

  useEffect(() => {
    if (ctx) return;
    setFallbackIds(readStoredIds(WISHLIST_KEY));
    const onChange = (e: Event) => {
      const detail = (e as CustomEvent<string[]>).detail;
      if (Array.isArray(detail)) setFallbackIds(detail);
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === WISHLIST_KEY) setFallbackIds(readStoredIds(WISHLIST_KEY));
    };
    window.addEventListener(WISHLIST_EVENT, onChange);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(WISHLIST_EVENT, onChange);
      window.removeEventListener("storage", onStorage);
    };
  }, [ctx]);

  const fallback = useMemo<WishlistState>(() => {
    const commit = (next: string[]) => {
      setFallbackIds(next);
      try {
        window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      window.dispatchEvent(new CustomEvent(WISHLIST_EVENT, { detail: next }));
    };
    return {
      ids: fallbackIds,
      count: fallbackIds.length,
      has: (id) => fallbackIds.includes(id),
      toggle: (id) =>
        commit(
          fallbackIds.includes(id)
            ? fallbackIds.filter((x) => x !== id)
            : [...fallbackIds, id],
        ),
      clear: () => commit([]),
    };
  }, [fallbackIds]);

  return ctx ?? fallback;
}

const BURST_PARTICLES = 8;

export function WishlistButton({
  productId,
  name,
  className = "",
}: {
  productId: string;
  name?: string;
  className?: string;
}) {
  const { has, toggle } = useWishlist();
  const active = has(productId);
  const [burst, setBurst] = useState(0);
  const label = name ?? gradeBySlug(productId)?.name ?? "product";

  useEffect(() => {
    if (!burst) return;
    const t = setTimeout(() => setBurst(0), 750);
    return () => clearTimeout(t);
  }, [burst]);

  return (
    <button
      type="button"
      className={`enh-wishlist-btn${active ? " enh-wishlist-btn--active" : ""} ${className}`.trim()}
      aria-pressed={active}
      aria-label={
        active ? `Remove ${label} from wishlist` : `Add ${label} to wishlist`
      }
      title={active ? "Remove from wishlist" : "Add to wishlist"}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!active) setBurst((b) => b + 1);
        toggle(productId);
      }}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path
          d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
          fill={active ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
      {burst > 0 && (
        <span className="enh-burst" key={burst} aria-hidden="true">
          {Array.from({ length: BURST_PARTICLES }, (_, i) => (
            <span
              key={i}
              className="enh-burst-dot"
              style={
                {
                  "--angle": `${(360 / BURST_PARTICLES) * i}deg`,
                  "--dist": `${26 + (i % 3) * 7}px`,
                } as CSSProperties
              }
            />
          ))}
        </span>
      )}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Recently viewed                                                     */
/* ------------------------------------------------------------------ */

export const RECENT_KEY = "alkora-recent";
const RECENT_EVENT = "alkora-recent-change";
const RECENT_MAX = 8;

/** Call when a product is opened; most-recent-first, de-duplicated. */
export function recordRecentlyViewed(id: string): void {
  if (typeof window === "undefined" || !id) return;
  try {
    const next = [id, ...readStoredIds(RECENT_KEY).filter((x) => x !== id)].slice(
      0,
      RECENT_MAX,
    );
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(RECENT_EVENT, { detail: next }));
  } catch {
    /* ignore */
  }
}

export function RecentlyViewedStrip({
  title = "Recently viewed",
  limit = 6,
  excludeId,
}: {
  title?: string;
  limit?: number;
  excludeId?: string;
}) {
  const [ids, setIds] = useState<string[]>([]);

  useEffect(() => {
    const load = () => setIds(readStoredIds(RECENT_KEY));
    load();
    const onStorage = (e: StorageEvent) => {
      if (e.key === RECENT_KEY) load();
    };
    window.addEventListener(RECENT_EVENT, load);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(RECENT_EVENT, load);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const items = ids
    .filter((id) => id !== excludeId)
    .map(gradeBySlug)
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .slice(0, limit);

  if (items.length === 0) return null;

  const clear = () => {
    try {
      window.localStorage.removeItem(RECENT_KEY);
    } catch {
      /* ignore */
    }
    setIds([]);
    window.dispatchEvent(new CustomEvent(RECENT_EVENT, { detail: [] }));
  };

  return (
    <section className="enh-recent" aria-label={title}>
      <div className="enh-recent-head">
        <h3>{title}</h3>
        <button type="button" className="enh-recent-clear" onClick={clear}>
          Clear
        </button>
      </div>
      <ul className="enh-recent-list">
        {items.map((p) => (
          <li key={p.slug}>
            <Link
              href={`/products/grade/${p.slug}`}
              className="enh-recent-card"
              onClick={() => {
                recordRecentlyViewed(p.slug);
                applyGradeTheme(p.category);
              }}
            >
              <Image src={asset(p.image)} alt="" width={176} height={118} />
              <span className="enh-recent-name">{p.name}</span>
              <span className="enh-recent-price">
                Price on request
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Spec visualisers                                                    */
/* ------------------------------------------------------------------ */

export interface DryingStage {
  label: string;
  detail: string;
  /** Position on the timeline, 0–100. */
  at: number;
  time?: string;
}

const DEFAULT_DRYING: DryingStage[] = [
  { label: "Touch dry", detail: "Surface is no longer tacky", at: 18 },
  { label: "Hard dry", detail: "Film is firm right through", at: 58 },
  { label: "Recoat", detail: "Ready for the next coat", at: 100 },
];

/**
 * Animated, plain-language views of the grade spec numbers:
 * viscosity flow, Gardner colour and the drying timeline.
 * Motion is disabled under prefers-reduced-motion (see enhancements.css).
 */
export function SpecVisualisers({
  viscosityMin = 2000,
  viscosityMax = 4000,
  gardnerValue = 8,
  dryingStages = DEFAULT_DRYING,
  className = "",
}: {
  viscosityMin?: number;
  viscosityMax?: number;
  gardnerValue?: number;
  dryingStages?: DryingStage[];
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const [viscosity, setViscosity] = useState(
    Math.round((viscosityMin + viscosityMax) / 2),
  );
  const dryingRef = useRef<HTMLDivElement>(null);
  const [dryingInView, setDryingInView] = useState(false);

  useEffect(() => {
    const el = dryingRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setDryingInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setDryingInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Higher viscosity = slower stream: 1.1s at the low end, 3.4s at the top.
  const ratio =
    viscosityMax > viscosityMin
      ? (viscosity - viscosityMin) / (viscosityMax - viscosityMin)
      : 0;
  const flowDuration = 1.1 + ratio * 2.3;
  const gardnerPct = Math.min(100, Math.max(0, ((gardnerValue - 1) / 17) * 100));

  return (
    <div className={`enh-specs ${className}`.trim()}>
      {/* Viscosity */}
      <div className="enh-spec">
        <div className="enh-spec-head">
          <h4>Viscosity flow</h4>
          <span className="enh-spec-value">
            {viscosity.toLocaleString("en-IN")} cP
          </span>
        </div>
        <div
          className="enh-flow"
          aria-hidden="true"
          style={{ "--flow-duration": `${flowDuration.toFixed(2)}s` } as CSSProperties}
        >
          <span className="enh-flow-stream" />
          <span className="enh-flow-gloss" />
        </div>
        <label className="enh-flow-label" htmlFor={`${uid}-viscosity`}>
          Drag to feel the range — thicker resin flows more slowly
        </label>
        <input
          id={`${uid}-viscosity`}
          className="enh-flow-range"
          type="range"
          min={viscosityMin}
          max={viscosityMax}
          step={100}
          value={viscosity}
          onChange={(e) => setViscosity(Number(e.target.value))}
          aria-valuetext={`${viscosity.toLocaleString("en-IN")} centipoise`}
        />
        <div className="enh-scale" aria-hidden="true">
          <span>{viscosityMin.toLocaleString("en-IN")} cP · thinner, faster</span>
          <span>{viscosityMax.toLocaleString("en-IN")} cP · thicker, slower</span>
        </div>
        <p className="enh-spec-note">
          Specified range {viscosityMin.toLocaleString("en-IN")}–
          {viscosityMax.toLocaleString("en-IN")} cP at 25°C (ASTM D2196).
        </p>
      </div>

      {/* Gardner colour */}
      <div className="enh-spec">
        <div className="enh-spec-head">
          <h4>Gardner colour</h4>
          <span className="enh-spec-value">≤ {gardnerValue}</span>
        </div>
        <div
          className="enh-gardner"
          role="img"
          aria-label={`Gardner colour scale from 1, almost clear, to 18, dark brown. This resin is ${gardnerValue} or lighter.`}
        >
          <span className="enh-gardner-bar" aria-hidden="true" />
          <span
            className="enh-gardner-marker"
            style={{ left: `${gardnerPct}%` }}
            aria-hidden="true"
          >
            <span className="enh-gardner-tag">≤ {gardnerValue}</span>
          </span>
        </div>
        <div className="enh-scale" aria-hidden="true">
          <span>1 · almost clear</span>
          <span>6</span>
          <span>12</span>
          <span>18 · dark brown</span>
        </div>
        <p className="enh-spec-note">
          A lower Gardner number means a paler resin, which keeps light-coloured
          coatings clean (ASTM D1544).
        </p>
      </div>

      {/* Drying timeline */}
      <div className="enh-spec" ref={dryingRef}>
        <div className="enh-spec-head">
          <h4>Drying timeline</h4>
          <span className="enh-spec-value">Indicative</span>
        </div>
        <div
          className={`enh-drying${dryingInView ? " enh-drying--in" : ""}`}
          role="img"
          aria-label={`Drying stages in order: ${dryingStages
            .map((s) => s.label)
            .join(", then ")}.`}
        >
          <span className="enh-drying-track" aria-hidden="true">
            <span className="enh-drying-fill" />
          </span>
          {dryingStages.map((s) => (
            <span
              key={s.label}
              className="enh-drying-dot"
              style={{ left: `${s.at}%` }}
              aria-hidden="true"
            />
          ))}
        </div>
        <ol className="enh-drying-stages">
          {dryingStages.map((s) => (
            <li key={s.label}>
              <strong>
                {s.label}
                {s.time ? <span className="enh-drying-time"> · {s.time}</span> : null}
              </strong>
              <span>{s.detail}</span>
            </li>
          ))}
        </ol>
        <p className="enh-spec-note">
          Stage order only — confirm drying times for your film thickness and
          conditions on the technical data sheet.
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Shared form helpers                                                 */
/* ------------------------------------------------------------------ */

type FieldErrors = Record<string, string>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function phoneError(value: string, required: boolean): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return required ? "Please enter your phone number." : undefined;
  const digits = trimmed.replace(/\D/g, "");
  if (!/^[+\d][\d\s()-]*$/.test(trimmed) || digits.length < 10 || digits.length > 15) {
    return "Enter a valid phone number (10–15 digits).";
  }
  return undefined;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p className="enh-field-error" id={id} role="alert">
      {message}
    </p>
  );
}

function downloadTextFile(filename: string, text: string): void {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

const TDS_TEXT = `ALKORA CHEMICALS — TECHNICAL DATA SHEET (request copy)

Thank you for requesting technical information from Alkora Chemicals.
Our team will share the controlled TDS for your selected grade.
Contact: info@alkorachemicals.com | +91 89750 90043

INTEGRATION POINT: serve the controlled TDS PDF from the document library.
`;

const SDS_TEXT = `ALKORA CHEMICALS — SAFETY DATA SHEET (request copy)

This placeholder does not replace the official Safety Data Sheet.
Before handling, obtain the current SDS from Alkora Chemicals and follow it.
Contact: info@alkorachemicals.com | +91 89750 90043

INTEGRATION POINT: serve the controlled SDS PDF from the document library.
`;

/* ------------------------------------------------------------------ */
/* TDS / SDS download pack                                             */
/* ------------------------------------------------------------------ */

export function DownloadPack({
  productName = "Alkora resin grades",
  defaultInterest = "",
  className = "",
}: {
  productName?: string;
  defaultInterest?: string;
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const [values, setValues] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    interest: defaultInterest,
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [done, setDone] = useState(false);

  const set = (key: keyof typeof values) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next: FieldErrors = {};
    if (values.name.trim().length < 2) next.name = "Please enter your name.";
    if (!values.company.trim()) next.company = "Please enter your company.";
    if (!EMAIL_RE.test(values.email.trim()))
      next.email = "Enter a valid email address.";
    const phone = phoneError(values.phone, false);
    if (phone) next.phone = phone;
    if (!values.interest) next.interest = "Please choose a product.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    // INTEGRATION POINT: POST { ...values, productName } to your CRM /
    // email API (e.g. an /api/leads route) before triggering the downloads,
    // and swap the generated .txt files for the controlled TDS/SDS PDFs.
    setDone(true);
    downloadTextFile("Alkora-TDS-request.txt", TDS_TEXT);
    // Slight delay so browsers accept the second automatic download.
    setTimeout(() => downloadTextFile("Alkora-SDS-request.txt", SDS_TEXT), 450);
  };

  if (done) {
    return (
      <div className={`enh-panel enh-success ${className}`.trim()} role="status">
        <div className="enh-success-tick" aria-hidden="true">
          ✓
        </div>
        <h3>Your download pack is ready</h3>
        <p>
          Thanks, {values.name.trim().split(" ")[0]}. The {productName} TDS and
          SDS should have downloaded. If your browser blocked one, use the
          buttons below.
        </p>
        <div className="enh-success-actions">
          <button
            type="button"
            className="btn btn--olive btn--sm"
            onClick={() => downloadTextFile("Alkora-TDS-request.txt", TDS_TEXT)}
          >
            ↓ Download TDS
          </button>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => downloadTextFile("Alkora-SDS-request.txt", SDS_TEXT)}
          >
            ↓ Download SDS
          </button>
          <button
            type="button"
            className="enh-text-btn"
            onClick={() => setDone(false)}
          >
            Request another pack
          </button>
        </div>
      </div>
    );
  }

  const field = (key: keyof typeof values) => ({
    id: `${uid}-${key}`,
    value: values[key],
    onChange: set(key),
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `${uid}-${key}-error` : undefined,
  });

  return (
    <form
      className={`enh-panel enh-form ${className}`.trim()}
      onSubmit={submit}
      noValidate
    >
      <h3>Download TDS + SDS pack</h3>
      <p className="enh-form-sub">
        Technical and safety data sheets for {productName}. Tell us where to
        send future revisions.
      </p>
      <div className="enh-form-grid">
        <div className="field">
          <label htmlFor={`${uid}-name`}>Full name *</label>
          <input {...field("name")} name="name" autoComplete="name" placeholder="Your name" />
          <FieldError id={`${uid}-name-error`} message={errors.name} />
        </div>
        <div className="field">
          <label htmlFor={`${uid}-company`}>Company *</label>
          <input
            {...field("company")}
            name="company"
            autoComplete="organization"
            placeholder="Company name"
          />
          <FieldError id={`${uid}-company-error`} message={errors.company} />
        </div>
        <div className="field">
          <label htmlFor={`${uid}-email`}>Email address *</label>
          <input
            {...field("email")}
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
          />
          <FieldError id={`${uid}-email-error`} message={errors.email} />
        </div>
        <div className="field">
          <label htmlFor={`${uid}-phone`}>Phone (optional)</label>
          <input
            {...field("phone")}
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+91 …"
          />
          <FieldError id={`${uid}-phone-error`} message={errors.phone} />
        </div>
        <div className="field enh-field-full">
          <label htmlFor={`${uid}-interest`}>Product interest *</label>
          <select {...field("interest")} name="interest">
            <option value="" disabled>
              Select a product
            </option>
            {grades.map((p) => (
              <option key={p.slug} value={p.name}>
                {p.name}
              </option>
            ))}
            <option value="Bulk / custom requirement">
              Bulk / custom requirement
            </option>
          </select>
          <FieldError id={`${uid}-interest-error`} message={errors.interest} />
        </div>
      </div>
      <button type="submit" className="btn btn--orange btn--block">
        ↓ Download TDS + SDS
      </button>
      <p className="enh-form-note">
        Front-end demo: files are generated in your browser. No details leave
        this page yet.
      </p>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Expert callback                                                     */
/* ------------------------------------------------------------------ */

const CALLBACK_TOPICS = [
  "Product selection",
  "Formulation / application help",
  "Quotation & bulk supply",
  "Quality / documentation (TDS, SDS, COA)",
  "Existing enquiry support",
];

const TIME_SLOTS = [
  "9:00 – 10:00 AM",
  "10:00 – 11:00 AM",
  "11:00 – 12:00 PM",
  "12:00 – 1:00 PM",
  "2:00 – 3:00 PM",
  "3:00 – 4:00 PM",
  "4:00 – 5:00 PM",
  "5:00 – 6:00 PM",
];

export function ExpertCallback({ className = "" }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const [values, setValues] = useState({
    name: "",
    phone: "",
    topic: "",
    date: "",
    slot: "",
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [confirmed, setConfirmed] = useState<typeof values | null>(null);
  const [today, setToday] = useState("");

  useEffect(() => {
    const now = new Date();
    const iso = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0"),
    ].join("-");
    setToday(iso);
  }, []);

  const set = (key: keyof typeof values, value: string) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next: FieldErrors = {};
    if (values.name.trim().length < 2) next.name = "Please enter your name.";
    const phone = phoneError(values.phone, true);
    if (phone) next.phone = phone;
    if (!values.topic) next.topic = "Please choose a topic.";
    if (!values.slot) next.slot = "Please choose a time slot.";

    if (!values.date) {
      next.date = "Please choose a date.";
    } else {
      const [y, m, d] = values.date.split("-").map(Number);
      const chosen = new Date(y, (m ?? 1) - 1, d ?? 1);
      const now = new Date();
      const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      if (Number.isNaN(chosen.getTime()) || chosen < startOfToday) {
        next.date = "Please choose today or a future date.";
      } else if (chosen.getDay() === 0) {
        next.date = "We are closed on Sundays — please pick another day.";
      } else if (
        chosen.getDay() === 6 &&
        TIME_SLOTS.indexOf(values.slot) >= 4
      ) {
        // Saturday hours are 9 AM – 1 PM (see contact page).
        next.slot = "Saturday callbacks run 9 AM – 1 PM only.";
      }
    }

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    // INTEGRATION POINT: POST the booking to your CRM / calendar / telephony
    // API here (e.g. an /api/callback route) and send an SMS/email reminder.
    // Front-end only for now — nothing is transmitted.
    setConfirmed({ ...values });
  };

  if (confirmed) {
    const [y, m, d] = confirmed.date.split("-").map(Number);
    const prettyDate = new Date(y, (m ?? 1) - 1, d ?? 1).toLocaleDateString(
      "en-IN",
      { weekday: "long", day: "numeric", month: "long", year: "numeric" },
    );
    return (
      <div className={`enh-panel enh-success ${className}`.trim()} role="status">
        <div className="enh-success-tick" aria-hidden="true">
          ✓
        </div>
        <h3>Callback requested</h3>
        <p>
          Thanks, {confirmed.name.trim().split(" ")[0]}. A technical expert
          will call <strong>{confirmed.phone}</strong> about{" "}
          <strong>{confirmed.topic.toLowerCase()}</strong> on{" "}
          <strong>{prettyDate}</strong>, between{" "}
          <strong>{confirmed.slot}</strong> (IST).
        </p>
        <p className="enh-form-note">
          Front-end demo: connect a CRM/calendar API to confirm this booking for
          real.
        </p>
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => {
            setConfirmed(null);
            setValues({ name: "", phone: "", topic: "", date: "", slot: "" });
          }}
        >
          Book another callback
        </button>
      </div>
    );
  }

  const fieldProps = (key: keyof typeof values) => ({
    id: `${uid}-${key}`,
    value: values[key],
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `${uid}-${key}-error` : undefined,
  });

  return (
    <form
      className={`enh-panel enh-form ${className}`.trim()}
      onSubmit={submit}
      noValidate
    >
      <h3>Talk to a technical expert</h3>
      <p className="enh-form-sub">
        Pick a time and our resin specialists will call you back. Mon–Fri
        9 AM–6 PM, Sat 9 AM–1 PM (IST).
      </p>
      <div className="enh-form-grid">
        <div className="field">
          <label htmlFor={`${uid}-name`}>Full name *</label>
          <input
            {...fieldProps("name")}
            name="name"
            autoComplete="name"
            placeholder="Your name"
            onChange={(e) => set("name", e.target.value)}
          />
          <FieldError id={`${uid}-name-error`} message={errors.name} />
        </div>
        <div className="field">
          <label htmlFor={`${uid}-phone`}>Phone number *</label>
          <input
            {...fieldProps("phone")}
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+91 …"
            onChange={(e) => set("phone", e.target.value)}
          />
          <FieldError id={`${uid}-phone-error`} message={errors.phone} />
        </div>
        <div className="field">
          <label htmlFor={`${uid}-topic`}>Topic *</label>
          <select
            {...fieldProps("topic")}
            name="topic"
            onChange={(e) => set("topic", e.target.value)}
          >
            <option value="" disabled>
              What do you need help with?
            </option>
            {CALLBACK_TOPICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <FieldError id={`${uid}-topic-error`} message={errors.topic} />
        </div>
        <div className="field">
          <label htmlFor={`${uid}-date`}>Preferred date *</label>
          <input
            {...fieldProps("date")}
            name="date"
            type="date"
            min={today || undefined}
            onChange={(e) => set("date", e.target.value)}
          />
          <FieldError id={`${uid}-date-error`} message={errors.date} />
        </div>
        <fieldset className="field enh-field-full enh-slots">
          <legend>Time slot *</legend>
          <div className="enh-slot-grid">
            {TIME_SLOTS.map((slot) => (
              <label
                key={slot}
                className={`enh-slot${values.slot === slot ? " enh-slot--active" : ""}`}
              >
                <input
                  type="radio"
                  name={`${uid}-slot`}
                  value={slot}
                  checked={values.slot === slot}
                  onChange={() => set("slot", slot)}
                />
                <span>{slot}</span>
              </label>
            ))}
          </div>
          <FieldError id={`${uid}-slot-error`} message={errors.slot} />
        </fieldset>
      </div>
      <button type="submit" className="btn btn--olive btn--block">
        Request callback
      </button>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* WhatsApp                                                            */
/* ------------------------------------------------------------------ */

/**
 * Digits-only WhatsApp number, taken from the site's contact page
 * (+91 79 4002 5577 in app/contact/page.tsx). NOTE: the footer lists a
 * different number (+91 22 4000 1234) and both look like landlines —
 * confirm the real WhatsApp mobile before launch.
 */
export const WHATSAPP_NUMBER = "918975090043";

export function WhatsAppButton({
  message = "Hello Alkora Chemicals, I would like to enquire about your resins.",
  label = "Chat on WhatsApp",
  className = "",
}: {
  message?: string;
  label?: string;
  className?: string;
}) {
  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  return (
    <a
      className={`enh-whatsapp ${className}`.trim()}
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={`${label} (opens in a new tab)`}
    >
      <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
        <path
          fill="currentColor"
          d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.9-4.45 9.9-9.91 0-2.65-1.03-5.14-2.9-7.01A9.83 9.83 0 0 0 12.04 2m0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.23 8.23m4.52-6.16c-.25-.13-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.24-.64.8-.78.97-.14.16-.29.18-.54.06-.25-.13-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.51.11-.11.25-.29.37-.43.12-.15.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.13-.56-1.35-.77-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.13.17 1.75 2.67 4.24 3.74.59.26 1.05.41 1.41.52.6.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.29"
        />
      </svg>
      <span className="enh-whatsapp-label">{label}</span>
    </a>
  );
}

/* ------------------------------------------------------------------ */
/* Certification badges                                                */
/* ------------------------------------------------------------------ */

export interface CertBadge {
  name: string;
  short: string;
  detail: string;
}

export const CERT_BADGES: CertBadge[] = [
  {
    name: "ISO 9001",
    short: "Quality management",
    detail:
      "ISO 9001 certifies our quality management system — consistent processes, batch traceability and continual improvement so every drum matches its specification.",
  },
  {
    name: "ISO 14001",
    short: "Environmental management",
    detail:
      "ISO 14001 covers environmental management: controlling emissions, waste and resource use across manufacturing and dispatch.",
  },
  {
    name: "ISO 45001",
    short: "Health & safety",
    detail:
      "ISO 45001 is the occupational health and safety standard — safer plants, trained handlers and fewer incidents for our people and partners.",
  },
  {
    name: "REACH",
    short: "EU chemical compliance",
    detail:
      "REACH is the European regulation for registration, evaluation and authorisation of chemicals. REACH-aligned supply keeps export customers compliant in the EU.",
  },
  {
    name: "RoHS",
    short: "Hazardous-substance limits",
    detail:
      "RoHS restricts hazardous substances such as lead, cadmium and certain flame retardants — important for electronics and export coatings.",
  },
];

export function CertBadges({ className = "" }: { className?: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const openedByHover = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/:/g, "");

  useEffect(() => {
    if (open === null) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const hoverable = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  return (
    <div
      className={`enh-certs ${className}`.trim()}
      ref={rootRef}
      onMouseLeave={() => {
        if (openedByHover.current) {
          openedByHover.current = false;
          setOpen(null);
        }
      }}
    >
      <div className="enh-cert-row" role="group" aria-label="Certifications">
        {CERT_BADGES.map((cert, i) => (
          <button
            key={cert.name}
            type="button"
            className={`enh-cert${open === i ? " enh-cert--open" : ""}`}
            aria-expanded={open === i}
            aria-controls={`${uid}-cert-panel`}
            onMouseEnter={() => {
              if (hoverable()) {
                openedByHover.current = true;
                setOpen(i);
              }
            }}
            onClick={() => {
              // A click after hover-open pins the panel instead of closing it.
              if (open === i && openedByHover.current) {
                openedByHover.current = false;
                return;
              }
              openedByHover.current = false;
              setOpen(open === i ? null : i);
            }}
          >
            <span className="enh-cert-seal" aria-hidden="true">
              ✓
            </span>
            <strong>{cert.name}</strong>
            <span>{cert.short}</span>
          </button>
        ))}
      </div>
      {open !== null && (
        <div
          className="enh-cert-panel"
          id={`${uid}-cert-panel`}
          role="status"
          key={CERT_BADGES[open].name}
        >
          <strong>{CERT_BADGES[open].name} — {CERT_BADGES[open].short}</strong>
          <p>{CERT_BADGES[open].detail}</p>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Animated numbers & skeletons                                        */
/* ------------------------------------------------------------------ */

/** Tweens between values (prices, totals, counts). Instant if reduced motion. */
export function AnimatedCount({
  value,
  duration = 650,
  format = (n: number) => Math.round(n).toLocaleString("en-IN"),
  className = "",
}: {
  value: number;
  duration?: number;
  format?: (n: number) => string;
  className?: string;
}) {
  const [display, setDisplay] = useState(value);
  const fromRef = useRef(value);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const from = fromRef.current;
    if (from === value || prefersReducedMotion() || duration <= 0) {
      fromRef.current = value;
      setDisplay(value);
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = from + (value - from) * eased;
      fromRef.current = current;
      setDisplay(current);
      if (t < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [value, duration]);

  return (
    <span className={`enh-animated-count ${className}`.trim()} role="img" aria-label={format(value)}>
      <span aria-hidden="true">{format(display)}</span>
    </span>
  );
}

/** Rolling-digit display for quantities, e.g. in the cart qty stepper. */
export function NumberRoll({
  value,
  className = "",
}: {
  value: number;
  className?: string;
}) {
  const rounded = Math.round(value);
  const digits = String(Math.abs(rounded)).split("");
  return (
    <span
      className={`enh-number-roll ${className}`.trim()}
      aria-label={String(rounded)}
      role="img"
    >
      {rounded < 0 && (
        <span className="enh-roll-sign" aria-hidden="true">
          −
        </span>
      )}
      {digits.map((digit, i) => (
        <span
          className="enh-roll-digit"
          key={`${digits.length}-${i}`}
          aria-hidden="true"
        >
          <span
            className="enh-roll-strip"
            style={{ transform: `translateY(-${Number(digit)}em)` }}
          >
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
              <span key={n}>{n}</span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}

/** Shimmering placeholder cards while a product grid loads. */
export function SkeletonCards({
  count = 4,
  className = "",
}: {
  count?: number;
  className?: string;
}) {
  const n = Math.min(12, Math.max(1, Math.round(count)));
  return (
    <div
      className={`enh-skeletons ${className}`.trim()}
      role="status"
      aria-label="Loading products"
    >
      {Array.from({ length: n }, (_, i) => (
        <div className="enh-skeleton-card" key={i} aria-hidden="true">
          <div className="enh-skeleton enh-skeleton-media" />
          <div className="enh-skeleton-body">
            <div className="enh-skeleton enh-skeleton-line enh-skeleton-line--title" />
            <div className="enh-skeleton enh-skeleton-line" />
            <div className="enh-skeleton enh-skeleton-line enh-skeleton-line--short" />
            <div className="enh-skeleton enh-skeleton-line enh-skeleton-line--price" />
            <div className="enh-skeleton enh-skeleton-btn" />
          </div>
        </div>
      ))}
    </div>
  );
}
