/* Site-wide settings.
   While this storefront is a preview, search engines are kept out. At launch set NEXT_PUBLIC_SITE_URL to the real
   domain and NEXT_PUBLIC_INDEXABLE=1. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3800").replace(/\/$/, "");
export const INDEXABLE = process.env.NEXT_PUBLIC_INDEXABLE === "1";
export const SITE_NAME = "Lumora";
export const SITE_DESC = "Women's and men's everyday clothing: knitwear, tops, bottoms and activewear, shipped across the United States.";
/** Contact e-mail shown on the site. Set NEXT_PUBLIC_CONTACT_EMAIL with the store's real address before launch. */
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "lumora.store.sup@gmail.com";
/** Free-shipping threshold in USD. Leave unset to hide the progress bar; set it only to the store's real rule. */
export const FREE_SHIPPING_FROM = Number(process.env.NEXT_PUBLIC_FREE_SHIPPING_FROM) || 0;
/** Checkout is OFF unless NEXT_PUBLIC_CHECKOUT_ENABLED=1. While off this is a portfolio concept: products and bag work, nothing can be bought. */
export const CHECKOUT_ENABLED = process.env.NEXT_PUBLIC_CHECKOUT_ENABLED === "1";
