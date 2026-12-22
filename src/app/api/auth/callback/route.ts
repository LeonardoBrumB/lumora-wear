/* Where Wix sends the customer back after login. The one-time code is exchanged for a member session. */
import { NextResponse } from "next/server";
import { clearOauth, isHttps, readOauth, safeNext, saveSession, siteOrigin, wixClient } from "@/lib/wix";

export const dynamic = "force-dynamic";

type OauthData = Parameters<ReturnType<typeof wixClient>["auth"]["getMemberTokens"]>[2];

export async function GET(req: Request) {
  const origin = siteOrigin(req);
  const fail = () => NextResponse.redirect(`${origin}/login?error=1`, 302);
  try {
    const oauthData = await readOauth<OauthData & { originalUri?: string }>();
    const client = wixClient();
    const { code, state, error } = client.auth.parseFromUrl(req.url, "query");
    if (error || !code || !state || !oauthData) return fail();
    const tokens = await client.auth.getMemberTokens(code, state, oauthData);
    client.auth.setTokens(tokens);
    await saveSession(client, isHttps(origin));
    await clearOauth();
    // go back to the page the customer came from, only if it is a path on this site
    let back = "/account";
    try { const u = new URL(oauthData.originalUri ?? ""); if (u.origin === origin) back = safeNext(u.pathname + u.search); } catch {}
    return NextResponse.redirect(`${origin}${back === "/" ? "/account" : back}`, 302);
  } catch (e) {
    console.error("login callback failed:", (e as Error)?.message);
    return fail();
  }
}
