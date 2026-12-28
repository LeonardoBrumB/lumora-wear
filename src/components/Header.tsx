"use client";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import Icon from "./Icon";
import { useAuth, useCart } from "./Providers";
import ThemeToggle from "./ThemeToggle";
import { useHideOnScroll } from "@/lib/useHideOnScroll";
import { CHECKOUT_ENABLED } from "@/lib/site";
import { money, photo, shortName } from "@/lib/format";

export type Lite = { slug: string; name: string; price: number; image: string };
type Cat = { slug: string; name: string };

export function Logo({ className = "" }: { className?: string }) {
  const path = usePathname();
  const toTop = (e: React.MouseEvent) => { if (path === "/") { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); } };
  return (
    <Link href="/" onClick={toTop} className={`font-display text-[1.75rem] font-medium leading-none tracking-[.04em] ${className}`} aria-label="Lumora home">Lumora</Link>
  );
}

function Search({ items, onDone }: { items: Lite[]; onDone: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const uid = useId();
  const inputId = "search-" + uid, listId = "search-results-" + uid;
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = terms.length ? items.filter((p) => terms.every((t) => p.name.toLowerCase().includes(t))).slice(0, 5) : [];
  useEffect(() => { box.current?.querySelector("input")?.focus(); }, []);

  return (
    <div ref={box} className="relative w-full">
      <form role="search" onSubmit={(e) => { e.preventDefault(); onDone(); router.push(q.trim() ? `/shop?q=${encodeURIComponent(q.trim())}` : "/shop"); }}>
        <label className="sr-only" htmlFor={inputId}>Search the store</label>
        <Icon name="search" className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-soft" />
        <input id={inputId} type="search" aria-controls={terms.length > 0 ? listId : undefined} className="w-full border-0 border-b border-line bg-transparent py-4 pl-9 text-lg outline-none placeholder:text-soft focus:border-ink" placeholder="Search sweaters, leggings, tees" value={q} autoComplete="off" onChange={(e) => setQ(e.target.value)} />
      </form>
      {terms.length > 0 && (
        <div id={listId} aria-label="Search suggestions" className="mt-2">
          <p className="sr-only" role="status">{hits.length ? `${hits.length} suggestions` : ""}</p>
          {hits.length === 0 && <p className="py-4 text-soft">No match for “{q}”. Try “sweater” or “leggings”.</p>}
          {hits.map((p) => (
            <Link key={p.slug} href={`/product/${p.slug}`} onClick={onDone} className="flex items-center gap-4 py-2.5 transition hover:opacity-70">
              <span className="plate size-14 shrink-0"><img src={photo(p.image, 120)} alt="" width={56} height={56} /></span>
              <span className="min-w-0 flex-1 truncate">{shortName(p.name)}</span>
              <span className="text-soft">{money(p.price)}</span>
            </Link>
          ))}
          {hits.length > 0 && <Link href={`/shop?q=${encodeURIComponent(q.trim())}`} onClick={onDone} className="mt-2 inline-block py-2 text-sm"><span className="ulink">See all results</span></Link>}
        </div>
      )}
    </div>
  );
}

export default function Header({ items, cats, freeFrom }: { items: Lite[]; cats: Cat[]; freeFrom: number }) {
  const { count, setOpen } = useCart();
  const { user } = useAuth();
  const path = usePathname();
  const [menu, setMenu] = useState(false);
  const [find, setFind] = useState(false);
  useEffect(() => { setMenu(false); setFind(false); }, [path]);
  useEffect(() => {
    if (!menu && !find) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") { setMenu(false); setFind(false); } };
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [menu, find]);

  const { ref: barRef, hidden } = useHideOnScroll(menu || find);
  const nav = cats.filter((c) => !["new-arrivals"].includes(c.slug));
  return (
    <header ref={barRef} className={`sticky top-0 z-40 bg-bg/90 backdrop-blur-md transition-transform duration-500 ease-[cubic-bezier(.2,.7,.2,1)] motion-reduce:transition-none ${hidden ? "-translate-y-full" : ""}`}>
      <p className="bar-in bg-panel py-2 text-center text-[.78rem] tracking-[.04em] text-soft">
        {!CHECKOUT_ENABLED ? <>Portfolio concept store. Checkout is turned off.</> : freeFrom > 0 ? <>Free shipping on orders over {money(freeFrom)}</> : <>Everyday clothing, shipped across the United States</>}
      </p>
      <div className="mx-auto grid max-w-[88rem] grid-cols-[1fr_auto_1fr] items-center gap-3 px-5 py-4 md:px-10">
        <div className="flex items-center gap-1">
          <button className="btn !min-h-11 !px-2 lg:hidden" onClick={() => { setMenu((v) => !v); setFind(false); }} aria-expanded={menu} aria-controls="cat-nav" aria-label="Menu"><Icon name={menu ? "x" : "menu"} /></button>
          <nav aria-label="Departments" className="hidden lg:block">
            <ul className="flex items-center gap-7 text-[.8rem] tracking-[.12em] uppercase">
              {nav.slice(0, 5).map((c) => <li key={c.slug}><Link href={`/shop?category=${c.slug}`} className="inline-block py-1.5"><span className="ulink">{c.name}</span></Link></li>)}
            </ul>
          </nav>
          <ThemeToggle className="lg:ml-3" />
        </div>
        <Logo />
        <nav className="flex items-center justify-end gap-0.5" aria-label="Account and cart">
          <button onClick={() => { setFind((v) => !v); setMenu(false); }} className="btn !min-h-11 !px-2.5" aria-expanded={find} aria-label="Search"><Icon name={find ? "x" : "search"} /></button>
          <Link href={user ? "/account" : "/login"} className="btn !min-h-11 !px-2.5" aria-label={user ? "My account" : "Log in"}><Icon name="user" /></Link>
          <button onClick={() => setOpen(true)} className="btn relative !min-h-11 !px-2.5" aria-label={`Open bag, ${count} items`}>
            <Icon name="bag" />
            {count > 0 && <span key={count} className="pop absolute right-0.5 top-1.5 grid size-[1.1rem] place-items-center rounded-full bg-spark text-[.65rem] font-semibold tracking-normal text-onspark">{count}</span>}
          </button>
        </nav>
      </div>
      <div className={`grid transition-[grid-template-rows] duration-500 ease-out ${find ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`} inert={!find}>
        <div className="overflow-hidden"><div className="mx-auto max-w-3xl px-5 pb-8 pt-2 md:px-10">{find && <Search items={items} onDone={() => setFind(false)} />}</div></div>
      </div>
      <nav id="cat-nav" aria-label="Departments" className={`${menu ? "block" : "hidden"} border-t border-line lg:hidden`}>
        <ul className="mx-auto flex max-w-[88rem] flex-col px-5 py-3">
          {nav.map((c) => <li key={c.slug}><Link href={`/shop?category=${c.slug}`} className="block py-3 font-display text-2xl">{c.name}</Link></li>)}
          <li><Link href="/shop" className="block py-3 font-display text-2xl">Shop all</Link></li>
        </ul>
      </nav>
      <div className="h-px bg-line" />
    </header>
  );
}
