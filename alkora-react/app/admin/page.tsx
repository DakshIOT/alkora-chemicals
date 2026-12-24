'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

/* Alkora admin — talks only to /api/admin (see coordinator contract).
   GET  -> { user, catalog:{cats,grades,industries,applications,settings}, users, audit, stats } or 401
   POST -> { action, ... } ; uploads POST multipart to /api/admin/upload {file,kind} -> {url} */

type Any = any;
type View = 'dashboard' | 'products' | 'categories' | 'homepage' | 'users' | 'settings' | 'audit';

const LOGO = '/assets/alkora-logo.png';
const NAV: { id: View; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z' },
  { id: 'products', label: 'Products', icon: 'M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5' },
  { id: 'categories', label: 'Categories', icon: 'M4 6a2 2 0 012-2h4l8 8-6 6-8-8V6zM8 8h.01' },
  { id: 'homepage', label: 'Homepage', icon: 'M3 11l9-8 9 8M5 10v10h14V10' },
  { id: 'users', label: 'Users', icon: 'M16 20v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM22 20v-2a4 4 0 00-3-3.9M16 3.1a4 4 0 010 7.8' },
  { id: 'settings', label: 'Settings', icon: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19 12a7 7 0 00-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 00-2-1.2L14 3h-4l-.5 2.6a7 7 0 00-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 005 12c0 .4 0 .8.1 1.2l-2 1.6 2 3.4 2.4-1a7 7 0 002 1.2L10 21h4l.5-2.6a7 7 0 002-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z' },
  { id: 'audit', label: 'Activity log', icon: 'M12 8v5l3 2M12 21a9 9 0 110-18 9 9 0 010 18z' },
];
const VIEW_TITLES: Record<View, [string, string]> = {
  dashboard: ['Dashboard', 'A quick look at your website content'],
  products: ['Products', 'Add, edit and publish your resin grades'],
  categories: ['Categories', 'The resin families shown across the website'],
  homepage: ['Homepage', 'Choose which grades visitors see first'],
  users: ['Users', 'People who can sign in to this admin'],
  settings: ['Settings', 'Contact details and your password'],
  audit: ['Activity log', 'Who changed what, and when'],
};

function Icon({ d, size }: { d: string; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size || 18} height={size || 18} fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
  );
}
const I = {
  plus: 'M12 5v14M5 12h14', search: 'M11 5a6 6 0 104.2 10.2L20 20M11 5a6 6 0 016 6',
  edit: 'M17 3a2.8 2.8 0 114 4L8 20l-5 1 1-5L17 3z', trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1', archive: 'M3 4h18v5H3zM5 9v11h14V9M10 13h4',
  check: 'M4 12.5l5 5L20 6.5', x: 'M6 6l12 12M18 6L6 18', up: 'M12 19V5M5 12l7-7 7 7',
  down: 'M12 5v14M19 12l-7 7-7-7', upload: 'M12 16V4M6 10l6-6 6 6M4 20h16',
  star: 'M12 3l2.7 5.6 6.1.8-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.4l6.1-.8L12 3z',
  menu: 'M4 7h16M4 12h16M4 17h16', logout: 'M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7zM12 15a3 3 0 100-6 3 3 0 000 6z',
  grip: 'M9 5h.01M9 12h.01M9 19h.01M15 5h.01M15 12h.01M15 19h.01',
  back: 'M19 12H5M12 19l-7-7 7-7', doc: 'M7 3h7l5 5v13H7zM14 3v5h5',
  box: 'M12 3l9 5v8l-9 5-9-5V8l9-5zM3 8l9 5 9-5M12 13v8',
  cart: 'M3 4h2l2.4 12.2A2 2 0 009.4 18h8.9a2 2 0 002-1.6L22 8H6M10 21h.01M18 21h.01',
  arrow: 'M5 12h14M13 6l6 6-6 6', heart: 'M12 20.5C7 16.5 3 13.3 3 9.3A4.8 4.8 0 0112 6a4.8 4.8 0 019 3.3c0 4-4 7.2-9 11.2z',
};

/* ---------- normalising helpers (API shapes may vary slightly) ---------- */
function slugify(s: string) {
  return String(s || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
function normCats(raw: Any): Any[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.map((c) => ({ ...c, id: c.id || slugify(c.name || '') }));
  return Object.entries(raw).map(([id, c]: [string, Any]) => ({ ...(c || {}), id }));
}
function namesOf(raw: Any): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((x) => (typeof x === 'string' ? x : Array.isArray(x) ? x[0] : x?.name || '')).filter(Boolean);
}
function normProduct(p: Any): Any {
  const base: Any = {
    id: '', code: '', name: '', cat: '', desc: '', longDesc: '', apps: [], specs: [], pack: [],
    viz: null, img: '', gallery: [], tdsUrl: '', sdsUrl: '', featured: false, featuredSort: 0,
    sort: 0, status: 'draft', seoTitle: '', seoDescription: '', suggested: false,
  };
  const out: Any = { ...base, ...(p || {}) };
  out.apps = Array.isArray(p?.apps) ? p.apps : [];
  out.specs = Array.isArray(p?.specs)
    ? p.specs.map((s: Any) => (Array.isArray(s) ? [s[0] || '', s[1] || ''] : [s?.label || '', s?.value || '']))
    : [];
  out.pack = Array.isArray(p?.pack) ? p.pack : [];
  out.gallery = Array.isArray(p?.gallery) ? p.gallery : [];
  out.status = p?.status === 'live' ? 'published' : (p?.status || 'draft');
  return out;
}
function productImg(p: Any, cats?: Any) {
  const gal = p.gallery && p.gallery[0];
  const cat = Array.isArray(cats) ? cats.find((c: Any) => c.id === p.cat) : cats?.[p.cat];
  return p.img || (typeof gal === 'string' ? gal : gal?.src || gal?.url) || cat?.img || '/assets/hero-products.jpg';
}
function fmtDate(v: Any) {
  if (!v) return '';
  const d = new Date(v);
  if (isNaN(d.getTime())) return String(v);
  return d.toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
}
async function apiPost(payload: Any): Promise<Any> {
  const r = await fetch('/api/admin', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload), credentials: 'same-origin',
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j?.error) throw new Error(j?.error || j?.message || `Something went wrong (${r.status}). Please try again.`);
  return j;
}
async function apiUpload(file: File, kind: string): Promise<string> {
  const fd = new FormData();
  fd.append('file', file); fd.append('kind', kind);
  const r = await fetch('/api/admin/upload', { method: 'POST', body: fd, credentials: 'same-origin' });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j?.url) throw new Error(j?.error || j?.message || `Upload failed (${r.status}). Please try again.`);
  return j.url as string;
}

/* ---------- small building blocks ---------- */
function Field({ label, hint, children }: Any) {
  return <label className="adm-field"><span>{label}</span>{children}{hint ? <small>{hint}</small> : null}</label>;
}
function Toggle({ label, checked, onChange }: Any) {
  return (
    <label className="adm-toggle">
      <input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="track" />{label}
    </label>
  );
}
function StatusPill({ status }: Any) {
  const s = status === 'live' ? 'published' : status || 'draft';
  return <span className={`adm-pill adm-pill-${s}`}>{s === 'published' ? 'Published' : s === 'archived' ? 'Archived' : 'Draft'}</span>;
}
function Section({ title, sub, children, action }: Any) {
  return (
    <section className="adm-card">
      <div className="adm-section-head"><h2>{title}</h2><span className="adm-spacer" />{action}{sub ? <p>{sub}</p> : null}</div>
      {children}
    </section>
  );
}

/* Exact replica of the public product card (uses the site's own .pcard CSS) */
function ProductCardPreview({ p, cats }: { p: Any; cats: Any[] }) {
  const cat = cats.find((c) => c.id === p.cat);
  return (
    <article className="pcard" style={{ ['--accent' as Any]: cat?.color || '#cf7326' }}>
      <div className="pimgwrap">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="pimg" src={productImg(p, cats)} alt="" />
        <span className="cat-chip">{cat?.name || 'Category'}</span>
        <span className="heart" aria-hidden="true"><Icon d={I.heart} /></span>
      </div>
      <div className="pbody">
        <span className="grade-code">{p.code || 'CODE'}</span>
        <h3>{p.name || 'Product name'}</h3>
        <p className="desc">{p.desc || 'Short description will appear here.'}</p>
        <div className="tags"><Icon d={I.check} size={15} /><span>{(p.apps || []).join(' · ') || 'Applications'}</span></div>
        <div className="tags"><Icon d={I.box} size={15} /><span>{(p.pack || []).join(' · ') || 'Packaging'}</span></div>
        <div className="pactions">
          <span className="btn btn-orange btn-sm"><Icon d={I.cart} size={16} />Add to Enquiry</span>
          <span className="btn btn-outline btn-sm">Details <Icon d={I.arrow} size={14} /></span>
        </div>
      </div>
    </article>
  );
}

function publishChecklist(p: Any, cats: Any[]) {
  return [
    { ok: !!p.code?.trim(), label: 'Grade code added (e.g. EP-450)' },
    { ok: !!p.name?.trim(), label: 'Product name added' },
    { ok: !!cats.find((c) => c.id === p.cat), label: 'Category chosen' },
    { ok: (p.desc || '').trim().length >= 40, label: 'Short description written (40+ characters)' },
    { ok: !!(p.img || (p.gallery || []).length), label: 'Main photo added' },
    { ok: (p.specs || []).some((s: Any) => s[0] && s[1]), label: 'At least one specification filled in' },
    { ok: (p.pack || []).some((x: string) => x.trim()), label: 'Packaging added' },
    { ok: (p.apps || []).length > 0, label: 'At least one application chosen' },
    { ok: !p.suggested, label: 'Suggested data checked and confirmed' },
  ];
}

/* ================= main ================= */
export default function AdminPage() {
  const [phase, setPhase] = useState<'loading' | 'login' | 'app'>('loading');
  const [data, setData] = useState<Any>(null);
  const [view, setView] = useState<View>('dashboard');
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState<{ msg: string; err?: boolean } | null>(null);
  const [confirm, setConfirm] = useState<{ title: string; body: string; actionLabel: string; danger?: boolean; onYes: () => void } | null>(null);
  const [busy, setBusy] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null); // product id, 'new', or null
  const [pwModal, setPwModal] = useState(false);
  const toastTimer = useRef<Any>(null);
  const pwPrompted = useRef(false);

  const showToast = useCallback((msg: string, err?: boolean) => {
    setToast({ msg, err });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 4200);
  }, []);

  const reload = useCallback(async () => {
    const r = await fetch('/api/admin', { credentials: 'same-origin', cache: 'no-store' });
    if (r.status === 401) { setPhase('login'); setData(null); return null; }
    if (!r.ok) throw new Error(`Could not load admin data (${r.status}).`);
    const j = await r.json();
    setData(j); setPhase('app');
    return j;
  }, []);

  useEffect(() => { reload().catch(() => setPhase('login')); }, [reload]);

  useEffect(() => {
    if (phase === 'app' && data?.user?.mustChangePassword && !pwPrompted.current) {
      pwPrompted.current = true; setPwModal(true);
    }
  }, [phase, data]);

  const mutate = useCallback(async (payload: Any, successMsg: string, silent?: boolean) => {
    setBusy(true);
    try {
      await apiPost(payload);
      await reload();
      if (!silent) showToast(successMsg);
      return true;
    } catch (e: Any) {
      showToast(e.message || 'Something went wrong.', true);
      return false;
    } finally { setBusy(false); }
  }, [reload, showToast]);

  const catalog = data?.catalog || {};
  const cats = useMemo(() => normCats(catalog.cats), [catalog.cats]);
  const grades = useMemo(() => (Array.isArray(catalog.grades) ? catalog.grades : []).map(normProduct), [catalog.grades]);
  const appNames = useMemo(() => namesOf(catalog.applications), [catalog.applications]);
  const settings = catalog.settings || {};
  const users = Array.isArray(data?.users) ? data.users : [];
  const audit = Array.isArray(data?.audit) ? data.audit : [];
  const counts = useMemo(() => ({
    total: grades.length,
    published: grades.filter((g: Any) => g.status === 'published').length,
    draft: grades.filter((g: Any) => g.status === 'draft').length,
    archived: grades.filter((g: Any) => g.status === 'archived').length,
    featured: grades.filter((g: Any) => g.featured && g.status !== 'archived').length,
    suggested: grades.filter((g: Any) => g.suggested && g.status !== 'archived').length,
  }), [grades]);

  if (phase === 'loading') {
    return (
      <div className="admin-shell"><div className="adm-loading"><div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={LOGO} alt="Alkora Chemicals" />
        <div>Opening admin…</div><div className="adm-spin" />
      </div></div></div>
    );
  }
  if (phase === 'login') {
    return <div className="admin-shell"><Login onDone={reload} /></div>;
  }

  const go = (v: View) => { setView(v); setEditingId(null); setMenuOpen(false); window.scrollTo({ top: 0 }); };
  const navCount = (id: View) =>
    id === 'products' ? counts.total : id === 'categories' ? cats.length : id === 'users' ? users.length : null;

  return (
    <div className="admin-shell">
      <div className="adm-layout">
        {menuOpen && <div className="adm-scrim" onClick={() => setMenuOpen(false)} />}
        <aside className={`adm-sidebar${menuOpen ? ' open' : ''}`}>
          <div className="adm-side-logo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={LOGO} alt="" />
            <span><b>ALKORA</b><small>CHEMICALS · ADMIN</small></span>
          </div>
          <nav className="adm-nav" aria-label="Admin">
            {NAV.map((n) => (
              <button key={n.id} className={view === n.id ? 'active' : ''} onClick={() => go(n.id)}>
                <Icon d={n.icon} />{n.label}
                {navCount(n.id) !== null && <span className="adm-nav-count">{navCount(n.id)}</span>}
              </button>
            ))}
          </nav>
          <div className="adm-side-foot">
            <div className="adm-side-user">
              <b>{data.user?.name || 'Admin'}</b>
              <span>{data.user?.email || ''}</span>
            </div>
            <div className="adm-row">
              <a className="adm-side-btn" href="/" target="_blank" rel="noopener"><Icon d={I.eye} />View site</a>
              <button className="adm-side-btn" onClick={async () => {
                try { await apiPost({ action: 'logout' }); } catch { /* still sign out locally */ }
                setData(null); setPhase('login'); pwPrompted.current = false;
              }}><Icon d={I.logout} />Sign out</button>
            </div>
          </div>
        </aside>

        <div className="adm-main">
          <header className="adm-topbar">
            <button className="adm-icon-btn adm-burger" aria-label="Open menu" onClick={() => setMenuOpen(true)}>
              <Icon d={I.menu} />
            </button>
            <div>
              <h1>{editingId ? (editingId === 'new' ? 'Add product' : 'Edit product') : VIEW_TITLES[view][0]}</h1>
              <p>{editingId ? 'Changes go live only when you publish' : VIEW_TITLES[view][1]}</p>
            </div>
            <span className="adm-spacer" />
            {view === 'products' && !editingId && (
              <button className="adm-btn adm-btn-orange" onClick={() => setEditingId('new')}>
                <Icon d={I.plus} />Add product
              </button>
            )}
          </header>

          <main className="adm-content">
            {data.user?.mustChangePassword && (
              <div className="adm-banner" role="alert">
                <span><b>Please set a new password.</b> Your account is still using a temporary password.</span>
                <span className="adm-spacer" />
                <button className="adm-btn adm-btn-dark adm-btn-sm" onClick={() => setPwModal(true)}>Change password now</button>
              </div>
            )}

            {editingId ? (
              <ProductEditor
                key={editingId}
                initial={editingId === 'new'
                  ? normProduct({ cat: cats[0]?.id || '', sort: counts.total + 1, specs: [['', '']], pack: ['200 kg drum'] })
                  : grades.find((g: Any) => g.id === editingId) || normProduct({})}
                isNew={editingId === 'new'}
                cats={cats} appNames={appNames} busy={busy} existing={grades}
                onBack={() => setEditingId(null)}
                mutate={mutate} setConfirm={setConfirm} showToast={showToast}
              />
            ) : view === 'dashboard' ? (
              <Dashboard counts={counts} cats={cats} grades={grades} audit={audit} stats={data.stats}
                go={go} onEdit={(id: string) => { setView('products'); setEditingId(id); }} />
            ) : view === 'products' ? (
              <ProductList grades={grades} cats={cats} counts={counts} busy={busy}
                onEdit={(id: string) => setEditingId(id)} onNew={() => setEditingId('new')}
                mutate={mutate} setConfirm={setConfirm} />
            ) : view === 'categories' ? (
              <Categories cats={cats} grades={grades} busy={busy} mutate={mutate}
                setConfirm={setConfirm} showToast={showToast} />
            ) : view === 'homepage' ? (
              <Homepage grades={grades} cats={cats} settings={settings} busy={busy} mutate={mutate} showToast={showToast} />
            ) : view === 'users' ? (
              <Users users={users} currentUser={data.user} busy={busy} mutate={mutate} setConfirm={setConfirm} />
            ) : view === 'settings' ? (
              <Settings settings={settings} user={data.user} busy={busy}
                mutate={mutate} onChangePassword={() => setPwModal(true)} />
            ) : (
              <Audit audit={audit} auditMeta={data.auditMeta} reload={reload} />
            )}
          </main>
        </div>
      </div>

      {confirm && (
        <div className="adm-modal-back" role="dialog" aria-modal="true">
          <div className="adm-modal">
            <h2>{confirm.title}</h2>
            <p className="adm-muted" style={{ margin: '0 0 20px' }}>{confirm.body}</p>
            <div className="adm-row" style={{ justifyContent: 'flex-end' }}>
              <button className="adm-btn adm-btn-outline" onClick={() => setConfirm(null)}>Cancel</button>
              <button className={`adm-btn ${confirm.danger ? 'adm-btn-danger' : 'adm-btn-orange'}`}
                onClick={() => { const f = confirm.onYes; setConfirm(null); f(); }}>
                {confirm.actionLabel}
              </button>
            </div>
          </div>
        </div>
      )}
      {pwModal && (
        <ChangePasswordModal forced={!!data.user?.mustChangePassword}
          onClose={() => setPwModal(false)} showToast={showToast}
          onDone={async () => { setPwModal(false); await reload(); }} />
      )}
      {toast && <div className={`adm-toast${toast.err ? ' err' : ''}`} role="status">{toast.msg}</div>}
    </div>
  );
}

/* ================= login ================= */
function Login({ onDone }: Any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e: Any) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try {
      await apiPost({ action: 'login', email: email.trim(), password });
      await onDone();
    } catch (ex: Any) {
      setErr(ex.message || 'Sign-in failed. Please check your email and password.');
    } finally { setBusy(false); }
  };
  return (
    <div className="adm-login">
      <form className="adm-login-card" onSubmit={submit}>
        <div className="adm-login-logo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={LOGO} alt="" />
          <span><b>ALKORA</b><small>CHEMICALS</small></span>
        </div>
        <h1>Admin sign in</h1>
        <p className="adm-muted" style={{ margin: '0 0 20px' }}>Manage products, categories and the homepage.</p>
        <div className="adm-stack">
          {err && <div className="adm-error" role="alert">{err}</div>}
          <Field label="Email">
            <input className="adm-input" type="email" autoComplete="username" required value={email}
              onChange={(e) => setEmail(e.target.value)} placeholder="you@alkorachemicals.com" />
          </Field>
          <Field label="Password">
            <span className="adm-pw-wrap">
              <input className="adm-input" type={show ? 'text' : 'password'} autoComplete="current-password"
                required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" />
              <button type="button" className="adm-pw-eye" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button>
            </span>
          </Field>
          <button className="adm-btn adm-btn-orange" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
          <p className="adm-small adm-muted" style={{ textAlign: 'center', margin: 0 }}>
            Forgot your password? Ask another admin to reset it for you.
          </p>
        </div>
      </form>
    </div>
  );
}

function ChangePasswordModal({ forced, onClose, onDone, showToast }: Any) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [again, setAgain] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e: Any) => {
    e.preventDefault(); setErr('');
    if (next.length < 8) return setErr('New password must be at least 8 characters.');
    if (next !== again) return setErr('The two new passwords do not match.');
    if (next === current) return setErr('New password must be different from the current one.');
    setBusy(true);
    try {
      await apiPost({ action: 'changePassword', current, next });
      showToast('Password changed. Use the new password next time you sign in.');
      await onDone();
    } catch (ex: Any) { setErr(ex.message || 'Could not change the password.'); }
    finally { setBusy(false); }
  };
  return (
    <div className="adm-modal-back" role="dialog" aria-modal="true">
      <form className="adm-modal" onSubmit={submit}>
        <h2>{forced ? 'Set a new password' : 'Change password'}</h2>
        <p className="adm-muted" style={{ margin: '0 0 16px' }}>
          {forced ? 'For safety, replace the temporary password before you continue.' : 'Enter your current password, then choose a new one.'}
        </p>
        <div className="adm-stack">
          {err && <div className="adm-error" role="alert">{err}</div>}
          <Field label="Current password">
            <input className="adm-input" type="password" autoComplete="current-password" required
              value={current} onChange={(e) => setCurrent(e.target.value)} />
          </Field>
          <Field label="New password" hint="At least 8 characters.">
            <input className="adm-input" type="password" autoComplete="new-password" required
              value={next} onChange={(e) => setNext(e.target.value)} />
          </Field>
          <Field label="Type new password again">
            <input className="adm-input" type="password" autoComplete="new-password" required
              value={again} onChange={(e) => setAgain(e.target.value)} />
          </Field>
          <div className="adm-row" style={{ justifyContent: 'flex-end' }}>
            {!forced && <button type="button" className="adm-btn adm-btn-outline" onClick={onClose}>Cancel</button>}
            {forced && <button type="button" className="adm-btn adm-btn-ghost" onClick={onClose}>Do it later</button>}
            <button className="adm-btn adm-btn-orange" disabled={busy}>{busy ? 'Saving…' : 'Save new password'}</button>
          </div>
        </div>
      </form>
    </div>
  );
}

/* ================= dashboard ================= */
function Dashboard({ counts, cats, grades, audit, stats, go, onEdit }: Any) {
  const suggested = grades.filter((g: Any) => g.suggested && g.status !== 'archived');
  const maxCat = Math.max(1, ...cats.map((c: Any) => grades.filter((g: Any) => g.cat === c.id).length));
  const visitors = stats?.visitors ?? stats?.visitorCount ?? stats?.totalVisitors;
  return (
    <div>
      <div className="adm-stats">
        <button className="adm-stat accent" onClick={() => go('products')}>
          <div className="num">{counts.published}</div><div className="lbl">Live products</div>
          <div className="sub">of {counts.total} total grades</div>
        </button>
        <button className="adm-stat" onClick={() => go('products')}>
          <div className="num">{counts.draft}</div><div className="lbl">Drafts</div>
          <div className="sub">not visible to visitors yet</div>
        </button>
        <button className="adm-stat" onClick={() => go('homepage')}>
          <div className="num">{counts.featured}</div><div className="lbl">On homepage</div>
          <div className="sub">featured grades</div>
        </button>
        <div className="adm-stat">
          <div className="num">{visitors !== undefined && visitors !== null ? Number(visitors).toLocaleString('en-IN') : counts.suggested}</div>
          <div className="lbl">{visitors !== undefined && visitors !== null ? 'Website visitors' : 'To check'}</div>
          <div className="sub">{visitors !== undefined && visitors !== null ? 'unique visitors so far' : 'products with suggested data'}</div>
        </div>
      </div>

      {suggested.length > 0 && (
        <div className="adm-banner" role="alert">
          <span><b>{suggested.length} product{suggested.length > 1 ? 's have' : ' has'} suggested data</b> that still needs
            checking — specifications or details we filled in as a starting point. Open each one, correct anything
            wrong, then mark it as checked.</span>
        </div>
      )}

      <div className="adm-dash-grid">
        <div className="adm-stack">
          <Section title="Products by category" sub="How your grades are spread across resin families">
            {cats.length === 0 && <p className="adm-muted">No categories yet.</p>}
            {cats.map((c: Any) => {
              const n = grades.filter((g: Any) => g.cat === c.id && g.status !== 'archived').length;
              return (
                <div className="adm-bar-row" key={c.id}>
                  <span>{c.name}</span>
                  <span className="adm-bar"><i style={{ width: `${(n / maxCat) * 100}%`, background: c.color || '#cf7326' }} /></span>
                  <b>{n}</b>
                </div>
              );
            })}
            <div className="adm-row" style={{ marginTop: 14 }}>
              <button className="adm-btn adm-btn-orange adm-btn-sm" onClick={() => go('products')}>Manage products</button>
              <button className="adm-btn adm-btn-outline adm-btn-sm" onClick={() => go('homepage')}>Arrange homepage</button>
              <button className="adm-btn adm-btn-outline adm-btn-sm" onClick={() => go('categories')}>Categories</button>
            </div>
          </Section>

          {suggested.length > 0 && (
            <Section title="Needs checking" sub="Suggested data — please confirm these are correct">
              <div className="adm-list">
                {suggested.slice(0, 6).map((g: Any) => (
                  <div className="adm-list-row" key={g.id}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img className="adm-thumb" src={productImg(g, cats)} alt="" />
                    <div className="adm-list-main">
                      <span className="code">{g.code}</span><b>{g.name}</b>
                      <p>{cats.find((c: Any) => c.id === g.cat)?.name || ''}</p>
                    </div>
                    <span className="adm-pill adm-pill-suggested">Check data</span>
                    <button className="adm-btn adm-btn-outline adm-btn-sm" onClick={() => onEdit(g.id)}>Review</button>
                  </div>
                ))}
              </div>
            </Section>
          )}
        </div>

        <Section title="Recent activity" sub="Latest changes in this admin"
          action={<button className="adm-btn adm-btn-ghost adm-btn-sm" onClick={() => go('audit')}>See all</button>}>
          {audit.length === 0 && <p className="adm-muted adm-small">No activity recorded yet. Changes you make will appear here.</p>}
          {audit.slice(0, 8).map((a: Any, i: number) => <AuditRow key={a.id || i} a={a} />)}
        </Section>
      </div>
    </div>
  );
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function AuditRow({ a }: Any) {
  const who = a.actorName || a.actor || a.user || a.email || a.by || '';
  const verbs: Any = { create: 'Added', update: 'Updated', save: 'Saved', delete: 'Deleted', deleteProduct: 'Deleted product',
    archiveProduct: 'Archived product', duplicate: 'Duplicated product', login: 'Signed in', 'change-password': 'Changed password' };
  const rawName = a.entityName || (UUID_RE.test(String(a.entityId || '')) ? '' : a.entityId) || '';
  const entityLabel = a.entity === 'product' ? 'product' : a.entity === 'category' ? 'category' : a.entity === 'settings' ? '' : a.entity || '';
  const what = a.message || a.summary ||
    [verbs[a.action] || String(a.action || 'Changed').replace(/([A-Z])/g, ' $1').toLowerCase(), entityLabel, rawName]
      .filter(Boolean).join(' ').replace(/^./, (c: string) => c.toUpperCase());
  const when = a.at || a.time || a.createdAt || a.timestamp || a.date;
  return (
    <div className="adm-audit-row">
      <span className="adm-audit-dot" />
      <span><b>{what}</b>{who ? <span className="adm-muted"> — {typeof who === 'object' ? who.name || who.email : who}</span> : null}</span>
      <time>{fmtDate(when)}</time>
    </div>
  );
}

function Audit({ audit, auditMeta, reload }: Any) {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(auditMeta?.page || 1);
  const [pageSize, setPageSize] = useState(auditMeta?.pageSize || 20);
  const [rows, setRows] = useState<Any[]>(audit || []);
  const [meta, setMeta] = useState<Any>(auditMeta || { page: 1, pageSize: 20, total: (audit || []).length, pages: 1, retentionDays: 60 });
  const [loading, setLoading] = useState(false);
  const fetchPage = async (pg: number, ps: number, query: string) => {
    setLoading(true);
    try {
      const r = await fetch(`/api/admin?auditPage=${pg}&auditPageSize=${ps}&auditQ=${encodeURIComponent(query)}`, { credentials: 'same-origin' });
      const j = await r.json();
      if (r.ok) { setRows(j.audit || []); setMeta(j.auditMeta || meta); setPage(j.auditMeta?.page || pg); }
    } catch { /* keep current rows */ } finally { setLoading(false); }
  };
  useEffect(() => { const t = setTimeout(() => fetchPage(1, pageSize, q), 350); return () => clearTimeout(t); }, [q]); // eslint-disable-line
  const total = meta?.total ?? rows.length;
  const pages = meta?.pages ?? 1;
  return (
    <Section title="Activity log" sub={`Who changed what, newest first · entries older than ${meta?.retentionDays || 60} days are deleted automatically`}>
      <div className="adm-toolbar">
        <div className="adm-search">
          <Icon d={I.search} />
          <input className="adm-input" placeholder="Search activity…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="adm-select" style={{ width: 'auto', flex: '0 1 150px' }} value={pageSize} aria-label="Entries per page"
          onChange={(e) => { const ps = Number(e.target.value); setPageSize(ps); fetchPage(1, ps, q); }}>
          <option value={10}>10 per page</option><option value={20}>20 per page</option><option value={50}>50 per page</option>
        </select>
      </div>
      {rows.length === 0
        ? <div className="adm-empty"><b>Nothing here yet</b>Changes you make will be listed here.</div>
        : rows.map((a: Any, i: number) => <AuditRow key={a.id || i} a={a} />)}
      <div className="adm-toolbar adm-pagination" style={{ marginTop: 14, marginBottom: 0 }}>
        <span className="adm-small adm-muted">Showing {rows.length} of {total} entries · Page {page} of {pages}</span>
        <span className="adm-spacer" />
        <button className="adm-btn adm-btn-outline adm-btn-sm" disabled={loading || page <= 1}
          onClick={() => fetchPage(page - 1, pageSize, q)}>← Previous</button>
        <button className="adm-btn adm-btn-outline adm-btn-sm" disabled={loading || page >= pages}
          onClick={() => fetchPage(page + 1, pageSize, q)}>Next →</button>
      </div>
    </Section>
  );
}

/* ================= product list ================= */
function ProductList({ grades, cats, counts, busy, onEdit, onNew, mutate, setConfirm }: Any) {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('all');
  const [cat, setCat] = useState('all');
  const list = grades
    .filter((g: Any) => status === 'all' || g.status === status)
    .filter((g: Any) => cat === 'all' || g.cat === cat)
    .filter((g: Any) => `${g.code} ${g.name} ${g.desc}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a: Any, b: Any) => (a.sort || 0) - (b.sort || 0) || String(a.code).localeCompare(String(b.code)));
  const pills: [string, string, number][] = [
    ['all', 'All', counts.total], ['published', 'Published', counts.published],
    ['draft', 'Drafts', counts.draft], ['archived', 'Archived', counts.archived],
  ];
  return (
    <div>
      <div className="adm-toolbar">
        <div className="adm-search">
          <Icon d={I.search} />
          <input className="adm-input" placeholder="Search by code or name — try EP-450" value={q}
            onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="adm-select" style={{ width: 'auto', flex: '0 1 210px' }} value={cat}
          onChange={(e) => setCat(e.target.value)} aria-label="Filter by category">
          <option value="all">All categories</option>
          {cats.map((c: Any) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      <div className="adm-toolbar">
        <div className="adm-filter-pills" role="tablist" aria-label="Filter by status">
          {pills.map(([id, label, n]) => (
            <button key={id} className={status === id ? 'active' : ''} onClick={() => setStatus(id)}>{label} · {n}</button>
          ))}
        </div>
        <span className="adm-spacer" />
        <span className="adm-small adm-muted">Showing {list.length} of {counts.total}</span>
      </div>

      <div className="adm-card" style={{ paddingTop: 6, paddingBottom: 6 }}>
        {list.length === 0 ? (
          <div className="adm-empty">
            <b>No products found</b>
            {counts.total === 0 ? 'Add your first product to get started.' : 'Try a different search or filter.'}
            <div style={{ marginTop: 14 }}>
              <button className="adm-btn adm-btn-orange" onClick={onNew}><Icon d={I.plus} />Add product</button>
            </div>
          </div>
        ) : (
          <div className="adm-list">
            {list.map((g: Any) => (
              <div className="adm-list-row" key={g.id}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="adm-thumb" src={productImg(g, cats)} alt="" loading="lazy" />
                <div className="adm-list-main">
                  <span className="code">{g.code}</span>
                  <b>{g.name}</b>
                  <p>{cats.find((c: Any) => c.id === g.cat)?.name || 'No category'} · {g.desc}</p>
                </div>
                {g.featured && <span className="adm-pill adm-pill-featured">★ Homepage</span>}
                {g.suggested && <span className="adm-pill adm-pill-suggested">Check data</span>}
                <StatusPill status={g.status} />
                <div className="adm-list-actions">
                  {g.status === 'published' && (
                    <a className="adm-btn adm-btn-ghost adm-btn-sm" href={`/products/grade/${g.id}/`} target="_blank" rel="noopener">View live</a>
                  )}
                  <button className="adm-btn adm-btn-outline adm-btn-sm" onClick={() => onEdit(g.id)}>
                    <Icon d={I.edit} />Edit
                  </button>
                  <button className="adm-icon-btn" title="Duplicate" aria-label={`Duplicate ${g.code}`} disabled={busy}
                    onClick={() => mutate({ action: 'duplicateProduct', id: g.id }, `${g.code} duplicated as a draft.`)}>
                    <Icon d={I.copy} />
                  </button>
                  {g.status !== 'archived' && (
                    <button className="adm-icon-btn" title="Archive (hide from website)" aria-label={`Archive ${g.code}`} disabled={busy}
                      onClick={() => setConfirm({
                        title: `Archive ${g.code}?`,
                        body: 'It will disappear from the website but stays here, so you can bring it back later.',
                        actionLabel: 'Archive',
                        onYes: () => mutate({ action: 'archiveProduct', id: g.id }, `${g.code} archived.`),
                      })}>
                      <Icon d={I.archive} />
                    </button>
                  )}
                  <button className="adm-icon-btn danger" title="Delete forever" aria-label={`Delete ${g.code}`} disabled={busy}
                    onClick={() => setConfirm({
                      title: `Delete ${g.code} forever?`,
                      body: 'This cannot be undone. If you only want to hide it from the website, use Archive instead.',
                      actionLabel: 'Delete forever', danger: true,
                      onYes: () => mutate({ action: 'deleteProduct', id: g.id }, `${g.code} deleted.`),
                    })}>
                    <Icon d={I.trash} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ================= product editor ================= */
function ProductEditor({ initial, isNew, cats, appNames, busy, onBack, mutate, setConfirm, showToast, existing }: Any) {
  const [p, setP] = useState<Any>(() => JSON.parse(JSON.stringify(normProduct(initial))));
  const [uploading, setUploading] = useState('');
  const [galleryUrl, setGalleryUrl] = useState('');
  const [customApp, setCustomApp] = useState('');
  const original = useRef(JSON.stringify(normProduct(initial)));
  const dirty = JSON.stringify(p) !== original.current;
  const dupCode = (existing || []).find((g: Any) => g.id !== p.id && String(g.code || '').trim().toLowerCase() === String(p.code || '').trim().toLowerCase() && p.code.trim());
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  const set = (patch: Any) => setP((prev: Any) => ({ ...prev, ...patch }));
  const checklist = publishChecklist(p, cats);
  const missing = checklist.filter((c) => !c.ok);

  const upload = async (files: FileList | null, kind: string, apply: (url: string) => void) => {
    if (!files?.length) return;
    setUploading(kind);
    try {
      for (const f of Array.from(files)) apply(await apiUpload(f, kind));
      showToast('Upload complete.');
    } catch (e: Any) { showToast(e.message, true); }
    finally { setUploading(''); }
  };

  const save = async (statusOverride?: string) => {
    if (!p.code.trim() || !p.name.trim()) { showToast('Please add a grade code and product name first.', true); return; }
    if (dupCode) { showToast(`Grade code ${p.code.trim()} is already used by “${dupCode.name}”. Please use a different code.`, true); return; }
    const product = {
      ...p,
      id: p.id || slugify(p.code),
      code: p.code.trim(), name: p.name.trim(),
      specs: p.specs.filter((s: Any) => s[0].trim() || s[1].trim()),
      pack: p.pack.map((x: string) => x.trim()).filter(Boolean),
      status: statusOverride || p.status,
      sort: Number(p.sort) || 0, featuredSort: Number(p.featuredSort) || 0,
    };
    const ok = await mutate({ action: 'saveProduct', product, isNew },
      product.status === 'published' ? `${product.code} is live on the website.`
        : product.status === 'archived' ? `${product.code} archived.` : `${product.code} saved as draft.`);
    if (ok) onBack();
  };

  const publish = () => {
    if (missing.length) {
      setConfirm({
        title: 'Publish with items missing?',
        body: `Still missing: ${missing.map((m) => m.label.toLowerCase()).join('; ')}. You can publish now and fix these later.`,
        actionLabel: 'Publish anyway', onYes: () => save('published'),
      });
    } else save('published');
  };

  const leave = () => {
    if (!dirty) return onBack();
    setConfirm({
      title: 'Leave without saving?', body: 'You have unsaved changes. They will be lost if you leave now.',
      actionLabel: 'Leave anyway', danger: true, onYes: onBack,
    });
  };

  const moveSpec = (i: number, dir: number) => {
    const specs = [...p.specs]; const j = i + dir;
    if (j < 0 || j >= specs.length) return;
    [specs[i], specs[j]] = [specs[j], specs[i]]; set({ specs });
  };

  return (
    <div>
      <div className="adm-row" style={{ marginBottom: 16 }}>
        <button className="adm-btn adm-btn-ghost adm-btn-sm" onClick={leave}><Icon d={I.back} />All products</button>
        <span className="adm-spacer" />
        <StatusPill status={p.status} />
        {p.suggested && <span className="adm-pill adm-pill-suggested">Suggested data — please check</span>}
        {dirty && <span className="adm-small adm-muted">Unsaved changes</span>}
      </div>

      {dupCode && (
        <div className="adm-banner" role="alert">
          <span><b>Grade code already used</b> — {p.code.trim()} belongs to “{dupCode.name}”.
            Please change the code before saving, so customers don’t get confused.</span>
        </div>
      )}
      {p.suggested && (
        <div className="adm-banner" role="alert">
          <span><b>This product contains suggested data</b> — details filled in as a starting point.
            Please check the specifications and description below, correct anything wrong, then confirm.</span>
          <span className="adm-spacer" />
          <button className="adm-btn adm-btn-dark adm-btn-sm" onClick={() => set({ suggested: false })}>
            I checked it — data is correct
          </button>
        </div>
      )}

      <div className="adm-editor-grid">
        <div className="adm-stack">
          <Section title="Basic details" sub="Code, name and category visitors see first">
            <div className="adm-stack">
              <div className="adm-grid2">
                <Field label="Grade code" hint={isNew ? 'e.g. EP-450. The web address is made from this.' : `Web address: /products/grade/${p.id}/`}>
                  <input className="adm-input" value={p.code} placeholder="EP-450"
                    onChange={(e) => set({ code: e.target.value.toUpperCase() })} />
                </Field>
                <Field label="Category">
                  <select className="adm-select" value={p.cat} onChange={(e) => set({ cat: e.target.value })}>
                    <option value="">Choose a category…</option>
                    {cats.map((c: Any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </Field>
              </div>
              <Field label="Product name">
                <input className="adm-input" value={p.name} placeholder="Liquid Epoxy Resin (DGEBA)"
                  onChange={(e) => set({ name: e.target.value })} />
              </Field>
              <div className="adm-grid2">
                <Field label="Position in product list" hint="Lower numbers appear first.">
                  <input className="adm-input" type="number" value={p.sort}
                    onChange={(e) => set({ sort: e.target.value })} />
                </Field>
                <Field label="Status">
                  <div className="adm-seg" role="tablist" aria-label="Product status">
                    {[['draft', 'Draft'], ['published', 'Published'], ['archived', 'Archived']].map(([id, label]) => (
                      <button key={id} type="button" className={p.status === id ? 'active' : ''}
                        onClick={() => set({ status: id })}>{label}</button>
                    ))}
                  </div>
                </Field>
              </div>
            </div>
          </Section>

          <Section title="Description" sub="Short text for cards and search results; long text for the product page">
            <div className="adm-stack">
              <Field label="Short description">
                <textarea className="adm-textarea" rows={3} value={p.desc}
                  placeholder="One or two sentences: what it is and what it is used for."
                  onChange={(e) => set({ desc: e.target.value })} />
              </Field>
              <div className="adm-char-count">{p.desc.length} characters{p.desc.length < 40 ? ' — aim for 40 or more' : ''}</div>
              <Field label="Long description" hint="Shown on the product page. Leave blank to reuse the short description.">
                <textarea className="adm-textarea" rows={6} value={p.longDesc}
                  placeholder="More detail: performance, typical uses, how it is supplied…"
                  onChange={(e) => set({ longDesc: e.target.value })} />
              </Field>
            </div>
          </Section>

          <Section title="Specifications" sub="The table shown on the product page — label on the left, value on the right"
            action={<button className="adm-btn adm-btn-outline adm-btn-sm"
              onClick={() => set({ specs: [...p.specs, ['', '']] })}><Icon d={I.plus} />Add row</button>}>
            <div className="adm-stack" style={{ gap: 9 }}>
              {p.specs.length === 0 && <p className="adm-muted adm-small">No specifications yet. Add your first row.</p>}
              {p.specs.map((s: Any, i: number) => (
                <div className="adm-repeater-row" key={i}>
                  <input className="adm-input" placeholder="Label — e.g. Viscosity (25°C)" value={s[0]}
                    onChange={(e) => { const specs = [...p.specs]; specs[i] = [e.target.value, s[1]]; set({ specs }); }} />
                  <input className="adm-input" placeholder="Value — e.g. 11,000–15,000 mPa·s" value={s[1]}
                    onChange={(e) => { const specs = [...p.specs]; specs[i] = [s[0], e.target.value]; set({ specs }); }} />
                  <span className="adm-row" style={{ gap: 4, flexWrap: 'nowrap' }}>
                    <button className="adm-icon-btn" aria-label="Move row up" disabled={i === 0} onClick={() => moveSpec(i, -1)}><Icon d={I.up} /></button>
                    <button className="adm-icon-btn" aria-label="Move row down" disabled={i === p.specs.length - 1} onClick={() => moveSpec(i, 1)}><Icon d={I.down} /></button>
                    <button className="adm-icon-btn danger" aria-label="Remove row"
                      onClick={() => set({ specs: p.specs.filter((_: Any, j: number) => j !== i) })}><Icon d={I.trash} /></button>
                  </span>
                </div>
              ))}
              <div>
                <Toggle label="Show quick-look bars (viscosity / colour / drying time)"
                  checked={!!p.viz} onChange={(v: boolean) => set({ viz: v ? [50, 5, 8] : null })} />
                {p.viz && (
                  <div className="adm-grid3" style={{ marginTop: 8 }}>
                    <Field label="Thickness (0–100)" hint="0 = thin, 100 = very thick">
                      <input className="adm-input" type="number" min={0} max={100} value={p.viz[0]}
                        onChange={(e) => set({ viz: [Number(e.target.value), p.viz[1], p.viz[2]] })} />
                    </Field>
                    <Field label="Colour, Gardner (1–18)" hint="1 = clear, 18 = dark">
                      <input className="adm-input" type="number" min={1} max={18} value={p.viz[1]}
                        onChange={(e) => set({ viz: [p.viz[0], Number(e.target.value), p.viz[2]] })} />
                    </Field>
                    <Field label="Drying time (hours)">
                      <input className="adm-input" type="number" min={0} step="0.5" value={p.viz[2]}
                        onChange={(e) => set({ viz: [p.viz[0], p.viz[1], Number(e.target.value)] })} />
                    </Field>
                  </div>
                )}
              </div>
            </div>
          </Section>

          <Section title="Packaging" sub="Pack sizes customers can enquire about"
            action={<button className="adm-btn adm-btn-outline adm-btn-sm"
              onClick={() => set({ pack: [...p.pack, ''] })}><Icon d={I.plus} />Add pack</button>}>
            <div className="adm-stack" style={{ gap: 9 }}>
              {p.pack.map((x: string, i: number) => (
                <div className="adm-repeater-row pack" key={i}>
                  <input className="adm-input" placeholder="e.g. 200 kg drum" value={x}
                    onChange={(e) => { const pack = [...p.pack]; pack[i] = e.target.value; set({ pack }); }} />
                  <button className="adm-icon-btn danger" aria-label="Remove pack"
                    onClick={() => set({ pack: p.pack.filter((_: string, j: number) => j !== i) })}><Icon d={I.trash} /></button>
                </div>
              ))}
              <div className="adm-chips">
                {['200 kg drum', '220 kg drum', 'IBC 1000 kg', '25 kg bag', 'Custom'].map((x) => (
                  <button key={x} type="button" className="adm-chip"
                    onClick={() => !p.pack.includes(x) && set({ pack: [...p.pack.filter(Boolean), x] })}>+ {x}</button>
                ))}
              </div>
            </div>
          </Section>

          <Section title="Applications" sub="Tap to choose where this grade is used">
            <div className="adm-stack">
              <div className="adm-chips">
                {[...new Set([...appNames, ...p.apps])].map((a) => (
                  <button key={a} type="button" className={`adm-chip${p.apps.includes(a) ? ' on' : ''}`}
                    onClick={() => set({ apps: p.apps.includes(a) ? p.apps.filter((x: string) => x !== a) : [...p.apps, a] })}>
                    {p.apps.includes(a) ? '✓ ' : ''}{a}
                  </button>
                ))}
              </div>
              <div className="adm-row">
                <input className="adm-input" style={{ flex: '1 1 220px' }} placeholder="Add another application…"
                  value={customApp} onChange={(e) => setCustomApp(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (customApp.trim()) { set({ apps: [...p.apps, customApp.trim()] }); setCustomApp(''); } } }} />
                <button className="adm-btn adm-btn-outline" onClick={() => {
                  if (customApp.trim()) { set({ apps: [...p.apps, customApp.trim()] }); setCustomApp(''); }
                }}>Add</button>
              </div>
            </div>
          </Section>

          <Section title="Photos" sub="The main photo appears on cards; gallery photos appear on the product page">
            <div className="adm-stack">
              <Field label="Main photo">
                <div className="adm-file-row">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="adm-thumb" src={productImg(p, cats)} alt="" />
                  <input className="adm-input" placeholder="Photo web address, or upload →" value={p.img}
                    onChange={(e) => set({ img: e.target.value })} />
                  <label className="adm-upload">
                    <Icon d={I.upload} />{uploading === 'image' ? 'Uploading…' : 'Upload photo'}
                    <input type="file" accept="image/*"
                      onChange={(e) => { upload(e.target.files, 'image', (url) => set({ img: url })); e.target.value = ''; }} />
                  </label>
                </div>
              </Field>
              <Field label="Gallery photos">
                <>
                  {p.gallery.length > 0 && (
                    <div className="adm-gallery" style={{ marginBottom: 10 }}>
                      {p.gallery.map((url: string, i: number) => (
                        <div className="adm-gal-item" key={url + i}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={url} alt="" loading="lazy" />
                          {p.img === url && <span className="adm-gal-main">MAIN</span>}
                          <div className="gal-actions">
                            <button type="button" onClick={() => set({ img: url })}>Set main</button>
                            <button type="button" aria-label="Move earlier" disabled={i === 0} onClick={() => {
                              const g = [...p.gallery];[g[i - 1], g[i]] = [g[i], g[i - 1]]; set({ gallery: g });
                            }}>←</button>
                            <button type="button" aria-label="Move later" disabled={i === p.gallery.length - 1} onClick={() => {
                              const g = [...p.gallery];[g[i + 1], g[i]] = [g[i], g[i + 1]]; set({ gallery: g });
                            }}>→</button>
                            <button type="button" onClick={() => set({ gallery: p.gallery.filter((_: string, j: number) => j !== i) })}>Remove</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="adm-file-row">
                    <input className="adm-input" placeholder="Paste a photo web address…" value={galleryUrl}
                      onChange={(e) => setGalleryUrl(e.target.value)} />
                    <button className="adm-btn adm-btn-outline" onClick={() => {
                      if (galleryUrl.trim()) { set({ gallery: [...p.gallery, galleryUrl.trim()] }); setGalleryUrl(''); }
                    }}>Add photo</button>
                    <label className="adm-upload">
                      <Icon d={I.upload} />{uploading === 'gallery' ? 'Uploading…' : 'Upload photos'}
                      <input type="file" accept="image/*" multiple
                        onChange={(e) => {
                          upload(e.target.files, 'gallery', (url) =>
                            setP((prev: Any) => ({ ...prev, gallery: [...prev.gallery, url] })));
                          e.target.value = '';
                        }} />
                    </label>
                  </div>
                </>
              </Field>
            </div>
          </Section>

          <Section title="Documents (TDS / SDS)" sub="PDFs customers can download from the product page">
            <div className="adm-stack">
              {([['tdsUrl', 'TDS — Technical Data Sheet', 'tds'], ['sdsUrl', 'SDS — Safety Data Sheet', 'sds']] as const).map(([key, label, kind]) => (
                <Field key={key} label={label}>
                  <div className="adm-file-row">
                    <input className="adm-input" placeholder="PDF web address, or upload →" value={p[key]}
                      onChange={(e) => set({ [key]: e.target.value })} />
                    {p[key] && <a className="adm-btn adm-btn-outline adm-btn-sm" href={p[key]} target="_blank" rel="noopener"><Icon d={I.doc} />Open</a>}
                    <label className="adm-upload">
                      <Icon d={I.upload} />{uploading === kind ? 'Uploading…' : 'Upload PDF'}
                      <input type="file" accept="application/pdf,.pdf"
                        onChange={(e) => { upload(e.target.files, kind, (url) => set({ [key]: url })); e.target.value = ''; }} />
                    </label>
                  </div>
                </Field>
              ))}
            </div>
          </Section>

          <Section title="Homepage" sub="Featured grades appear in the homepage showcase">
            <div className="adm-row" style={{ gap: 22 }}>
              <Toggle label="Show on homepage" checked={p.featured}
                onChange={(v: boolean) => set({ featured: v })} />
              {p.featured && (
                <Field label="Homepage position" hint="Lower numbers first. You can also drag in the Homepage tab.">
                  <input className="adm-input" type="number" style={{ width: 130 }} value={p.featuredSort}
                    onChange={(e) => set({ featuredSort: e.target.value })} />
                </Field>
              )}
            </div>
          </Section>

          <Section title="Google listing (SEO)" sub="How this product appears in Google search results. Leave blank to use the name and short description.">
            <div className="adm-stack">
              <Field label="Search title">
                <input className="adm-input" value={p.seoTitle}
                  placeholder={`${p.code || 'EP-450'} ${p.name || 'Product name'} | Alkora Chemicals`}
                  onChange={(e) => set({ seoTitle: e.target.value })} />
              </Field>
              <div className="adm-char-count">{(p.seoTitle || '').length} characters — about 60 is ideal</div>
              <Field label="Search description">
                <textarea className="adm-textarea" rows={2} value={p.seoDescription} placeholder={p.desc}
                  onChange={(e) => set({ seoDescription: e.target.value })} />
              </Field>
              <div className="adm-char-count">{(p.seoDescription || '').length} characters — about 155 is ideal</div>
              <div className="adm-seo-preview" aria-label="Google preview">
                <div className="url">alkorachemicals.com › products › grade › {p.id || slugify(p.code) || '…'}</div>
                <div className="ttl">{p.seoTitle || `${p.code} ${p.name} | Alkora Chemicals`}</div>
                <div className="dsc">{p.seoDescription || p.desc || 'Description will appear here.'}</div>
              </div>
            </div>
          </Section>
        </div>

        <aside className="adm-editor-side">
          <Section title="Live preview" sub="Exactly how the card looks on the website">
            <div className="adm-preview"><ProductCardPreview p={p} cats={cats} /></div>
          </Section>
          <Section title="Ready to publish?">
            <ul className="adm-checklist">
              {checklist.map((c) => (
                <li key={c.label}>
                  <span className={`adm-check${c.ok ? ' ok' : ''}`}>{c.ok ? <Icon d={I.check} size={12} /> : '!'}</span>
                  <span className={c.ok ? '' : 'adm-muted'}>{c.label}</span>
                </li>
              ))}
            </ul>
            <p className="adm-small adm-muted" style={{ margin: '12px 0 0' }}>
              {missing.length === 0 ? 'Everything looks complete.' : `${missing.length} item${missing.length > 1 ? 's' : ''} still to do — drafts can be saved anytime.`}
            </p>
          </Section>
          {!isNew && (
            <Section title="More actions">
              <div className="adm-stack" style={{ gap: 9 }}>
                <button className="adm-btn adm-btn-outline" disabled={busy}
                  onClick={async () => { if (await mutate({ action: 'duplicateProduct', id: p.id }, `${p.code} duplicated as a draft.`)) onBack(); }}>
                  <Icon d={I.copy} />Duplicate as draft
                </button>
                {p.status !== 'archived' && (
                  <button className="adm-btn adm-btn-outline" disabled={busy} onClick={() => setConfirm({
                    title: `Archive ${p.code}?`,
                    body: 'It will disappear from the website but stays in the admin, so you can bring it back later.',
                    actionLabel: 'Archive',
                    onYes: async () => { if (await mutate({ action: 'archiveProduct', id: p.id }, `${p.code} archived.`)) onBack(); },
                  })}><Icon d={I.archive} />Archive (hide from site)</button>
                )}
                <button className="adm-btn adm-btn-danger" disabled={busy} onClick={() => setConfirm({
                  title: `Delete ${p.code} forever?`,
                  body: 'This cannot be undone. If you only want to hide it from the website, use Archive instead.',
                  actionLabel: 'Delete forever', danger: true,
                  onYes: async () => { if (await mutate({ action: 'deleteProduct', id: p.id }, `${p.code} deleted.`)) onBack(); },
                })}><Icon d={I.trash} />Delete forever</button>
              </div>
            </Section>
          )}
        </aside>
      </div>

      <div className="adm-sticky-actions">
        <button className="adm-btn adm-btn-ghost" onClick={leave}>Cancel</button>
        {!isNew && p.status === 'published' && p.id && (
          <a className="adm-btn adm-btn-ghost" href={`/products/grade/${p.id}/`} target="_blank" rel="noopener">View live</a>
        )}
        {dirty && <span className="adm-small adm-muted">Unsaved changes</span>}
        <span className="adm-spacer" />
        <button className="adm-btn adm-btn-outline" disabled={busy} onClick={() => save('draft')}>
          {busy ? 'Saving…' : 'Save as draft'}
        </button>
        <button className="adm-btn adm-btn-orange" disabled={busy} onClick={publish}>
          <Icon d={I.check} />{p.status === 'published' && !isNew ? 'Save & keep live' : 'Publish to website'}
        </button>
      </div>
    </div>
  );
}

/* ================= categories ================= */
function Categories({ cats, grades, busy, mutate, setConfirm, showToast }: Any) {
  const [draft, setDraft] = useState<Any>(null); // category being edited / new
  const [uploading, setUploading] = useState(false);
  const blank = { id: '', name: '', short: '', color: '#cf7326', img: '', desc: '', long: '' };
  const save = async () => {
    if (!draft.name.trim()) return showToast('Please add a category name.', true);
    const category = { ...draft, id: draft.id || slugify(draft.name), name: draft.name.trim() };
    if (await mutate({ action: 'saveCategory', category }, `Category “${category.name}” saved.`)) setDraft(null);
  };
  return (
    <div className="adm-stack">
      <div className="adm-row">
        <p className="adm-muted" style={{ margin: 0, flex: '1 1 260px' }}>
          Categories group your products — for example Alkyd Resins or Epoxy Resins.
        </p>
        <button className="adm-btn adm-btn-orange" onClick={() => setDraft({ ...blank })}>
          <Icon d={I.plus} />Add category
        </button>
      </div>

      {draft && (
        <Section title={draft.id ? `Edit “${draft.name || draft.id}”` : 'New category'}>
          <div className="adm-stack">
            <div className="adm-grid2">
              <Field label="Category name">
                <input className="adm-input" value={draft.name} placeholder="Epoxy Resins"
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
              </Field>
              <Field label="Short name" hint="Used in small labels.">
                <input className="adm-input" value={draft.short || ''} placeholder="Epoxy"
                  onChange={(e) => setDraft({ ...draft, short: e.target.value })} />
              </Field>
            </div>
            <div className="adm-grid2">
              <Field label="Accent colour">
                <span className="adm-color-row">
                  <input type="color" value={/^#[0-9a-f]{6}$/i.test(draft.color || '') ? draft.color : '#cf7326'}
                    onChange={(e) => setDraft({ ...draft, color: e.target.value })} aria-label="Pick colour" />
                  <input className="adm-input" value={draft.color || ''}
                    onChange={(e) => setDraft({ ...draft, color: e.target.value })} />
                </span>
              </Field>
              <Field label="Category photo">
                <span className="adm-file-row">
                  {draft.img && /* eslint-disable-next-line @next/next/no-img-element */
                    <img className="adm-thumb" src={draft.img} alt="" />}
                  <input className="adm-input" placeholder="Photo web address, or upload →" value={draft.img || ''}
                    onChange={(e) => setDraft({ ...draft, img: e.target.value })} />
                  <label className="adm-upload">
                    <Icon d={I.upload} />{uploading ? 'Uploading…' : 'Upload'}
                    <input type="file" accept="image/*" onChange={async (e) => {
                      const f = e.target.files?.[0]; e.target.value = '';
                      if (!f) return; setUploading(true);
                      try { setDraft((d: Any) => ({ ...d, img: '' })); const url = await apiUpload(f, 'category'); setDraft((d: Any) => ({ ...d, img: url })); }
                      catch (ex: Any) { showToast(ex.message, true); }
                      finally { setUploading(false); }
                    }} />
                  </label>
                </span>
              </Field>
            </div>
            <Field label="Short description">
              <textarea className="adm-textarea" rows={2} value={draft.desc || ''}
                placeholder="One sentence about this resin family."
                onChange={(e) => setDraft({ ...draft, desc: e.target.value })} />
            </Field>
            <Field label="Long description" hint="Shown at the top of the category page.">
              <textarea className="adm-textarea" rows={4} value={draft.long || ''}
                onChange={(e) => setDraft({ ...draft, long: e.target.value })} />
            </Field>
            <div className="adm-row" style={{ justifyContent: 'flex-end' }}>
              <button className="adm-btn adm-btn-ghost" onClick={() => setDraft(null)}>Cancel</button>
              <button className="adm-btn adm-btn-orange" disabled={busy} onClick={save}>
                {busy ? 'Saving…' : 'Save category'}
              </button>
            </div>
          </div>
        </Section>
      )}

      <div className="adm-card" style={{ paddingTop: 6, paddingBottom: 6 }}>
        {cats.length === 0
          ? <div className="adm-empty"><b>No categories yet</b>Add your first resin family above.</div>
          : (
            <div className="adm-list">
              {cats.map((c: Any) => {
                const n = grades.filter((g: Any) => g.cat === c.id && g.status !== 'archived').length;
                return (
                  <div className="adm-list-row" key={c.id}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img className="adm-thumb" src={c.img || '/assets/cat-epoxy.jpg'} alt="" loading="lazy" />
                    <div className="adm-list-main">
                      <b>{c.name}</b>
                      <span className="adm-pill" style={{ background: c.color || '#cf7326', color: '#fff', marginLeft: 8 }}>{c.short || c.id}</span>
                      <p>{n} product{n === 1 ? '' : 's'} · {c.desc}</p>
                    </div>
                    <div className="adm-list-actions">
                      <button className="adm-btn adm-btn-outline adm-btn-sm"
                        onClick={() => setDraft({ ...blank, ...c })}><Icon d={I.edit} />Edit</button>
                      <button className="adm-icon-btn danger" aria-label={`Delete ${c.name}`} disabled={busy}
                        onClick={() => setConfirm({
                          title: `Delete “${c.name}”?`,
                          body: n > 0
                            ? `${n} product${n === 1 ? ' is' : 's are'} in this category. Move them to another category first, or they may disappear from the website.`
                            : 'This category has no products. Deleting it cannot be undone.',
                          actionLabel: 'Delete category', danger: true,
                          onYes: () => mutate({ action: 'deleteCategory', id: c.id }, `Category “${c.name}” deleted.`),
                        })}><Icon d={I.trash} /></button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
      </div>
    </div>
  );
}

/* ================= homepage ================= */
function Homepage({ grades, cats, settings, busy, mutate, showToast }: Any) {
  const published = grades.filter((g: Any) => g.status === 'published');
  const [count, setCount] = useState<number>([4, 8, 12].includes(Number(settings.featuredCount)) ? Number(settings.featuredCount) : 4);
  const [order, setOrder] = useState<string[]>(() =>
    grades.filter((g: Any) => g.featured && g.status !== 'archived')
      .sort((a: Any, b: Any) => (a.featuredSort || 0) - (b.featuredSort || 0) || (a.sort || 0) - (b.sort || 0))
      .map((g: Any) => g.id));
  const [dragId, setDragId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const byId = (id: string) => grades.find((g: Any) => g.id === id);
  const shown = order.slice(0, count).map(byId).filter(Boolean);
  const available = published.filter((g: Any) => !order.includes(g.id));

  const move = (id: string, dir: number) => {
    const i = order.indexOf(id); const j = i + dir;
    if (j < 0 || j >= order.length) return;
    const next = [...order];[next[i], next[j]] = [next[j], next[i]];
    setOrder(next); setDirty(true);
  };
  const drop = (targetId: string) => {
    if (!dragId || dragId === targetId) return;
    const next = order.filter((x) => x !== dragId);
    next.splice(next.indexOf(targetId), 0, dragId);
    setOrder(next); setDirty(true); setDragId(null); setOverId(null);
  };
  const save = async () => {
    // save featured flags/order for anything that changed, then the count
    const changed = grades.filter((g: Any) => {
      const i = order.indexOf(g.id);
      return (i >= 0) !== !!g.featured || (i >= 0 && (g.featuredSort || 0) !== i + 1);
    });
    for (const g of changed) {
      const i = order.indexOf(g.id);
      const ok = await mutate(
        { action: 'saveProduct', product: { ...g, featured: i >= 0, featuredSort: i >= 0 ? i + 1 : g.featuredSort } },
        'Homepage updated.', true);
      if (!ok) return;
    }
    if (Number(settings.featuredCount || 4) !== count) {
      const ok = await mutate({ action: 'saveSettings', settings: { ...settings, featuredCount: count } }, 'Homepage updated.');
      if (!ok) return;
    }
    showToast(!changed.length && Number(settings.featuredCount || 4) === count
      ? 'Homepage is already up to date.' : 'Homepage updated.');
    setDirty(false);
  };

  return (
    <div className="adm-stack">
      <Section title="Featured grades on the homepage"
        sub="Drag rows to reorder (or use the arrows). Only the first few are shown — choose how many below.">
        <div className="adm-row" style={{ marginBottom: 16 }}>
          <span className="adm-label">Show on homepage:</span>
          <div className="adm-seg adm-seg-count" role="group" aria-label="How many featured grades">
            {[4, 8, 12].map((n) => (
              <button key={n} type="button" className={count === n ? 'active' : ''} aria-pressed={count === n}
                onClick={() => { setCount(n); setDirty(true); }}>{n} grades</button>
            ))}
          </div>
          <span className="adm-spacer" />
          {dirty && <span className="adm-small adm-muted">Unsaved changes</span>}
          <button className="adm-btn adm-btn-orange" disabled={busy} onClick={save}>
            {busy ? 'Saving…' : 'Save homepage'}
          </button>
        </div>

        {order.length === 0 && (
          <div className="adm-empty"><b>No featured grades yet</b>Add published products from the list below.</div>
        )}
        {order.map((id, i) => {
          const g = byId(id); if (!g) return null;
          return (
            <div key={id} draggable
              className={`adm-home-row${dragId === id ? ' dragging' : ''}${overId === id && dragId !== id ? ' over' : ''}`}
              onDragStart={() => setDragId(id)} onDragEnd={() => { setDragId(null); setOverId(null); }}
              onDragOver={(e) => { e.preventDefault(); setOverId(id); }}
              onDrop={(e) => { e.preventDefault(); drop(id); }}>
              <span className="adm-muted" aria-hidden="true"><Icon d={I.grip} /></span>
              <span className="pos">{i + 1}</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="adm-thumb" src={productImg(g, cats)} alt="" loading="lazy" />
              <div className="adm-list-main">
                <span className="code">{g.code}</span><b>{g.name}</b>
                <p>{cats.find((c: Any) => c.id === g.cat)?.name || ''}{g.status !== 'published' ? ` · ${g.status} — publish it to show on the site` : ''}</p>
              </div>
              {i >= count && <span className="beyond">Not shown (past {count})</span>}
              <div className="adm-list-actions">
                <button className="adm-icon-btn" aria-label={`Move ${g.code} up`} disabled={i === 0} onClick={() => move(id, -1)}><Icon d={I.up} /></button>
                <button className="adm-icon-btn" aria-label={`Move ${g.code} down`} disabled={i === order.length - 1} onClick={() => move(id, 1)}><Icon d={I.down} /></button>
                <button className="adm-icon-btn danger" aria-label={`Remove ${g.code} from homepage`}
                  onClick={() => { setOrder(order.filter((x) => x !== id)); setDirty(true); }}><Icon d={I.x} /></button>
              </div>
            </div>
          );
        })}

        {available.length > 0 && (
          <>
            <h3 style={{ margin: '18px 0 10px' }}>Add a published grade</h3>
            <div className="adm-chips">
              {available.map((g: Any) => (
                <button key={g.id} type="button" className="adm-chip"
                  onClick={() => { setOrder([...order, g.id]); setDirty(true); }}>
                  + {g.code} · {g.name}
                </button>
              ))}
            </div>
          </>
        )}
        {published.length === 0 && (
          <p className="adm-warn" style={{ marginTop: 14 }}>
            No products are published yet, so the homepage showcase is empty. Publish a product first.
          </p>
        )}
      </Section>

      <Section title="Homepage preview" sub={`Exactly what visitors will see — the first ${count} featured grade${count === 1 ? '' : 's'}`}>
        {shown.length === 0
          ? <div className="adm-empty"><b>Nothing to preview yet</b>Add featured grades above.</div>
          : (
            <div className="adm-home-preview">
              {shown.map((g: Any) => <ProductCardPreview key={g.id} p={g} cats={cats} />)}
            </div>
          )}
      </Section>
    </div>
  );
}

/* ================= users ================= */
function Users({ users, currentUser, busy, mutate, setConfirm }: Any) {
  const [draft, setDraft] = useState<Any>(null);
  const blank = { id: '', name: '', email: '', role: 'editor', active: true, password: '', mustChangePassword: true };
  const save = async () => {
    const user: Any = { ...draft, name: draft.name.trim(), email: draft.email.trim() };
    if (!user.password) delete user.password;
    if (await mutate({ action: 'saveUser', user },
      draft.id ? `User “${user.name}” saved.` : `User “${user.name}” added. Share their temporary password with them directly.`)) {
      setDraft(null);
    }
  };
  return (
    <div className="adm-stack">
      <div className="adm-row">
        <p className="adm-muted" style={{ margin: 0, flex: '1 1 260px' }}>
          Admins can do everything. Editors can manage products and the homepage.
          Turn a user off instead of deleting, so the activity log keeps their name.
        </p>
        <button className="adm-btn adm-btn-orange" onClick={() => setDraft({ ...blank })}>
          <Icon d={I.plus} />Add user
        </button>
      </div>

      {draft && (
        <Section title={draft.id ? `Edit user` : 'New user'}>
          <div className="adm-stack">
            <div className="adm-grid2">
              <Field label="Full name">
                <input className="adm-input" value={draft.name} placeholder="e.g. Priya Sharma"
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
              </Field>
              <Field label="Email (used to sign in)">
                <input className="adm-input" type="email" value={draft.email} placeholder="name@alkorachemicals.com"
                  onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
              </Field>
            </div>
            <div className="adm-grid2">
              <Field label="Role">
                <select className="adm-select" value={draft.role || 'editor'}
                  onChange={(e) => setDraft({ ...draft, role: e.target.value })}>
                  <option value="admin">Admin — full access</option>
                  <option value="editor">Editor — products & homepage</option>
                  {draft.role && !['admin', 'editor'].includes(draft.role) &&
                    <option value={draft.role}>{draft.role}</option>}
                </select>
              </Field>
              <Field label={draft.id ? 'Reset password (optional)' : 'Temporary password'}
                hint={draft.id ? 'Leave blank to keep their current password.' : 'They will be asked to change it at first sign-in.'}>
                <input className="adm-input" type="text" autoComplete="off" value={draft.password || ''}
                  placeholder={draft.id ? 'Leave blank to keep current' : 'At least 8 characters'}
                  onChange={(e) => setDraft({ ...draft, password: e.target.value })} />
              </Field>
            </div>
            <div className="adm-row" style={{ gap: 26 }}>
              <Toggle label="Account is active" checked={(draft.active ?? draft.isActive) !== false}
                onChange={(v: boolean) => setDraft({ ...draft, active: v })} />
              <Toggle label="Must change password at next sign-in" checked={!!draft.mustChangePassword}
                onChange={(v: boolean) => setDraft({ ...draft, mustChangePassword: v })} />
            </div>
            <div className="adm-row" style={{ justifyContent: 'flex-end' }}>
              <button className="adm-btn adm-btn-ghost" onClick={() => setDraft(null)}>Cancel</button>
              <button className="adm-btn adm-btn-orange" disabled={busy || !draft.name.trim() || !draft.email.trim()}
                onClick={save}>{busy ? 'Saving…' : draft.id ? 'Save user' : 'Add user'}</button>
            </div>
          </div>
        </Section>
      )}

      <div className="adm-card" style={{ paddingTop: 6, paddingBottom: 6 }}>
        {users.length === 0
          ? <div className="adm-empty"><b>No users listed</b>Add a user above.</div>
          : (
            <div className="adm-list">
              {users.map((u: Any) => (
                <div className="adm-list-row" key={u.id || u.email}>
                  <div className="adm-list-main">
                    <b>{u.name || u.email}</b>
                    {currentUser && (u.id === currentUser.id || u.email === currentUser.email) &&
                      <span className="adm-pill adm-pill-featured" style={{ marginLeft: 8 }}>You</span>}
                    <p>{u.email}
                      {u.lastLoginAt || u.lastLogin ? ` · Last sign-in ${fmtDate(u.lastLoginAt || u.lastLogin)}` : ''}
                      {u.mustChangePassword ? ' · Must change password' : ''}</p>
                  </div>
                  <span className="adm-pill adm-pill-role">{u.role || 'editor'}</span>
                  <span className={`adm-pill ${(u.active ?? u.isActive) === false ? 'adm-pill-archived' : 'adm-pill-published'}`}>
                    {(u.active ?? u.isActive) === false ? 'Turned off' : 'Active'}
                  </span>
                  <div className="adm-list-actions">
                    <button className="adm-btn adm-btn-outline adm-btn-sm"
                      onClick={() => setDraft({ ...blank, ...u, password: '' })}><Icon d={I.edit} />Edit</button>
                    {(u.active ?? u.isActive) !== false && !(currentUser && u.id === currentUser.id) && (
                      <button className="adm-btn adm-btn-ghost adm-btn-sm" disabled={busy}
                        onClick={() => setConfirm({
                          title: `Turn off ${u.name || u.email}?`,
                          body: 'They will no longer be able to sign in. You can turn the account back on anytime.',
                          actionLabel: 'Turn off account',
                          onYes: () => mutate({ action: 'saveUser', user: { ...u, active: false } }, 'Account turned off.'),
                        })}>Turn off</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
      </div>
    </div>
  );
}

/* ================= settings ================= */
const KNOWN_SETTINGS: [string, string, string][] = [
  ['siteName', 'Business name', 'Alkora Chemicals'],
  ['tagline', 'Tagline', 'Short line shown with the business name'],
  ['phone', 'Main phone', '+91 …'],
  ['phone2', 'Second phone', '+91 …'],
  ['whatsapp', 'WhatsApp number', 'With country code, digits only'],
  ['email', 'Email', 'info@alkorachemicals.com'],
  ['address', 'Address', 'Full address shown in the footer and contact page'],
  ['hours', 'Working hours', 'Mon–Sat, 9:00 AM – 7:00 PM'],
];
function Settings({ settings, user, busy, mutate, onChangePassword }: Any) {
  const [form, setForm] = useState<Any>(() => ({ ...settings }));
  const knownKeys = new Set([...KNOWN_SETTINGS.map(([k]) => k), 'featuredCount']);
  const extraKeys = Object.keys(settings).filter(
    (k) => !knownKeys.has(k) && ['string', 'number', 'boolean'].includes(typeof settings[k]));
  const set = (k: string, v: Any) => setForm((f: Any) => ({ ...f, [k]: v }));
  return (
    <div className="adm-stack">
      <Section title="Business details" sub="Contact details shown across the website">
        <div className="adm-stack">
          <div className="adm-grid2">
            {KNOWN_SETTINGS.filter(([k]) => k !== 'address').map(([k, label, hint]) => (
              <Field key={k} label={label} hint={hint}>
                <input className="adm-input" value={form[k] ?? ''} onChange={(e) => set(k, e.target.value)} />
              </Field>
            ))}
          </div>
          <Field label="Address">
            <textarea className="adm-textarea" rows={2} value={form.address ?? ''}
              onChange={(e) => set('address', e.target.value)} />
          </Field>
          {extraKeys.length > 0 && (
            <>
              <h3>More settings</h3>
              <div className="adm-grid2">
                {extraKeys.map((k) => (
                  typeof settings[k] === 'boolean' ? (
                    <Toggle key={k} label={k.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase())}
                      checked={!!form[k]} onChange={(v: boolean) => set(k, v)} />
                  ) : (
                    <Field key={k} label={k.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase())}>
                      <input className="adm-input" type={typeof settings[k] === 'number' ? 'number' : 'text'}
                        value={form[k] ?? ''}
                        onChange={(e) => set(k, typeof settings[k] === 'number' ? Number(e.target.value) : e.target.value)} />
                    </Field>
                  )
                ))}
              </div>
            </>
          )}
          <div className="adm-row" style={{ justifyContent: 'flex-end' }}>
            <button className="adm-btn adm-btn-orange" disabled={busy}
              onClick={() => mutate({ action: 'saveSettings', settings: form }, 'Settings saved.')}>
              {busy ? 'Saving…' : 'Save settings'}
            </button>
          </div>
        </div>
      </Section>

      <Section title="Backup & data" sub="Catalogue export and database backup (admin only)">
        <div className="adm-row" style={{ gap: 10, flexWrap: 'wrap' }}>
          <button className="adm-btn adm-btn-outline" disabled={busy} onClick={async () => {
            try { const j = await apiPost({ action: 'exportCatalog' });
              const url = URL.createObjectURL(new Blob([j.csv], { type: 'text/csv' }));
              const a = document.createElement('a'); a.href = url; a.download = j.filename || 'alkora-catalogue.csv'; a.click();
              URL.revokeObjectURL(url);
            } catch (e: Any) { alert(e.message); }
          }}>Export catalogue (CSV)</button>
          <button className="adm-btn adm-btn-outline" disabled={busy} onClick={async () => {
            try { const j = await apiPost({ action: 'createBackup' }); alert(`Database backup saved: ${j.backup.file} (${Math.round(j.backup.bytes / 1024)} KB)`); }
            catch (e: Any) { alert(e.message); }
          }}>Back up database now</button>
          <button className="adm-btn adm-btn-outline" disabled={busy} onClick={async () => {
            try { const j = await apiPost({ action: 'dbHealth' }); const h = j.health;
              alert(`Database OK · ping ${h.pingMs}ms · products ${h.counts.products} · featured ${h.featuredPublished} · orphan products ${h.orphanProducts} · duplicate codes ${h.duplicateCodes} · rollback test ${h.rollbackTest} · restore test ${h.restoreTest}`);
            } catch (e: Any) { alert(e.message); }
          }}>Check database health</button>
        </div>
        <p className="adm-muted adm-small" style={{ marginTop: 10 }}>A database backup is also created automatically once a day and kept for the last 14 backups. Activity entries older than 60 days are deleted automatically.</p>
      </Section>

      <Section title="Your account" sub="Signed-in user">
        <div className="adm-row" style={{ gap: 18 }}>
          <div style={{ flex: '1 1 220px' }}>
            <b>{user?.name || 'Admin'}</b>
            <div className="adm-muted adm-small">{user?.email || ''}{user?.role ? ` · ${user.role}` : ''}</div>
          </div>
          <button className="adm-btn adm-btn-outline" onClick={onChangePassword}>Change my password</button>
        </div>
      </Section>
    </div>
  );
}
