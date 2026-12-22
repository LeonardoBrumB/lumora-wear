/* Starts the Wix member login. The customer types the password on the Wix page, never on this site. */
import { NextResponse } from "next/server";
import { isHttps, safeNext, saveOauth, siteOrigin, wixClient } from "@/lib/wix";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const origin = siteOrigin(req);
  const next = safeNext(new URL(req.url).searchParams.get("next"));
  try {
    const client = wixClient();
    // the state and code verifier are kept in a short-lived HttpOnly cookie and checked again on return
    const oauthData = client.auth.generateOAuthData(`${origin}/api/auth/callback`, `${origin}${next}`);
    await saveOauth(oauthData, isHttps(origin));
    const { authUrl } = await client.auth.getAuthUrl(oauthData, { responseMode: "query" });
    return NextResponse.redirect(authUrl, 302);
  } catch (e) {
    console.error("login start failed:", (e as Error)?.message);
    return NextResponse.redirect(`${origin}/login?error=1`, 302);
  }
}
