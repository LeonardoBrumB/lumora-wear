/* Checkout: the cart already lives in Wix, so this only asks Wix for a hosted checkout page and returns its address.
   Card and PayPal details are typed on the Wix page; this site never sees them. */
import { withTimeout } from "@/lib/timeout";
import { isHttps, json, sameOrigin, saveSession, sessionClient, siteOrigin } from "@/lib/wix";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "Not allowed." }, 403);
  if (process.env.NEXT_PUBLIC_CHECKOUT_ENABLED !== "1") return json({ error: "Checkout is turned off: Lumora is a portfolio concept." }, 403);
  const client = await sessionClient(false);
  if (!client) return json({ error: "Your bag is empty." }, 400);
  const origin = siteOrigin(req);
  try {
    const { checkoutId } = await withTimeout(client.currentCart.createCheckoutFromCurrentCart({ channelType: "WEB" }));
    if (!checkoutId) return json({ error: "Could not start checkout." }, 502);
    const { redirectSession } = await withTimeout(client.redirects.createRedirectSession({
      ecomCheckout: { checkoutId },
      callbacks: { postFlowUrl: `${origin}/cart`, thankYouPageUrl: `${origin}/thank-you`, cartPageUrl: `${origin}/cart` },
    }));
    await saveSession(client, isHttps(origin));
    const url = redirectSession?.fullUrl;
    if (!url || !url.startsWith("https://")) return json({ error: "Could not start checkout." }, 502);
    return json({ url });
  } catch (e) {
    console.error("checkout failed:", (e as Error)?.message);
    return json({ error: "Could not start checkout. Please check your bag and try again." }, 502);
  }
}
