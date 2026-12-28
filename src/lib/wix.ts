/* Server-only Wix connection. Never import this file from a "use client" component.
   - The client ID is public by design (Wix OAuth for headless needs no secret), so it can live in code.
   - The visitor/member session is a Wix refresh token kept in an HttpOnly cookie: the browser JavaScript
     can never read it, and no price, total or discount is ever accepted from the browser. */
import { withTimeout } from "./timeout";
import { cookies } from "next/headers";
import { createClient, OAuthStrategy, type Tokens } from "@wix/sdk";
import { collections, products } from "@wix/stores";
import { currentCart } from "@wix/ecom";
import { redirects } from "@wix/redirects";
import { members } from "@wix/members";
import { SITE_URL } from "./site";

export const CLIENT_ID = process.env.WIX_CLIENT_ID ?? "15796823-efae-4f5c-a8b2-bfaa679c34e7";
/** Wix Stores app id for the V3 catalog (this store uses it): identifies a catalog item inside a cart line.
    A V3 line is "product id + variant id"; the older V1 way (option names) silently adds nothing. */
export const STORES_APP_ID = "215238eb-22a5-4c36-9e7b-e7c08025e04e";

export const SESSION_COOKIE = "lm_wix";
export const OAUTH_COOKIE = "lm_oauth";

export function wixClient(tokens?: Tokens) {
  return createClient({
    modules: { products, collections, currentCart, redirects, members },
    auth: OAuthStrategy({ clientId: CLIENT_ID, tokens }),
  });
}
export type WixClient = ReturnType<typeof wixClient>;

type Refresh = Tokens["refreshToken"];
const enc = (o: unknown) => Buffer.from(JSON.stringify(o)).toString("base64url");
const dec = <T,>(s: string | undefined): T | null => { try { return s ? (JSON.parse(Buffer.from(s, "base64url").toString()) as T) : null; } catch { return null; } };

/** Read the refresh token from the cookie. Returns null when there is none or it looks wrong. */
export async function readRefresh(): Promise<Refresh | null> {
  const raw = (await cookies()).get(SESSION_COOKIE)?.value;
  const r = dec<Refresh>(raw);
  return r && typeof r.value === "string" && r.value.length > 10 && r.value.length < 3500 ? r : null;
}

/** True when the cookie belongs to a signed-in Wix member (and not just an anonymous visitor). */
export async function isMember() { return (await readRefresh())?.role === "member"; }

/** A client for the current browser session. With `create`, an anonymous visitor session is started if there is none. */
export async function sessionClient(create = false): Promise<WixClient | null> {
  const refresh = await readRefresh();
  if (refresh) return wixClient({ accessToken: { value: "", expiresAt: 0 }, refreshToken: refresh });
  if (!create) return null;
  const client = wixClient();
  client.auth.setTokens(await withTimeout(client.auth.generateVisitorTokens()));
  return client;
}

/** Cookie options shared by the session and the short-lived login state. */
const base = (secure: boolean) => ({ httpOnly: true, sameSite: "lax" as const, secure, path: "/" });
export const isHttps = (origin: string) => origin.startsWith("https://");

export async function saveSession(client: WixClient, secure: boolean) {
  const t = client.auth.getTokens();
  if (!t.refreshToken?.value) return;
  (await cookies()).set(SESSION_COOKIE, enc(t.refreshToken), { ...base(secure), maxAge: 60 * 60 * 24 * 30 });
}
export async function clearSession() { (await cookies()).delete(SESSION_COOKIE); }

export async function saveOauth(data: unknown, secure: boolean) { (await cookies()).set(OAUTH_COOKIE, enc(data), { ...base(secure), maxAge: 600 }); }
export async function readOauth<T>() { return dec<T>((await cookies()).get(OAUTH_COOKIE)?.value); }
export async function clearOauth() { (await cookies()).delete(OAUTH_COOKIE); }

/* ---------- request safety ---------- */
const ALLOWED_ORIGINS = new Set([SITE_URL, ...(process.env.VERCEL ? [] : ["http://localhost:3800"])]);

/** The public address of this site for this request, only if it is one we know. Wix redirects only go to addresses listed in the Wix dashboard. */
export function siteOrigin(req: Request) {
  const o = new URL(req.url).origin;
  return ALLOWED_ORIGINS.has(o) ? o : SITE_URL;
}

/** Changing requests must come from this site's own pages (blocks other sites from using the visitor's cookie). */
export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  return origin === new URL(req.url).origin || ALLOWED_ORIGINS.has(origin);
}

/** Only a relative path of this site is accepted as a return address. */
export function safeNext(v: string | null | undefined) {
  return v && /^\/(?![/\\])[A-Za-z0-9\-._~!$&'()*+,;=:@%/?#]{0,300}$/.test(v) ? v : "/";
}

export const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
