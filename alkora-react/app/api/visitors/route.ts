import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { isBot, peekVisitors, countNewVisitor } from "../../../lib/visitor-count";

export const runtime = "nodejs";
/* No `dynamic` segment config: reading cookies/headers makes this
   handler dynamic per-request in standalone production, while the
   static-export preview build can still emit it (its footer calls
   this production endpoint cross-origin — CORS below — so preview
   visitors count in the same real total). GET ?peek=1 / POST
   {peek:true} returns the count without incrementing. */

const COOKIE = "alkora_vid";
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/* Origins allowed to read/count cross-origin: production + the synced
   GitHub preview/root and hosted copy. */
const ALLOWED_ORIGINS = new Set([
  "https://alkorachemicals.com",
  "https://www.alkorachemicals.com",
  "https://dakshiot.github.io",
  "https://muse.ai",
]);

function corsHeaders(req: NextRequest): Record<string, string> {
  const origin = req.headers.get("origin") || "";
  const h: Record<string, string> = {
    "Cache-Control": "no-store",
    Vary: "Origin",
  };
  if (ALLOWED_ORIGINS.has(origin)) {
    h["Access-Control-Allow-Origin"] = origin;
    h["Access-Control-Allow-Credentials"] = "true";
    h["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS";
    h["Access-Control-Allow-Headers"] = "Content-Type";
    h["Access-Control-Max-Age"] = "86400";
  }
  return h;
}

/* Soft abuse cap: at most 50 brand-new counted visitors per IP per
   hour (shared office NATs stay well under this; cookie-clearing
   inflation loops do not). */
const IP_CAP = 50;
const IP_WINDOW_MS = 60 * 60_000;
const ipHits = new Map<string, number[]>();

function ipCapped(ip: string): boolean {
  const now = Date.now();
  const list = (ipHits.get(ip) || []).filter((t) => now - t < IP_WINDOW_MS);
  if (list.length >= IP_CAP) {
    ipHits.set(ip, list);
    return true;
  }
  list.push(now);
  ipHits.set(ip, list);
  if (ipHits.size > 5000) ipHits.clear();
  return false;
}

async function handle(req: NextRequest, countVisit: boolean) {
  const headers = corsHeaders(req);
  const ua = req.headers.get("user-agent");
  const bot = isBot(ua);
  const existing = req.cookies.get(COOKIE)?.value || "";
  const knownVisitor = UUID_RE.test(existing);

  let counted = false;
  let store;
  if (countVisit && !bot && !knownVisitor) {
    const ip =
      (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() ||
      req.headers.get("x-real-ip") ||
      "unknown";
    if (!ipCapped(ip)) {
      store = await countNewVisitor();
      counted = true;
    } else {
      store = await peekVisitors();
    }
  } else {
    store = await peekVisitors();
  }

  const res = NextResponse.json(
    {
      ok: true,
      count: store.count,
      since: store.since,
      counted,
      bot,
      storage: store.storage,
    },
    { headers },
  );

  /* First real visit: issue the 1-year visitor cookie so this browser
     is never counted again. Cross-origin (preview) requests get
     SameSite=None; Secure so the cookie can be stored/sent there too;
     same-site production stays Lax. */
  if (countVisit && !bot && !knownVisitor && counted) {
    const origin = req.headers.get("origin") || "";
    const host = req.headers.get("host") || "";
    const crossSite = Boolean(origin) && !origin.endsWith(host);
    const proto = req.headers.get("x-forwarded-proto") || "";
    const secure = proto === "https" || crossSite || !/^(localhost|127\.)/.test(host);
    res.cookies.set(COOKIE, randomUUID(), {
      httpOnly: true,
      sameSite: crossSite ? "none" : "lax",
      secure,
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
  }
  return res;
}

/* GET: count a new visitor (sets cookie), or ?peek=1 to only read. */
export async function GET(req: NextRequest) {
  const peek = req.nextUrl.searchParams.get("peek") === "1";
  return handle(req, !peek);
}

/* POST: what the footer calls. Reading the JSON body opts this
   handler out of the force-static cache in standalone mode (same
   pattern as /api/enquiry), so counting runs per request. */
export async function POST(req: NextRequest) {
  let peek = req.nextUrl.searchParams.get("peek") === "1";
  try {
    const body = await req.json();
    if (body && typeof body.peek === "boolean") peek = body.peek;
  } catch {
    /* empty/invalid body = count visit */
  }
  return handle(req, !peek);
}

export async function OPTIONS(req: NextRequest) {
  return new NextResponse(null, { status: 204, headers: corsHeaders(req) });
}
