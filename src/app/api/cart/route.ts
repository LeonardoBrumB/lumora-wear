/* Cart API. The browser sends only WHICH product, WHICH option and HOW MANY. Prices, totals, stock and
   discounts are decided by Wix and sent back for display; nothing about money is ever read from the request. */
import { withTimeout } from "@/lib/timeout";
import { getProducts, type Product } from "@/lib/catalog";
import { STORES_APP_ID, isHttps, json, saveSession, sameOrigin, sessionClient } from "@/lib/wix";

export const dynamic = "force-dynamic";

export type CartLine = { id: string; productId: string; slug: string; name: string; image: string; unit: number; qty: number; options: string };
export type CartPayload = { lines: CartLine[]; count: number; subtotal: number };
const EMPTY: CartPayload = { lines: [], count: 0, subtotal: 0 };

type Txt = { translated?: string | null; original?: string | null } | null;
const t = (x?: Txt) => x?.translated ?? x?.original ?? "";
type WixCart = {
  lineItems?: {
    _id?: string | null; quantity?: number | null; price?: { amount?: string | null } | null; productName?: Txt;
    catalogReference?: { catalogItemId?: string | null; options?: Record<string, unknown> | null } | null;
    descriptionLines?: { name?: Txt; plainText?: Txt; colorInfo?: Txt }[] | null;
  }[] | null;
  subtotal?: { amount?: string | null } | null;
} | null | undefined;

async function mapCart(cart: WixCart): Promise<CartPayload> {
  const catalog = await getProducts();
  const byId = new Map(catalog.map((p) => [p.id, p]));
  const lines: CartLine[] = [];
  for (const l of cart?.lineItems ?? []) {
    const id = l._id, productId = l.catalogReference?.catalogItemId;
    if (!id || !productId) continue;
    const p = byId.get(productId);
    const chosen: Record<string, string> = {};
    for (const d of l.descriptionLines ?? []) { const k = t(d.name), v = t(d.plainText) || t(d.colorInfo); if (k && v) chosen[k] = v; }
    const vid = l.catalogReference?.options?.variantId;
    const variant = p?.variants.find((v) => v.id === vid) ?? p?.variants.find((v) => Object.keys(chosen).length > 0 && Object.entries(chosen).every(([k, val]) => v.choices[k] === val));
    // the option text comes from our own catalog when the variant is known (always the same wording as the product page)
    if (variant) for (const [k, val] of Object.entries(variant.choices)) chosen[k] = val;
    lines.push({
      id, productId, slug: p?.slug ?? "", name: t(l.productName) || p?.name || "Product",
      image: variant?.image ?? p?.images[0] ?? "", unit: Number(l.price?.amount ?? 0) || 0, qty: l.quantity ?? 1,
      options: Object.entries(chosen).map(([k, v]) => `${k}: ${v}`).join(", "),
    });
  }
  const count = lines.reduce((n, l) => n + l.qty, 0);
  const sub = Number(cart?.subtotal?.amount);
  return { lines, count, subtotal: Number.isFinite(sub) ? sub : lines.reduce((n, l) => n + l.unit * l.qty, 0) };
}

async function body(req: Request): Promise<Record<string, unknown> | null> {
  if (Number(req.headers.get("content-length") ?? 0) > 4000) return null;
  try { const b = await req.json(); return b && typeof b === "object" && !Array.isArray(b) ? (b as Record<string, unknown>) : null; } catch { return null; }
}
const qtyOf = (v: unknown, min: number) => (typeof v === "number" && Number.isInteger(v) && v >= min && v <= 20 ? v : null);
const idOf = (v: unknown) => (typeof v === "string" && /^[A-Za-z0-9_-]{1,80}$/.test(v) ? v : null);

/** Which variant did the visitor pick? Options must be real choices of this product. */
function pickVariant(p: Product, chosen: unknown) {
  if (p.variants.length === 1) return p.variants[0];
  const c = chosen && typeof chosen === "object" ? (chosen as Record<string, unknown>) : {};
  for (const o of p.options) { const v = c[o.name]; if (typeof v !== "string" || !o.choices.some((x) => x.value === v)) return null; }
  return p.variants.find((v) => p.options.every((o) => v.choices[o.name] === c[o.name])) ?? null;
}

export async function GET(req: Request) {
  const client = await sessionClient(false);
  if (!client) return json(EMPTY);
  try {
    const cart = await withTimeout(client.currentCart.getCurrentCart());
    await saveSession(client, isHttps(new URL(req.url).origin));
    return json(await mapCart(cart));
  } catch (e) {
    // a visitor with no cart yet is normal, not an error
    if (/not.?found|OWNED_CART/i.test(String((e as { message?: string })?.message ?? e) + JSON.stringify(e ?? {}).slice(0, 400))) return json(EMPTY);
    console.error("cart GET failed:", (e as Error)?.message);
    return json({ error: "Could not load your bag. Please try again." }, 502);
  }
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "Not allowed." }, 403);
  const b = await body(req);
  const productId = idOf(b?.productId), qty = qtyOf(b?.qty ?? 1, 1);
  if (!b || !productId || qty === null) return json({ error: "Invalid request." }, 400);
  const p = (await getProducts()).find((x) => x.id === productId);
  if (!p) return json({ error: "Product not found." }, 404);
  const v = pickVariant(p, b.options);
  if (!v) return json({ error: "Please choose all options." }, 400);
  if (!v.inStock) return json({ error: "That option is sold out." }, 409);

  const client = await sessionClient(true);
  if (!client) return json({ error: "Could not start a session." }, 502);
  try {
    const { cart } = await withTimeout(client.currentCart.addToCurrentCart({
      lineItems: [{ catalogReference: { appId: STORES_APP_ID, catalogItemId: p.id, options: { variantId: v.id } }, quantity: qty }],
    }));
    await saveSession(client, isHttps(new URL(req.url).origin));
    return json(await mapCart(cart));
  } catch (e) {
    console.error("cart POST failed:", (e as Error)?.message);
    return json({ error: "Could not add this item. It may be out of stock." }, 502);
  }
}

export async function PATCH(req: Request) {
  if (!sameOrigin(req)) return json({ error: "Not allowed." }, 403);
  const b = await body(req);
  const lineId = idOf(b?.lineId), quantity = qtyOf(b?.quantity, 0);
  if (!lineId || quantity === null) return json({ error: "Invalid request." }, 400);
  const client = await sessionClient(false);
  if (!client) return json(EMPTY);
  try {
    const { cart } = quantity === 0
      ? await withTimeout(client.currentCart.removeLineItemsFromCurrentCart([lineId]))
      : await withTimeout(client.currentCart.updateCurrentCartLineItemQuantity([{ _id: lineId, quantity }]));
    await saveSession(client, isHttps(new URL(req.url).origin));
    return json(await mapCart(cart));
  } catch (e) {
    console.error("cart PATCH failed:", (e as Error)?.message);
    return json({ error: "Could not update your bag." }, 502);
  }
}

/** `{ all: true }` empties the cart; `{ lineId }` removes one line. */
export async function DELETE(req: Request) {
  if (!sameOrigin(req)) return json({ error: "Not allowed." }, 403);
  const b = await body(req);
  const client = await sessionClient(false);
  if (!client) return json(EMPTY);
  try {
    if (b?.all === true) { await withTimeout(client.currentCart.deleteCurrentCart()); return json(EMPTY); }
    const lineId = idOf(b?.lineId);
    if (!lineId) return json({ error: "Invalid request." }, 400);
    const { cart } = await withTimeout(client.currentCart.removeLineItemsFromCurrentCart([lineId]));
    await saveSession(client, isHttps(new URL(req.url).origin));
    return json(await mapCart(cart));
  } catch (e) {
    console.error("cart DELETE failed:", (e as Error)?.message);
    return json({ error: "Could not update your bag." }, 502);
  }
}
