/**
 * Data layer. Products, prices, photos, options and stock come live from the Wix store (@wix/stores),
 * read on the server and kept for 5 minutes. Everything else in the site talks only to this file.
 */
import { wixClient } from "./wix";
import { mediaKey } from "./format";
import { withTimeout } from "./timeout";

export type Option = { name: string; choices: { value: string; inStock: boolean }[] };
export type Variant = { id: string; choices: Record<string, string>; price: number; inStock: boolean; image?: string };
export type Product = {
  id: string;
  slug: string;
  name: string;
  /** Lowest price among the variants (what a card shows as "From"). */
  price: number;
  priceMax: number;
  desc: string;
  images: string[];
  category: string;
  cats: string[];
  colors: number;
  inStock: boolean;
  options: Option[];
  variants: Variant[];
};

export const CATEGORIES = [
  { slug: "women", name: "Women", blurb: "Knitwear, layers and everyday basics." },
  { slug: "men", name: "Men", blurb: "Easy shirts, tees and pants." },
  { slug: "tops", name: "Tops", blurb: "Sweaters, tees and shirts." },
  { slug: "bottoms", name: "Bottoms", blurb: "Pants, shorts and leggings." },
  { slug: "activewear", name: "Activewear", blurb: "Soft, supportive pieces for moving." },
  { slug: "accessories", name: "Accessories", blurb: "Scarves, gloves and socks." },
  { slug: "dresses", name: "Dresses", blurb: "Dresses for every day." },
  { slug: "outerwear", name: "Outerwear", blurb: "Layers for cooler days." },
  { slug: "new-arrivals", name: "New arrivals", blurb: "The latest to arrive." },
] as const;
// most specific department first: used for the breadcrumb and the label on a product page
const SPECIFIC = ["tops", "bottoms", "activewear", "accessories", "dresses", "outerwear", "women", "men", "new-arrivals"];

/* ---------- reading from Wix ---------- */
type WixMedia = { image?: { url?: string } };
type WixProduct = {
  _id?: string | null; slug?: string | null; name?: string | null; description?: string | null; visible?: boolean | null;
  collectionIds?: string[] | null;
  priceData?: { price?: number | null; discountedPrice?: number | null } | null;
  stock?: { inStock?: boolean | null } | null;
  media?: { items?: WixMedia[] | null } | null;
  productOptions?: { name?: string | null; choices?: { value?: string | null; inStock?: boolean | null; visible?: boolean | null; media?: { mainMedia?: WixMedia | null } | null }[] | null }[] | null;
  variants?: { _id?: string | null; choices?: Record<string, string> | null; variant?: { visible?: boolean | null; priceData?: { price?: number | null; discountedPrice?: number | null } | null } | null; stock?: { inStock?: boolean | null } | null }[] | null;
};

const WIXMEDIA = "https://static.wixstatic.com/";
const okImg = (u?: string | null): u is string => typeof u === "string" && u.startsWith(WIXMEDIA);
const num = (n: unknown, d = 0) => (typeof n === "number" && Number.isFinite(n) ? n : d);

/** The store keeps descriptions as HTML. The page renders plain text, so tags are dropped and paragraphs kept. */
export function htmlToText(html: string) {
  return html
    .replace(/<\s*br\s*\/?>/gi, "\n").replace(/<\/(p|div|li|h[1-6]|ul|ol)>/gi, "\n").replace(/<li[^>]*>/gi, "• ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&")
    .split("\n").map((s) => s.trim()).filter(Boolean).join("\n");
}

function mapProduct(w: WixProduct, catByCollection: Map<string, string>): Product | null {
  if (!w._id || !w.slug || !w.name || w.visible === false) return null;
  const images = (w.media?.items ?? []).map((m) => m.image?.url).filter(okImg);
  if (images.length === 0) return null;

  const options = (w.productOptions ?? [])
    .map((o) => ({
      name: o.name ?? "",
      choices: (o.choices ?? []).filter((c) => c.value && c.visible !== false).map((c) => ({ value: c.value as string, inStock: c.inStock !== false })),
    }))
    // a store with one hidden "Default Title" option should not show a selector with a single choice
    .filter((o) => o.name && o.choices.length > 0 && !(o.name === "Default Title" && o.choices.length === 1));

  // each choice can have its own photo (a colour, a set size): remember it so the gallery can follow the selection
  const choicePhoto = new Map<string, string>();
  for (const o of w.productOptions ?? []) for (const c of o.choices ?? []) {
    const u = c.media?.mainMedia?.image?.url;
    if (o.name && c.value && okImg(u)) choicePhoto.set(`${o.name}\u0000${c.value}`, u);
  }

  const variants: Variant[] = (w.variants ?? [])
    .filter((v) => v._id && v.variant?.visible !== false)
    .map((v) => {
      const choices = v.choices ?? {};
      const price = num(v.variant?.priceData?.discountedPrice ?? v.variant?.priceData?.price, num(w.priceData?.discountedPrice ?? w.priceData?.price));
      let image: string | undefined;
      for (const [k, val] of Object.entries(choices)) { image = choicePhoto.get(`${k}\u0000${val}`) ?? image; }
      return { id: v._id as string, choices, price, inStock: v.stock?.inStock !== false, image };
    });

  const base = num(w.priceData?.discountedPrice ?? w.priceData?.price);
  const prices = variants.length ? variants.map((v) => v.price) : [base];
  const cats = [...new Set((w.collectionIds ?? []).map((id) => catByCollection.get(id)).filter((x): x is string => !!x))];
  const cat = SPECIFIC.find((s) => cats.includes(s)) ?? cats[0] ?? "";

  // variant photos that are not in the gallery yet are added to it, so every choice has a photo to show
  const gallery = [...images];
  for (const v of variants) if (v.image && !gallery.some((g) => mediaKey(g) === mediaKey(v.image!))) gallery.push(v.image);

  return {
    id: w._id, slug: w.slug, name: w.name, price: Math.min(...prices), priceMax: Math.max(...prices),
    desc: htmlToText(w.description ?? ""), images: gallery, category: cat, cats, colors: options.find((o) => /colou?r/i.test(o.name))?.choices.length ?? 0,
    inStock: variants.length ? variants.some((v) => v.inStock) : w.stock?.inStock !== false,
    options, variants,
  };
}

async function loadFromWix(): Promise<Product[]> {
  const wix = wixClient();
  const cols = await wix.collections.queryCollections().limit(100).find();
  const byName = new Map<string, string>(CATEGORIES.map((c) => [c.name.toLowerCase(), c.slug]));
  const catByCollection = new Map<string, string>();
  for (const c of cols.items) { const slug = byName.get((c.name ?? "").toLowerCase()); if (c._id && slug) catByCollection.set(c._id, slug); }

  const out: Product[] = [];
  let page = await wix.products.queryProducts().limit(100).find();
  for (;;) {
    for (const w of page.items as unknown as WixProduct[]) { const p = mapProduct(w, catByCollection); if (p) out.push(p); }
    if (!page.hasNext()) break;
    page = await page.next();
  }
  if (out.length === 0) throw new Error("Wix returned no products");
  return out;
}

/* One read serves every page for 5 minutes. If Wix is unreachable, the last good copy keeps the site up. */
const TTL = 5 * 60 * 1000;
let cache: { at: number; data: Product[] } | null = null;
let inflight: Promise<Product[]> | null = null;

export async function getProducts(): Promise<Product[]> {
  if (cache && Date.now() - cache.at < TTL) return cache.data;
  inflight ??= withTimeout(loadFromWix(), 20000)
    .then((data) => { cache = { at: Date.now(), data }; return data; })
    .catch((e) => { if (cache) return cache.data; throw e; })
    .finally(() => { inflight = null; });
  return inflight;
}

/* ---------- queries used by the pages ---------- */
export async function getProduct(slug: string): Promise<Product | undefined> { return (await getProducts()).find((p) => p.slug === slug); }
export async function getTrending(n = 8): Promise<Product[]> {
  // products with the most photos first: they show best on the home page
  return [...(await getProducts())].filter((p) => p.inStock).sort((a, b) => b.images.length - a.images.length).slice(0, n);
}
export async function getRelated(p: Product, n = 4): Promise<Product[]> {
  return (await getProducts()).filter((x) => x.id !== p.id && x.cats.some((k) => p.cats.includes(k))).slice(0, n);
}
export function categoryName(slug: string) { return CATEGORIES.find((c) => c.slug === slug)?.name ?? "All clothing"; }
export async function countByCategory() {
  const m: Record<string, number> = {};
  for (const p of await getProducts()) for (const k of p.cats) m[k] = (m[k] ?? 0) + 1;
  return m;
}

export type Sort = "featured" | "price-asc" | "price-desc" | "name";
export async function searchProducts(opts: { q?: string; category?: string; sort?: Sort }) {
  let list = await getProducts();
  if (opts.category) list = list.filter((p) => p.cats.includes(opts.category!));
  const terms = (opts.q ?? "").toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length) list = list.filter((p) => terms.every((t) => (p.name + " " + p.desc).toLowerCase().includes(t)));
  if (opts.sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
  if (opts.sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
  if (opts.sort === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
  return list;
}
