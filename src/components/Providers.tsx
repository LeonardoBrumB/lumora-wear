"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

/* ---------- Cart ----------
   The cart lives in Wix (through /api/cart). The browser only asks "add this product and option" or
   "change this line to N"; prices and totals come back from Wix and are shown, never sent. */
export type Line = { id: string; productId: string; slug: string; name: string; image: string; unit: number; qty: number; options: string };
type CartData = { lines: Line[]; count: number; subtotal: number };
type CartCtx = CartData & {
  open: boolean; busy: boolean; error: string;
  add: (a: { productId: string; options?: Record<string, string>; qty?: number }) => Promise<boolean>;
  setQty: (id: string, qty: number) => void; remove: (id: string) => void; clear: () => void;
  checkout: () => Promise<void>;
  setOpen: (v: boolean) => void;
};
const Cart = createContext<CartCtx | null>(null);
export const useCart = () => useContext(Cart)!;

/* ---------- Account ----------
   Sign-in and sign-up happen on the secure Wix member page; this site never sees a password.
   /api/me says who is signed in (from an HttpOnly cookie the page cannot read). */
export type User = { name: string; email: string };
type AuthCtx = { user: User | null; ready: boolean; logout: () => Promise<void> };
const Auth = createContext<AuthCtx | null>(null);
export const useAuth = () => useContext(Auth)!;

/* ---------- Theme ---------- */
type ThemeCtx = { theme: "dark" | "light"; toggle: (from?: { x: number; y: number }) => void };
const Theme = createContext<ThemeCtx | null>(null);
export const useTheme = () => useContext(Theme)!;

const read = <T,>(k: string, fallback: T): T => { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; } };
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

const EMPTY: CartData = { lines: [], count: 0, subtotal: 0 };
/** What the server returns is checked before use, so an unexpected answer can never break the page. */
function cleanCart(raw: unknown): CartData {
  if (!raw || typeof raw !== "object") return EMPTY;
  const r = raw as Record<string, unknown>;
  if (!Array.isArray(r.lines)) return EMPTY;
  const lines: Line[] = [];
  for (const x of r.lines.slice(0, 50)) {
    if (!x || typeof x !== "object") continue;
    const o = x as Record<string, unknown>;
    if (typeof o.id !== "string" || typeof o.productId !== "string" || typeof o.name !== "string") continue;
    lines.push({
      id: o.id, productId: o.productId, name: o.name.slice(0, 300),
      slug: typeof o.slug === "string" && /^[a-z0-9-]{0,200}$/.test(o.slug) ? o.slug : "",
      image: typeof o.image === "string" && o.image.startsWith("https://static.wixstatic.com/") ? o.image : "",
      unit: typeof o.unit === "number" && Number.isFinite(o.unit) ? o.unit : 0,
      qty: typeof o.qty === "number" && Number.isInteger(o.qty) && o.qty > 0 ? o.qty : 1,
      options: typeof o.options === "string" ? o.options.slice(0, 200) : "",
    });
  }
  const count = lines.reduce((n, l) => n + l.qty, 0);
  const sub = typeof r.subtotal === "number" && Number.isFinite(r.subtotal) ? r.subtotal : lines.reduce((n, l) => n + l.unit * l.qty, 0);
  return { lines, count, subtotal: sub };
}

async function api(method: string, body?: unknown): Promise<{ ok: boolean; data: unknown }> {
  try {
    const res = await fetch("/api/cart", { method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined, cache: "no-store" });
    return { ok: res.ok, data: await res.json().catch(() => null) };
  } catch { return { ok: false, data: null }; }
}
const errText = (d: unknown, fallback: string) => (d && typeof d === "object" && typeof (d as { error?: unknown }).error === "string" ? (d as { error: string }).error : fallback);

export default function Providers({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartData>(EMPTY);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [theme, setTheme] = useState<"dark" | "light">("light");
  const [ready, setReady] = useState(false);
  const pending = useRef(0);

  useEffect(() => {
    const t: "dark" | "light" = read<unknown>("lm_theme", "light") === "dark" ? "dark" : "light";
    setTheme(t); document.documentElement.dataset.theme = t;
    (async () => {
      const [c, me] = await Promise.all([api("GET"), fetch("/api/me", { cache: "no-store" }).then((r) => r.json()).catch(() => null)]);
      if (c.ok) setCart(cleanCart(c.data));
      const u = me && typeof me === "object" ? (me as { user?: { name?: unknown; email?: unknown } | null }).user : null;
      setUser(u && typeof u.name === "string" ? { name: u.name.slice(0, 80), email: typeof u.email === "string" ? u.email.slice(0, 254) : "" } : null);
      setReady(true);
    })();
  }, []);

  /** Runs one cart request, keeps the busy flag right even with several at once, and shows a clear message on failure. */
  const run = useCallback(async (method: string, body: unknown, failText: string) => {
    pending.current++; setBusy(true); setError("");
    const r = await api(method, body);
    pending.current--; if (pending.current === 0) setBusy(false);
    if (r.ok) { setCart(cleanCart(r.data)); return true; }
    setError(errText(r.data, failText));
    return false;
  }, []);

  const add: CartCtx["add"] = useCallback(async ({ productId, options, qty = 1 }) => {
    const ok = await run("POST", { productId, options, qty }, "Could not add this item. Please try again.");
    if (ok) setOpen(true);
    return ok;
  }, [run]);
  const setQty = useCallback((id: string, qty: number) => { void run("PATCH", { lineId: id, quantity: Math.max(0, Math.min(20, qty)) }, "Could not update your bag."); }, [run]);
  const remove = useCallback((id: string) => { void run("DELETE", { lineId: id }, "Could not remove this item."); }, [run]);
  const clear = useCallback(() => { void run("DELETE", { all: true }, "Could not empty your bag."); }, [run]);
  const checkout = useCallback(async () => {
    setBusy(true); setError("");
    try {
      const res = await fetch("/api/checkout", { method: "POST", cache: "no-store" });
      const d = (await res.json().catch(() => null)) as { url?: unknown; error?: unknown } | null;
      if (res.ok && typeof d?.url === "string" && d.url.startsWith("https://")) { window.location.assign(d.url); return; }
      setError(errText(d, "Could not start checkout. Please try again."));
    } catch { setError("Could not start checkout. Please check your connection and try again."); }
    setBusy(false);
  }, []);

  const cartCtx = useMemo<CartCtx>(() => ({ ...cart, open, busy, error, add, setQty, remove, clear, checkout, setOpen }),
    [cart, open, busy, error, add, setQty, remove, clear, checkout]);

  const auth = useMemo<AuthCtx>(() => ({
    user, ready,
    logout: async () => {
      let url = "/";
      try {
        const res = await fetch("/api/auth/logout", { method: "POST", cache: "no-store" });
        const d = (await res.json().catch(() => null)) as { url?: unknown } | null;
        if (typeof d?.url === "string" && (d.url.startsWith("https://") || d.url === "/")) url = d.url;
      } catch {}
      setUser(null);
      window.location.assign(url);
    },
  }), [user, ready]);

  const themeCtx = useMemo<ThemeCtx>(() => ({
    theme,
    toggle: (from) => {
      const n = theme === "dark" ? "light" : "dark";
      const apply = () => { setTheme(n); write("lm_theme", n); document.documentElement.dataset.theme = n; };
      const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
      if (!doc.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { apply(); return; }
      doc.startViewTransition(apply).ready.then(() => {
        const x = from?.x ?? window.innerWidth / 2, y = from?.y ?? 0;
        const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
        document.documentElement.animate(
          { clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + r + "px at " + x + "px " + y + "px)"] },
          { duration: 750, easing: "cubic-bezier(.4,0,.2,1)", pseudoElement: "::view-transition-new(root)" },
        );
      });
    },
  }), [theme]);

  // scroll reveal
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    const scan = () => document.querySelectorAll(".rv:not(.in)").forEach((el) => io.observe(el));
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, []);

  return (
    <Theme.Provider value={themeCtx}><Auth.Provider value={auth}><Cart.Provider value={cartCtx}>{children}</Cart.Provider></Auth.Provider></Theme.Provider>
  );
}
