import Link from "next/link";
import Icon from "./Icon";

/* Log in and create account use the secure Wix member page. The customer types the password there, so this site
   never sees, stores or sends one. (Plain <a>, not <Link>: the browser must make a full request to the API.) */
export default function AuthForm({ mode, failed = false }: { mode: "login" | "signup"; failed?: boolean }) {
  const signup = mode === "signup";
  return (
    <div className="mx-auto grid max-w-5xl gap-10 px-5 py-14 md:grid-cols-2 md:px-8 md:py-20">
      <div>
        <p className="eyebrow">{signup ? "Create account" : "Welcome back"}</p>
        <h1 className="font-display mt-3 text-5xl leading-tight md:text-6xl">{signup ? "Join Lumora" : "Log in"}</h1>
        <p className="mt-4 max-w-sm text-lg text-soft">{signup ? "Save your details, track orders and check out faster." : "Pick up where you left off: orders and saved details."}</p>
      </div>
      <div className="card space-y-5 p-6 md:p-8">
        {failed && <p role="alert" className="font-semibold text-[color:var(--danger)]">We could not sign you in. Please try again.</p>}
        <a href="/api/auth/login?next=/account" className="btn btn-spark w-full"><Icon name="shield" size={18} />{signup ? "Create account" : "Log in"}</a>
        <p className="text-center text-sm text-soft">Use Google, Facebook or email on the next secure screen.</p>
        <p className="text-center text-xs text-soft"><Link href="/info/privacy-policy" className="underline hover:text-spark">Privacy</Link> · <Link href="/info/terms-and-conditions" className="underline hover:text-spark">Terms</Link></p>
        <p className="text-center text-soft">{signup ? <>Already have an account? <Link href="/login" className="font-semibold text-spark">Log in</Link></> : <>New here? <Link href="/signup" className="font-semibold text-spark">Create an account</Link></>}</p>
      </div>
    </div>
  );
}
