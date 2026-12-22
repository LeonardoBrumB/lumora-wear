import { clearSession, json, sameOrigin, sessionClient, siteOrigin } from "@/lib/wix";

export const dynamic = "force-dynamic";

/** Ends the member session here and on Wix. Returns where the browser should go next. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "Not allowed." }, 403);
  const origin = siteOrigin(req);
  let url = "/";
  try {
    const client = await sessionClient(false);
    if (client) { const r = await client.auth.logout(`${origin}/`); if (r.logoutUrl?.startsWith("https://")) url = r.logoutUrl; }
  } catch (e) { console.error("logout failed:", (e as Error)?.message); }
  await clearSession();
  return json({ url });
}
