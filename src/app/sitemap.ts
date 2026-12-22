import type { MetadataRoute } from "next";
import { CATEGORIES, countByCategory, getProducts } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";

const INFO = ["about", "contact", "help-center", "shipping-and-returns", "terms-and-conditions", "privacy-policy"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts();
  const counts = await countByCategory();
  return [
    { url: `${SITE_URL}/`, priority: 1 },
    { url: `${SITE_URL}/shop`, priority: 0.9 },
    ...CATEGORIES.filter((c) => (counts[c.slug] ?? 0) > 0).map((c) => ({ url: `${SITE_URL}/shop?category=${c.slug}`, priority: 0.8 })),
    ...products.map((p) => ({ url: `${SITE_URL}/product/${p.slug}`, priority: 0.7 })),
    ...INFO.map((s) => ({ url: `${SITE_URL}/info/${s}`, priority: 0.3 })),
  ];
}
