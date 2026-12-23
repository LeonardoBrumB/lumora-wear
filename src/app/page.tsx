import Link from "next/link";
import Icon from "@/components/Icon";
import { SITE_URL } from "@/lib/site";
import ProductCard from "@/components/ProductCard";
import Newsletter from "@/components/Newsletter";
import DeptList, { type Dept } from "@/components/DeptList";
import { CATEGORIES, countByCategory, getProducts, getTrending } from "@/lib/catalog";
import { money, photo, photoSet, shortName } from "@/lib/format";
import { LOOK } from "@/data/lookbook";

// products, prices and stock come from Wix: rebuilt in the background at most every 5 minutes
export const revalidate = 300;

const DEPTS = ["women", "men", "activewear", "accessories"];
const NOTES = [
  { icon: "truck", title: "Shipped across the US", text: "Tracking is sent to your email." },
  { icon: "shield", title: "Secure checkout", text: "Payment is handled on a protected page." },
  { icon: "mail", title: "Real people", text: "Questions are answered by email." },
];
const TICKER = ["Soft light", "Easy layers", "Worn on repeat", "Everyday, considered", "Quiet colors"];

export default async function Home() {
  const [all, picks, counts] = await Promise.all([getProducts(), getTrending(8), countByCategory()]);
  const find = (re: RegExp) => all.find((p) => re.test(p.name));
  const a = find(/turtleneck/i) ?? find(/sweater/i) ?? all[0];
  const b = find(/henley/i) ?? all[1] ?? a;
  const c = find(/hoodie/i) ?? all[2] ?? a;
  const img = (p: typeof a, n = 0) => p.images[n] ?? p.images[0];

  const depts: Dept[] = DEPTS.flatMap((slug) => {
    const cat = CATEGORIES.find((x) => x.slug === slug)!;
    const items = all.filter((p) => p.cats.includes(slug));
    if (!items.length) return [];
    const p = items[0];
    return [{ slug, name: cat.name, blurb: cat.blurb, count: counts[slug] ?? items.length, img: photo(img(p, 0), 500), imgSmall: photo(img(p, 0), 160) }];
  });
  const story = find(/v-neck/i) ?? b;
  const look = LOOK.slugs.flatMap((s) => all.find((p) => p.slug === s) ?? []);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([
        { "@context": "https://schema.org", "@type": "WebSite", name: "Lumora", url: `${SITE_URL}/`, potentialAction: { "@type": "SearchAction", target: `${SITE_URL}/shop?q={search_term_string}`, "query-input": "required name=search_term_string" } },
        { "@context": "https://schema.org", "@type": "Organization", name: "Lumora", url: `${SITE_URL}/` },
      ]).replace(/</g, "\\u003c") }} />

      {/* HERO: the wordmark is the headline; three photographs float over it and drift at different speeds on scroll */}
      <section className="relative mx-auto h-[calc(100svh-6.5rem)] min-h-[36rem] max-w-[100rem] overflow-hidden px-5 md:px-10">
        <div className="hero-in relative z-10 max-w-sm pt-6 md:pt-10">
          <p className="font-display text-3xl leading-tight md:text-4xl">Everyday clothing, <em>considered.</em></p>
          <p className="mt-3 text-soft">Soft knits, easy layers and pieces made to be worn on repeat.</p>
          <div className="mt-6 flex gap-3"><Link href="/shop" className="btn btn-spark">Shop all <Icon name="arrow" size={16} /></Link></div>
        </div>

        <div className="par absolute right-[6%] top-[30%] z-10 w-[44%] sm:top-[4%] sm:w-[24%] md:right-[8%]" style={{ "--py": "-90px" } as React.CSSProperties}>
          <Link href={`/product/${a.slug}`} className="group block" aria-label={shortName(a.name)}>
            <div className="hero-pic plate aspect-[3/4]"><img className="main" src={photo(img(a), 700)} srcSet={photoSet(img(a), [350, 520, 700])} sizes="(min-width:768px) 24vw, 40vw" alt={a.name} width={700} height={933} loading="eager" fetchPriority="high" /></div>
            <p className="mt-2 flex justify-between text-xs text-soft"><span className="truncate">{shortName(a.name)}</span><span>{money(a.price)}</span></p>
          </Link>
        </div>
        <div className="par absolute bottom-[17%] left-[5%] z-10 w-[40%] sm:left-[34%] sm:w-[19%]" style={{ "--py": "-150px" } as React.CSSProperties}>
          <Link href={`/product/${b.slug}`} className="group block" aria-label={shortName(b.name)}>
            <div className="hero-pic plate aspect-[3/4]" style={{ animationDelay: ".35s" }}><img className="main" src={photo(img(b, 1), 600)} srcSet={photoSet(img(b, 1), [300, 450, 600])} sizes="(min-width:768px) 19vw, 36vw" alt={b.name} width={600} height={800} loading="eager" /></div>
          </Link>
        </div>
        <div className="par absolute bottom-[20%] right-[33%] z-10 hidden w-[13%] md:block" style={{ "--py": "-40px" } as React.CSSProperties}>
          <Link href={`/product/${c.slug}`} className="group block" aria-label={shortName(c.name)}>
            <div className="hero-pic plate aspect-[3/4]" style={{ animationDelay: ".6s" }}><img className="main" src={photo(img(c, 0), 500)} srcSet={photoSet(img(c, 0), [250, 380, 500])} sizes="13vw" alt={c.name} width={500} height={667} loading="eager" /></div>
          </Link>
        </div>

        <h1 data-no-fx className="wm-fade wordmark font-display absolute inset-x-0 bottom-0 z-0 select-none text-center" style={{ translate: "0 8%" }}>Lumora</h1>
      </section>

      {/* TICKER */}
      <div className="overflow-hidden border-y border-line py-5" aria-hidden="true">
        <div className="marq font-display text-4xl italic md:text-6xl">
          {[0, 1].map((k) => <span key={k} className="flex shrink-0 items-center">{TICKER.map((t) => <span key={t + k} className="flex items-center whitespace-nowrap pr-10 md:pr-16">{t}<span className="ml-10 text-2xl not-italic text-soft md:ml-16">✦</span></span>)}</span>)}
        </div>
      </div>

      {/* DEPARTMENTS */}
      <section className="mx-auto max-w-[100rem] px-5 py-24 md:px-10 md:py-32" aria-labelledby="dept">
        <h2 id="dept" className="rv eyebrow mb-8">Shop by department</h2>
        <DeptList items={depts} />
      </section>

      {/* PICKS: a horizontal rail */}
      <section className="pb-24" aria-labelledby="feat">
        <div className="mx-auto flex max-w-[100rem] items-end justify-between gap-4 px-5 md:px-10">
          <h2 id="feat" className="rv font-display text-5xl leading-none md:text-7xl">This week&rsquo;s <em>picks</em></h2>
          <Link href="/shop" className="shrink-0 pb-1 text-sm"><span className="ulink">Shop all</span></Link>
        </div>
        <ul className="rail fade-x mt-10 flex gap-4 overflow-x-auto px-5 pb-4 md:gap-6 md:px-10" tabIndex={0} aria-label="Featured products, scroll sideways">
          {picks.map((p, i) => (
            <li key={p.id} className="w-[66vw] shrink-0 sm:w-[38vw] lg:w-[23vw]">
              <p className="mb-2 text-xs tabular-nums text-soft">{String(i + 1).padStart(2, "0")} / {String(picks.length).padStart(2, "0")}</p>
              <ProductCard p={p} />
            </li>
          ))}
        </ul>
      </section>

      {/* SHOP THE LOOK: shown only while every piece is still in the store */}
      {look.length === LOOK.slugs.length && (
        <section className="mx-auto grid max-w-[76rem] items-center gap-10 px-5 pb-24 md:grid-cols-2 md:gap-16 md:px-10" aria-labelledby="look">
          <figure className="rv">
            <div className="look-pic plate aspect-[4/5]"><img className="main model" src={LOOK.photo} alt={LOOK.alt} width={791} height={991} loading="lazy" decoding="async" /></div>
            <figcaption className="mt-2 text-xs text-soft">Photo generated with AI. Color and fit of the real items may differ.</figcaption>
          </figure>
          <div>
            <h2 id="look" className="rv font-display text-5xl leading-none md:text-7xl">Shop the <em>look</em></h2>
            <ul className="mt-8 border-t border-line">
              {look.map((p) => (
                <li key={p.id} className="border-b border-line">
                  <Link href={`/product/${p.slug}`} className="group flex min-h-24 items-center gap-4 py-4">
                    <span className="plate block h-20 w-16 shrink-0"><img className="main" src={photo(p.images[0], 160)} alt="" width={64} height={80} loading="lazy" /></span>
                    <span className="min-w-0 flex-1"><span className="ulink">{shortName(p.name)}</span><span className="mt-1 block text-sm text-soft">{p.price !== p.priceMax && "From "}{money(p.price)}</span></span>
                    <Icon name="arrow" size={18} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* EDITORIAL: the photograph opens as you scroll to it */}
      <section className="bg-panel">
        <div className="mx-auto grid max-w-[100rem] items-center gap-12 px-5 py-24 md:px-10 lg:grid-cols-12 lg:py-36">
          <div className="lg:col-span-6 lg:order-2 lg:pl-10">
            <p className="rv eyebrow">The idea</p>
            <h2 className="rv font-display mt-4 text-5xl leading-[1.02] md:text-7xl">Made for the days that don&rsquo;t need an <em>occasion.</em></h2>
            <p className="rv mt-7 max-w-md text-lg leading-relaxed text-soft">A small, steady edit of clothes you reach for first: easy shapes, soft fabrics and colors that sit well together.</p>
            <Link href="/shop" className="btn btn-ghost mt-9">Explore the edit <Icon name="arrow" size={16} /></Link>
          </div>
          <Link href={`/product/${story.slug}`} className="group block lg:col-span-6 lg:order-1" aria-label={shortName(story.name)}>
            <div className="clip-view plate aspect-[4/5] max-h-[80vh] w-full"><img className="main" src={photo(img(story, 1), 1000)} srcSet={photoSet(img(story, 1), [500, 800, 1000])} sizes="(min-width:1024px) 50vw, 92vw" alt={story.name} width={1000} height={1250} loading="lazy" /></div>
            <p className="mt-3 flex justify-between text-sm text-soft"><span>{shortName(story.name)}</span><span>{money(story.price)}</span></p>
          </Link>
        </div>
      </section>

      {/* NOTES */}
      <section className="mx-auto max-w-[100rem] px-5 py-20 md:px-10" aria-label="Good to know">
        <ul className="grid gap-10 md:grid-cols-3 md:gap-8">
          {NOTES.map((n, i) => (
            <li key={n.title} className={`rv rv-d${i} flex gap-4`}>
              <Icon name={n.icon} size={26} className="mt-0.5 shrink-0 text-spark" />
              <div><h3 className="font-display text-2xl">{n.title}</h3><p className="mt-1 text-soft">{n.text}</p></div>
            </li>
          ))}
        </ul>
      </section>

      <Newsletter />
    </>
  );
}
