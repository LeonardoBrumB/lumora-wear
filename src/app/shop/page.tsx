import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/Icon";
import ProductCard from "@/components/ProductCard";
import { CATEGORIES, categoryName, countByCategory, getProducts, searchProducts, type Sort } from "@/lib/catalog";

export async function generateMetadata({ searchParams }: { searchParams: Promise<RawSP> }): Promise<Metadata> {
  const sp = clean(await searchParams);
  const cat = CATEGORIES.find((c) => c.slug === sp.category);
  const q = (sp.q ?? "").trim().slice(0, 80);
  if (q) return { title: `Search: ${q}`, robots: { index: false, follow: true } };
  const n = Number(sp.page);
  const page = Number.isInteger(n) && n > 1 && n <= 20 ? ` (page ${n})` : "";
  return {
    title: (cat ? cat.name : "Shop all clothing") + page,
    description: cat ? `${cat.blurb} Browse ${cat.name} at Lumora.` : "Browse every product at Lumora, with filters and sorting.",
    alternates: { canonical: cat ? `/shop?category=${cat.slug}` : "/shop" },
  };
}
const PER = 24;
const SORTS: [Sort, string][] = [["featured", "Featured"], ["price-asc", "Price: low to high"], ["price-desc", "Price: high to low"], ["name", "Name A-Z"]];

type SP = { q?: string; category?: string; sort?: string; page?: string };
type RawSP = Record<string, string | string[] | undefined>;
/** A repeated parameter (?q=a&q=b) arrives as a list: only the first one counts. */
const clean = (r: RawSP): SP => { const f = (k: string) => { const v = r[k]; return Array.isArray(v) ? v[0] : v; }; return { q: f("q"), category: f("category"), sort: f("sort"), page: f("page") }; };

export default async function Shop({ searchParams }: { searchParams: Promise<RawSP> }) {
  const sp = clean(await searchParams);
  const category = CATEGORIES.some((c) => c.slug === sp.category) ? sp.category : undefined;
  const sort = (SORTS.some((s) => s[0] === sp.sort) ? sp.sort : "featured") as Sort;
  const q = (sp.q ?? "").slice(0, 80);
  const [list, everything] = [await searchProducts({ q, category, sort }), await getProducts()];
  const counts = await countByCategory();
  const pages = Math.max(1, Math.ceil(list.length / PER));
  const page = Math.min(pages, Math.max(1, Math.floor(Number(sp.page)) || 1));
  const shown = list.slice((page - 1) * PER, page * PER);
  const href = (o: Partial<SP>) => {
    const p = new URLSearchParams();
    const m = { q, category, sort: sort === "featured" ? undefined : sort, page: undefined as string | undefined, ...o };
    for (const [k, v] of Object.entries(m)) if (v) p.set(k, String(v));
    const s = p.toString();
    return s ? `/shop?${s}` : "/shop";
  };
  const chip = (on: boolean) => `whitespace-nowrap border px-4 py-2 text-sm transition ${on ? "border-ink bg-ink text-bg" : "border-line text-soft hover:border-ink hover:text-ink"}`;

  return (
    <div className="mx-auto max-w-[88rem] px-5 py-12 md:px-10">
      <h1 className="font-display text-5xl md:text-7xl">{q ? <>Results for “{q}”</> : category ? categoryName(category) : "All clothing"}</h1>
      <p className="mt-3 text-soft">{list.length} {list.length === 1 ? "product" : "products"}{category && q === "" ? ` in ${categoryName(category)}` : ""}</p>

      <form action="/shop" className="relative mt-8 max-w-xl" role="search">
        {category && <input type="hidden" name="category" value={category} />}
        {sort !== "featured" && <input type="hidden" name="sort" value={sort} />}
        <label htmlFor="shop-q" className="sr-only">Search in the store</label>
        <Icon name="search" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-soft" />
        <input id="shop-q" name="q" defaultValue={q} className="field pl-12" placeholder="Search the store" />
      </form>

      <nav aria-label="Filter by category" className="fade-x mt-6 flex gap-2 overflow-x-auto pb-2">
        <Link href={href({ category: undefined })} className={chip(!category)} aria-current={!category ? "true" : undefined}>All ({everything.length})</Link>
        {CATEGORIES.filter((c) => (counts[c.slug] ?? 0) > 0 || c.slug === category).map((c) => <Link key={c.slug} href={href({ category: c.slug })} className={chip(category === c.slug)} aria-current={category === c.slug ? "true" : undefined}>{c.name} ({counts[c.slug] ?? 0})</Link>)}
      </nav>
      <nav aria-label="Sort" className="mt-3 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-soft">Sort by</span>
        {SORTS.map(([k, l]) => <Link key={k} href={href({ sort: k === "featured" ? undefined : k })} className={`px-3 py-1.5 ${sort === k ? "text-ink underline underline-offset-8" : "text-soft hover:text-ink"}`}>{l}</Link>)}
      </nav>

      {shown.length === 0 ? (
        <div className="mt-12 border border-line p-12 text-center">
          <Icon name="search" size={40} className="mx-auto text-soft" />
          <p className="mt-4 font-display text-3xl">{q ? <>Nothing matches “{q}”</> : "Nothing here yet"}</p>
          <p className="mt-1 text-soft">{q ? "Check the spelling or try a broader word like “sweater”, “tee” or “leggings”." : "New pieces are on the way. Browse everything else in the meantime."}</p>
          <Link href="/shop" className="btn btn-spark mt-6">{q ? "Clear search" : "Shop all"}</Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 md:gap-x-5 lg:grid-cols-4">
          {shown.map((p, i) => <ProductCard key={p.id} p={p} priority={i < 4} />)}
        </div>
      )}

      {pages > 1 && (
        <nav aria-label="Pages" className="mt-12 flex flex-wrap items-center justify-center gap-2">
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <Link key={n} href={href({ page: n === 1 ? undefined : String(n) })} aria-current={n === page ? "page" : undefined}
              className={`grid size-11 place-items-center border ${n === page ? "border-ink bg-ink text-bg" : "border-line hover:border-ink"}`}>{n}</Link>
          ))}
        </nav>
      )}
    </div>
  );
}
