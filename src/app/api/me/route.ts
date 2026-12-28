import { withTimeout } from "@/lib/timeout";
import { isHttps, isMember, json, saveSession, sessionClient } from "@/lib/wix";

export const dynamic = "force-dynamic";

/** Who is signed in? Anonymous visitors get `null` without any call to Wix. */
export async function GET(req: Request) {
  if (!(await isMember())) return json({ user: null });
  const client = await sessionClient(false);
  if (!client) return json({ user: null });
  try {
    const { member } = await withTimeout(client.members.getCurrentMember({ fieldsets: ["FULL"] }));
    if (!member) return json({ user: null });
    const email = member.loginEmail ?? member.contact?.emails?.[0] ?? "";
    const full = [member.contact?.firstName, member.contact?.lastName].filter(Boolean).join(" ");
    const name = (member.profile?.nickname || full || email.split("@")[0] || "Member").slice(0, 80);
    await saveSession(client, isHttps(new URL(req.url).origin));
    return json({ user: { name, email: email.slice(0, 254) } });
  } catch (e) {
    console.error("me failed:", (e as Error)?.message);
    return json({ user: null });
  }
}
