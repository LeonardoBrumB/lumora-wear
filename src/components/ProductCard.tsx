"use client";
import Link from "next/link";
import { useState } from "react";
import { MODEL_PHOTOS } from "@/data/lookbook";
import { useCart } from "./Providers";
import { money, photo, photoSet, shortName } from "@/lib/format";
import type { Product } from "@/lib/catalog";

export default function ProductCard({ p, priority = false }: { p: Product; priority?: boolean }) {
  const { add, setOpen } = useCart();
  const model = MODEL_PHOTOS[p.slug];
  const second = model ? undefined : p.images[1];
  const [on, setOn] = useState(false);
  const quick = p.variants.length === 1 && p.inStock;
  return (
    <article className="group relative">
      <div className="relative">
      <Link href={`/product/${p.slug}`} className="block" aria-label={p.name}>
        <div className={`plate aspect-[4/5]${on ? " on" : ""}`}>
          <img className="main" src={photo(p.images[0], 600)} srcSet={photoSet(p.images[0], [300, 450, 600])} sizes="(min-width: 1024px) 22vw, 46vw" alt="" width={600} height={750} loading={priority ? "eager" : "lazy"} decoding="async" />
          {second && <img className="alt" src={photo(second, 600)} srcSet={photoSet(second, [300, 450, 600])} sizes="(min-width: 1024px) 22vw, 46vw" alt="" width={600} height={750} loading="lazy" decoding="async" />}
          {model && <img className="alt model" src={model} alt="" width={791} height={991} loading="lazy" decoding="async" />}
          {model && <span className="ai-tag">AI preview</span>}
          {!p.inStock && <span className="absolute left-3 top-3 bg-bg px-2.5 py-1 text-[.7rem] tracking-[.1em] uppercase">Sold out</span>}
        </div>
      </Link>
      {model && (
        <button type="button" onClick={() => setOn(!on)} aria-pressed={on} className="model-btn" aria-label={`${on ? "Show item photo of" : "Show model wearing"} ${shortName(p.name)}`}>{on ? "Item" : "On model"}</button>
      )}
      {quick && (
        <button onClick={async () => { if (!(await add({ productId: p.id, qty: 1 }))) setOpen(true); }} className="btn btn-spark !absolute inset-x-3 bottom-3 !min-h-11 translate-y-2 text-[.7rem] opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100 max-md:!hidden [@media(hover:none)]:!hidden" aria-label={`Add ${shortName(p.name)} to bag`}>Quick add</button>
      )}
      </div>
      <div className="flex items-start justify-between gap-4 pt-3.5">
        <div className="min-w-0">
          <Link href={`/product/${p.slug}`} className="line-clamp-2 text-[.95rem] leading-snug"><span className="ulink">{shortName(p.name)}</span></Link>
          {p.colors > 1 && <p className="mt-1 text-sm text-soft">{p.colors} colors</p>}
        </div>
        <p className="shrink-0 text-[.95rem]">{p.price !== p.priceMax && <span className="mr-1 text-sm text-soft">From</span>}{money(p.price)}</p>
      </div>
    </article>
  );
}
