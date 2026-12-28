"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import Icon from "./Icon";
import { useCart } from "./Providers";
import { money, photo, shortName } from "@/lib/format";
import { CHECKOUT_ENABLED, FREE_SHIPPING_FROM } from "@/lib/site";

export function Lines({ compact = false }: { compact?: boolean }) {
  const { lines, setQty, remove, busy } = useCart();
  return (
    <ul className="divide-y divide-line" aria-busy={busy}>
      {lines.map((l) => (
        <li key={l.id} className="flex gap-4 py-5">
          <Link href={l.slug ? `/product/${l.slug}` : "/shop"} className="plate aspect-[4/5] w-20 shrink-0">{l.image && <img src={photo(l.image, 200)} alt="" width={80} height={100} />}</Link>
          <div className="min-w-0 flex-1">
            <Link href={l.slug ? `/product/${l.slug}` : "/shop"} className={`block leading-snug ${compact ? "line-clamp-2" : ""}`}><span className="ulink">{shortName(l.name)}</span></Link>
            {l.options && <p className="mt-0.5 text-sm text-soft">{l.options}</p>}
            <div className="mt-3 flex items-center gap-2">
              <div className="flex items-center border border-line">
                <button className="grid size-11 place-items-center" onClick={() => setQty(l.id, l.qty - 1)} aria-label={`Decrease quantity of ${shortName(l.name)}`}><Icon name="minus" size={15} /></button>
                <span className="w-7 text-center text-sm" aria-live="polite">{l.qty}</span>
                <button className="grid size-11 place-items-center" onClick={() => setQty(l.id, l.qty + 1)} aria-label={`Increase quantity of ${shortName(l.name)}`}><Icon name="plus" size={15} /></button>
              </div>
              <button className="grid size-11 place-items-center text-soft transition hover:text-ink" onClick={() => remove(l.id)} aria-label={`Remove ${shortName(l.name)}`}><Icon name="trash" size={17} /></button>
            </div>
          </div>
          <p>{money(l.unit * l.qty)}</p>
        </li>
      ))}
    </ul>
  );
}

/** "$X away from free shipping": shown only when the store's real threshold is configured. */
export function ShipMeter() {
  const { subtotal } = useCart();
  if (FREE_SHIPPING_FROM <= 0) return null;
  const left = Math.max(0, FREE_SHIPPING_FROM - subtotal);
  return (
    <div className="mb-5">
      <p className="text-sm" role="status">{left > 0 ? <>You are <strong className="font-semibold">{money(left)}</strong> away from free shipping.</> : "You have free shipping."}</p>
      <div className="meter mt-2" aria-hidden="true"><span style={{ transform: `scaleX(${Math.min(1, subtotal / FREE_SHIPPING_FROM)})` }} /></div>
    </div>
  );
}

/** Starts the Wix-hosted checkout. Payment details are typed on the Wix page, never on this site. */
export function CheckoutButton({ onGo }: { onGo?: () => void }) {
  const { checkout, busy, error, lines } = useCart();
  if (!CHECKOUT_ENABLED) return (
    <>
      <button className="btn btn-spark mt-4 w-full" disabled aria-describedby="checkout-off"><Icon name="shield" size={17} />Checkout unavailable</button>
      <p id="checkout-off" className="mt-3 text-center text-sm text-soft">Lumora is a portfolio concept. Checkout is turned off, so nothing can be bought.</p>
    </>
  );
  return (
    <>
      <button className="btn btn-spark mt-4 w-full" disabled={busy || lines.length === 0} onClick={() => { onGo?.(); void checkout(); }}>
        <Icon name="shield" size={17} />{busy ? "One moment…" : "Checkout"}
      </button>
      {error && <p role="alert" className="mt-3 text-sm font-semibold text-[color:var(--danger)]">{error}</p>}
      <p className="mt-3 text-center text-sm text-soft">You will pay on a secure checkout page.</p>
    </>
  );
}

export default function CartDrawer() {
  const { open, setOpen, lines, subtotal, count, error } = useCart();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key !== "Tab" || !ref.current) return;
      const f = [...ref.current.querySelectorAll<HTMLElement>("a[href], button:not(:disabled)")];
      const first = f[0], last = f[f.length - 1], now = document.activeElement;
      if (!ref.current.contains(now)) { e.preventDefault(); first?.focus(); }
      else if (e.shiftKey && (now === first || now === ref.current)) { e.preventDefault(); last?.focus(); }
      else if (!e.shiftKey && now === last) { e.preventDefault(); first?.focus(); }
    };
    document.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    ref.current?.focus();
    return () => { document.removeEventListener("keydown", k); document.body.style.overflow = ""; if (opener && document.contains(opener)) opener.focus(); };
  }, [open, setOpen]);

  // a closed drawer must not be reachable with the keyboard or a screen reader
  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`} aria-hidden={!open} inert={!open}>
      <div className={`absolute inset-0 bg-black/40 transition-opacity duration-500 ${open ? "opacity-100" : "opacity-0"}`} onClick={() => setOpen(false)} />
      <aside ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Shopping bag"
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-bg outline-none transition-transform duration-500 ease-[cubic-bezier(.2,.7,.2,1)] ${open ? "translate-x-0" : "translate-x-full"}`}>
        <div className="flex items-center justify-between border-b border-line p-5">
          <h2 className="font-display text-2xl">Your bag {count > 0 && <span className="text-soft">({count})</span>}</h2>
          <button onClick={() => setOpen(false)} className="grid size-11 place-items-center transition hover:opacity-60" aria-label="Close bag"><Icon name="x" /></button>
        </div>
        <div data-lenis-prevent className="flex-1 overflow-y-auto px-5">
          {lines.length === 0 ? (
            <div className="grid h-full place-items-center text-center">
              <div><Icon name="bag" size={40} className="mx-auto text-soft" /><p className="mt-4 font-display text-2xl">Your bag is empty</p><p className="mt-1 text-soft">Find something you will wear on repeat.</p>
                {error && <p role="alert" className="mt-3 font-semibold text-[color:var(--danger)]">{error}</p>}
                <Link href="/shop" onClick={() => setOpen(false)} className="btn btn-spark mt-6">Shop all</Link></div>
            </div>
          ) : <Lines compact />}
        </div>
        {lines.length > 0 && (
          <div className="border-t border-line p-5">
            <ShipMeter />
            <div className="flex items-center justify-between"><span>Subtotal</span><span className="font-display text-2xl">{money(subtotal)}</span></div>
            <p className="mt-1 text-sm text-soft">Shipping and taxes are calculated at checkout.</p>
            <Link href="/cart" onClick={() => setOpen(false)} className="btn btn-ghost mt-4 w-full">Review bag</Link>
            <CheckoutButton />
          </div>
        )}
      </aside>
    </div>
  );
}
