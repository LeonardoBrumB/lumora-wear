import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Icon from "@/components/Icon";
import ProductCard from "@/components/ProductCard";
import { Buy, Gallery, Price, ProductProvider } from "@/components/ProductBuy";
import { categoryName, getProduct, getProducts, getRelated } from "@/lib/catalog";
import { money, parseDesc, photo } from "@/lib/format";
import { SITE_URL } from "@/lib/site";

// prices and stock come from Wix: pages are rebuilt in the background at most every 5 minutes
export const revalidate = 300;

export async function generateStaticParams() { return (await getProducts()).map((p) => ({ slug: p.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p) return {};
  const intro = parseDesc(p.desc).intro || p.name;
  return { title: p.name, description: intro.slice(0, 155), openGraph: { type: "website", siteName: "Lumora", title: p.name, description: intro.slice(0, 155), images: [photo(p.images[0], 800)] } };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const related = await getRelated(p, 4);
  const d = parseDesc(p.desc);

  const url = `${SITE_URL}/product/${p.slug}`;
  const ld = [
    { "@context": "https://schema.org", "@type": "Product", name: p.name, sku: p.id, url, brand: { "@type": "Brand", name: "Lumora" }, image: p.images.slice(0, 4), description: d.intro || p.name, offers: p.price !== p.priceMax
      ? { "@type": "AggregateOffer", url, priceCurrency: "USD", lowPrice: p.price.toFixed(2), highPrice: p.priceMax.toFixed(2), offerCount: p.variants.length, itemCondition: "https://schema.org/NewCondition", availability: p.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" }
      : { "@type": "Offer", url, priceCurrency: "USD", price: p.price.toFixed(2), itemCondition: "https://schema.org/NewCondition", availability: p.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" } },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: categoryName(p.category), item: `${SITE_URL}/shop?category=${p.category}` },
      { "@type": "ListItem", position: 3, name: p.name, item: url },
    ] },
  ];

  return (
    <div className="mx-auto max-w-[88rem] px-5 py-8 md:px-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <nav aria-label="Breadcrumb" className="mb-8 text-sm text-soft">
        <Link href="/" className="inline-block py-1 hover:text-ink">Home</Link> / <Link href="/shop" className="inline-block py-1 hover:text-ink">Shop</Link> / <Link href={`/shop?category=${p.category}`} className="inline-block py-1 hover:text-ink">{categoryName(p.category)}</Link>
      </nav>
      <ProductProvider p={p}>
      <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
        <Gallery />
        <div>
          <p className="eyebrow">{categoryName(p.category)}</p>
          <h1 className="font-display mt-2 text-4xl leading-[1.05] md:text-5xl">{p.name}</h1>
          <Price />
          {d.intro && <p className="mt-6 max-w-prose leading-relaxed text-soft">{d.intro}</p>}
          <Buy />
          <ul className="mt-10 grid gap-5 border-y border-line py-6 sm:grid-cols-2">
            {[["truck", "Shipped across the US", "Delivery details at checkout"], ["shield", "Secure checkout", "Paid on a protected page"]].map(([i, t, s]) => (
              <li key={t} className="flex items-center gap-3"><Icon name={i} size={24} className="shrink-0 text-spark" /><div><p className="font-semibold">{t}</p><p className="text-sm text-soft">{s}</p></div></li>
            ))}
          </ul>
          {d.bullets.length > 0 && (
            <section className="mt-10"><h2 className="font-display text-2xl">Details</h2>
              <ul className="mt-4 space-y-3">{d.bullets.map((b) => <li key={b} className="flex gap-3 text-soft"><Icon name="check" size={18} className="mt-1 shrink-0 text-spark" /><span>{b}</span></li>)}</ul>
            </section>
          )}
          {d.notes.length > 0 && <section className="mt-8 bg-panel p-6"><h2 className="font-display text-xl">Good to know</h2>{d.notes.map((n) => <p key={n} className="mt-2 text-soft">{n}</p>)}</section>}
          <p className="mt-8 text-sm text-soft">Questions? See <Link href="/info/shipping-and-returns" className="text-spark underline">shipping and returns</Link> or <Link href="/info/contact" className="text-spark underline">contact us</Link>.</p>
        </div>
      </div>
      </ProductProvider>

      {related.length > 0 && (
        <section className="mt-24">
          <h2 className="font-display text-4xl">More in {categoryName(p.category)}</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-10 md:gap-x-5 lg:grid-cols-4">{related.map((r) => <ProductCard key={r.id} p={r} />)}</div>
        </section>
      )}
    </div>
  );
}
