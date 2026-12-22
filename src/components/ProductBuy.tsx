"use client";
import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import Icon from "./Icon";
import { useCart } from "./Providers";
import { mediaKey, money, photo, shortName } from "@/lib/format";
import type { Product, Variant } from "@/lib/catalog";

/* The selected option (colour, size...) is shared by the gallery, the price and the buy button. */
type Sel = { p: Product; chosen: Record<string, string>; setChoice: (name: string, value: string) => void; variant: Variant | undefined };
const SelCtx = createContext<Sel | null>(null);
const useSel = () => useContext(SelCtx)!;

export function ProductProvider({ p, children }: { p: Product; children: React.ReactNode }) {
  const [chosen, setChosen] = useState<Record<string, string>>(() => {
    const first = p.variants.find((v) => v.inStock) ?? p.variants[0];
    const c: Record<string, string> = {};
    for (const o of p.options) c[o.name] = first?.choices[o.name] ?? o.choices[0]?.value ?? "";
    return c;
  });
  const variant = useMemo(
    () => (p.variants.length === 1 ? p.variants[0] : p.variants.find((v) => p.options.every((o) => v.choices[o.name] === chosen[o.name]))),
    [p, chosen],
  );
  const value = useMemo<Sel>(() => ({ p, chosen, setChoice: (n, v) => setChosen((c) => ({ ...c, [n]: v })), variant }), [p, chosen, variant]);
  return <SelCtx.Provider value={value}>{children}</SelCtx.Provider>;
}

export function Gallery() {
  const { p, variant } = useSel();
  const images = p.images;
  const [i, setI] = useState(0);
  // choosing a colour shows its own photo
  const key = variant?.image ? mediaKey(variant.image) : "";
  useEffect(() => {
    if (!key) return;
    const n = images.findIndex((src) => mediaKey(src) === key);
    if (n >= 0) setI(n);
  }, [key, images]);
  return (
    <div className="grid gap-3 md:grid-cols-[5rem_1fr]">
      {images.length > 1 && (
        <ul data-lenis-prevent className="order-2 flex gap-2 overflow-x-auto md:order-1 md:max-h-[44rem] md:flex-col md:overflow-y-auto md:overflow-x-visible">
          {images.slice(0, 14).map((src, n) => (
            <li key={src} className="w-16 shrink-0 md:w-full">
              <button onClick={() => setI(n)} aria-label={`Show photo ${n + 1}`} aria-current={n === i} className={`plate block aspect-[4/5] w-full outline-offset-2 transition ${n === i ? "outline outline-1 outline-[color:var(--ink)]" : "opacity-60 hover:opacity-100"}`}>
                <img src={photo(src, 160)} alt="" width={80} height={100} loading="lazy" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="plate order-1 aspect-[4/5] md:order-2">
        <img key={i} src={photo(images[i] ?? images[0], 1000)} alt={p.name} width={1000} height={1250} className="fade-in-img" />
      </div>
    </div>
  );
}

export function Price() {
  const { p, variant } = useSel();
  const range = !variant && p.price !== p.priceMax;
  return (
    <>
      <p className="mt-4 text-2xl" aria-live="polite">{range && <span className="mr-2 text-base text-soft">From</span>}{money(variant?.price ?? p.price)}</p>
      <p className="mt-1 text-sm text-soft">USD. Shipping and taxes are calculated at checkout.</p>
    </>
  );
}

export function Buy() {
  const { p, chosen, setChoice, variant } = useSel();
  const { add, busy, error } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [stuck, setStuck] = useState(false);
  const main = useRef<HTMLButtonElement>(null);
  const soldOut = !p.inStock || (variant ? !variant.inStock : false);

  // on a phone, a slim bar keeps "Add to bag" in reach once the main button has scrolled away
  useEffect(() => {
    const el = main.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // a choice is "sold out" when no variant with it (and the other chosen options) is in stock
  const available = (name: string, value: string) =>
    p.variants.some((v) => v.inStock && v.choices[name] === value && p.options.every((o) => o.name === name || v.choices[o.name] === chosen[o.name]));

  async function onAdd() {
    if (!variant) return;
    const ok = await add({ productId: p.id, options: chosen, qty });
    setAdded(ok);
    if (ok) setTimeout(() => setAdded(false), 2500);
  }
  const label = soldOut ? "Sold out" : !variant ? "Choose options" : busy ? "Adding…" : added ? "Added to bag" : "Add to bag";

  return (
    <div className="mt-8">
      {p.options.filter((o) => o.choices.length > 1).map((o) => {
        const isColor = /colou?r/i.test(o.name);
        return (
          <fieldset key={o.name} className="mb-6">
            <legend className="mb-3 text-sm">{o.name}: <span className="text-soft">{chosen[o.name]}</span></legend>
            <div className="flex flex-wrap gap-2">
              {o.choices.map((c) => (
                <label key={c.value} className="relative">
                  <input type="radio" name={`opt-${o.name}`} value={c.value} checked={chosen[o.name] === c.value} onChange={() => setChoice(o.name, c.value)} className="peer sr-only" />
                  <span className={`block min-h-11 min-w-11 cursor-pointer border px-4 py-2.5 text-center text-sm transition peer-checked:border-ink peer-checked:bg-ink peer-checked:text-bg peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[color:var(--spark)] ${isColor ? "border-line hover:border-ink" : "border-line hover:border-ink"} ${available(o.name, c.value) ? "" : "text-soft line-through decoration-1"}`}>
                    {c.value}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        );
      })}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center border border-line">
          <button className="grid size-12 place-items-center" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity"><Icon name="minus" size={16} /></button>
          <span className="w-8 text-center" aria-live="polite">{qty}</span>
          <button className="grid size-12 place-items-center" onClick={() => setQty((q) => Math.min(20, q + 1))} aria-label="Increase quantity"><Icon name="plus" size={16} /></button>
        </div>
        <button ref={main} className={`btn btn-spark flex-1 sm:px-12 ${added ? "pop" : ""}`} disabled={soldOut || busy || !variant} onClick={onAdd}>{label}</button>
      </div>
      <p role="status" className="sr-only">{added ? "Added to bag" : ""}</p>
      {error && <p role="alert" className="mt-3 font-semibold text-[color:var(--danger)]">{error}</p>}

      <div aria-hidden={!stuck} inert={!stuck} className={`fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-line bg-bg px-4 py-3 transition duration-500 md:hidden ${stuck ? "translate-y-0" : "translate-y-full"}`} style={{ paddingBottom: "max(.75rem, env(safe-area-inset-bottom))" }}>
        <div className="min-w-0 flex-1"><p className="truncate text-sm">{shortName(p.name)}</p><p className="text-sm text-soft">{money(variant?.price ?? p.price)}</p></div>
        <button className="btn btn-spark !px-6" disabled={soldOut || busy || !variant} onClick={onAdd}>{soldOut ? "Sold out" : "Add to bag"}</button>
      </div>
    </div>
  );
}
