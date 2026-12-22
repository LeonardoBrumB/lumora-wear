import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Hanken_Grotesk } from "next/font/google";
import "./globals.css";
import "lenis/dist/lenis.css";
import SmoothScroll from "@/components/SmoothScroll";
import TextFx from "@/components/TextFx";
import Providers from "@/components/Providers";
import Header, { type Lite } from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import Glow from "@/components/Glow";
import { CATEGORIES, countByCategory, getProducts } from "@/lib/catalog";
import { FREE_SHIPPING_FROM, INDEXABLE, SITE_DESC, SITE_NAME, SITE_URL } from "@/lib/site";

const display = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--f-display" });
const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--f-body" });

const TITLE = "Lumora | Everyday clothing, considered";
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: "%s | Lumora" },
  description: SITE_DESC,
  alternates: { canonical: "./" },
  robots: INDEXABLE ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: { type: "website", siteName: SITE_NAME, title: TITLE, description: SITE_DESC, locale: "en_US" },
  twitter: { card: "summary_large_image", title: TITLE, description: SITE_DESC },
};
export const viewport: Viewport = { themeColor: "#f5f3ef" };
// the product list comes from Wix: refreshed at most every 5 minutes
export const revalidate = 300;

// the theme is set before the first paint so the page never flashes the wrong colours
const themeScript = `try{var t=localStorage.getItem("lm_theme");document.documentElement.dataset.theme=t==='"dark"'||t==="dark"?"dark":"light"}catch(e){}`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const products = await getProducts();
  const counts = await countByCategory();
  const items: Lite[] = products.map((p) => ({ slug: p.slug, name: p.name, price: p.price, image: p.images[0] }));
  // only departments that really have products are shown
  const cats = CATEGORIES.filter((c) => (counts[c.slug] ?? 0) > 0).map((c) => ({ slug: c.slug, name: c.name }));
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} data-theme="light" suppressHydrationWarning>
      <head><link rel="preconnect" href="https://static.wixstatic.com" /><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>
        <SmoothScroll />
        <TextFx variant="blur" />
        <Providers>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-spark focus:px-4 focus:py-2 focus:text-onspark">Skip to content</a>
          <Header items={items} cats={cats} freeFrom={FREE_SHIPPING_FROM} />
          <main id="main">{children}</main>
          <Footer cats={cats} />
          <CartDrawer />
          <Glow />
        </Providers>
      </body>
    </html>
  );
}
