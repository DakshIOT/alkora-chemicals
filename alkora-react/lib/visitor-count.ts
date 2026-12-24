/* Real unique-visitor counter — first-party, no third-party tracker.
   A visitor is counted once, when the server first sees them without a
   valid `alkora_vid` cookie (UUID, 1 year, httpOnly, SameSite=Lax).
   Obvious bots/crawlers (by User-Agent) are never counted.
   The count starts at 0 when this ships — it is NOT seeded/backfilled
   from analytics, so it only ever reflects real counted visitors.

   Persistence: the JSON count file must live OUTSIDE the deploy tree so
   Hostinger redeploys (which replace hbuilds/current) never reset it.
   Candidate locations, in order:
     1. $VISITOR_COUNT_FILE                      (explicit override)
     2. <domain dir>/.alkora-visitor-count.json  (derived from cwd:
        .../domains/<domain>/hbuilds/current -> .../domains/<domain>/)
     3. $HOME/.alkora-visitor-count.json
     4. <cwd>/.data/visitor-count.json           (last resort, app-local)
   An existing file in any candidate wins; otherwise the first writable
   candidate is used. Writes are atomic (tmp file + rename) and
   serialised through an in-process queue. */

import { promises as fs } from "fs";
import path from "path";
import os from "os";

export type VisitorStore = {
  count: number;
  since: string; // ISO date counting started
  updatedAt: string;
  storage: "env" | "domain" | "home" | "app";
  file: string;
};

const FILE_NAME = ".alkora-visitor-count.json";

const BOT_RE =
  /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|facebot|headless|lighthouse|pagespeed|pingdom|uptimerobot|statuscake|gtmetrix|semrush|ahrefs|mj12|dotbot|petalbot|bytespider|gptbot|claudebot|anthropic|ccbot|scrapy|curl\/|wget|python-requests|python-urllib|axios|node-fetch|go-http-client|java\/|libwww|httpclient|okhttp|monitor|checker|validator|preview\/|embedly|quora link|whatsapp|telegram|discordbot|slackbot|twitterbot|linkedinbot|pinterest/i;

export function isBot(ua: string | null | undefined): boolean {
  if (!ua || !ua.trim()) return true; // no UA = not a real browser
  return BOT_RE.test(ua);
}

type Candidate = { file: string; storage: VisitorStore["storage"] };

function candidates(): Candidate[] {
  const out: Candidate[] = [];
  const seen = new Set<string>();
  const push = (file: string, storage: Candidate["storage"]) => {
    const f = path.resolve(file);
    if (!seen.has(f)) {
      seen.add(f);
      out.push({ file: f, storage });
    }
  };

  if (process.env.VISITOR_COUNT_FILE?.trim()) {
    push(process.env.VISITOR_COUNT_FILE.trim(), "env");
  }

  const cwd = process.cwd();
  const parts = cwd.split(path.sep);
  // .../domains/<domain>/... -> domain dir survives redeploys
  const di = parts.lastIndexOf("domains");
  if (di >= 0 && parts[di + 1]) {
    push(path.join(parts.slice(0, di + 2).join(path.sep) || path.sep, FILE_NAME), "domain");
  }
  // .../<site>/hbuilds/current -> parent of hbuilds
  const hi = parts.lastIndexOf("hbuilds");
  if (hi > 0) {
    push(path.join(parts.slice(0, hi).join(path.sep) || path.sep, FILE_NAME), "domain");
  }

  const home = process.env.HOME || os.homedir();
  if (home) push(path.join(home, FILE_NAME), "home");

  push(path.join(cwd, ".data", "visitor-count.json"), "app");
  return out;
}

let cache: VisitorStore | null = null;
let queue: Promise<unknown> = Promise.resolve();

function serialise<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn);
  queue = run.catch(() => undefined);
  return run;
}

async function readFileStore(c: Candidate): Promise<VisitorStore | null> {
  try {
    const raw = await fs.readFile(c.file, "utf8");
    const j = JSON.parse(raw);
    const count = Number(j?.count);
    if (!Number.isFinite(count) || count < 0) return null;
    return {
      count: Math.floor(count),
      since: typeof j.since === "string" ? j.since : new Date().toISOString(),
      updatedAt: typeof j.updatedAt === "string" ? j.updatedAt : new Date().toISOString(),
      storage: c.storage,
      file: c.file,
    };
  } catch {
    return null;
  }
}

async function writeStore(s: VisitorStore): Promise<void> {
  await fs.mkdir(path.dirname(s.file), { recursive: true });
  const tmp = `${s.file}.tmp-${process.pid}-${Date.now()}`;
  await fs.writeFile(
    tmp,
    JSON.stringify({ count: s.count, since: s.since, updatedAt: s.updatedAt }, null, 2) + "\n",
    "utf8",
  );
  await fs.rename(tmp, s.file); // atomic on same filesystem
}

async function load(): Promise<VisitorStore> {
  if (cache) return cache;
  const cands = candidates();
  for (const c of cands) {
    const found = await readFileStore(c);
    if (found) {
      cache = found;
      return cache;
    }
  }
  // No file yet: start real from zero at the first candidate; the
  // actual write (on first counted visitor) falls through candidates
  // if that location turns out not to be writable.
  const now = new Date().toISOString();
  cache = { count: 0, since: now, updatedAt: now, storage: cands[0].storage, file: cands[0].file };
  return cache;
}

/** Current count without incrementing (display refresh / peek). */
export async function peekVisitors(): Promise<VisitorStore> {
  return serialise(async () => {
    const s = await load();
    // Re-read from disk so a second instance / manual edit is reflected.
    const fresh = await readFileStore({ file: s.file, storage: s.storage });
    if (fresh && fresh.count >= s.count) cache = fresh;
    return { ...(cache as VisitorStore) };
  });
}

/** Increment once for a brand-new visitor and persist atomically. */
export async function countNewVisitor(): Promise<VisitorStore> {
  return serialise(async () => {
    const s = await load();
    const fresh = await readFileStore({ file: s.file, storage: s.storage });
    const base = fresh && fresh.count >= s.count ? fresh : s;
    const next: VisitorStore = {
      ...base,
      count: base.count + 1,
      updatedAt: new Date().toISOString(),
    };
    // Try the chosen location first, then fall through candidates so a
    // read-only domain/home dir never breaks counting.
    const tries: Candidate[] = [
      { file: next.file, storage: next.storage },
      ...candidates().filter((c) => c.file !== next.file),
    ];
    let lastErr: unknown = null;
    for (const t of tries) {
      try {
        const attempt = { ...next, file: t.file, storage: t.storage };
        await writeStore(attempt);
        cache = attempt;
        return { ...attempt };
      } catch (e) {
        lastErr = e;
      }
    }
    // Nowhere writable: keep counting in memory for this process rather
    // than failing the request; next deploy would restart from disk.
    console.error("[visitors] count file not writable:", lastErr);
    cache = next;
    return { ...next };
  });
}
