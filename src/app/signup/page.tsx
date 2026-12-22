import AuthForm from "@/components/AuthForm";
export const metadata = { title: "Create account", robots: { index: false, follow: false } };
export default async function Signup({ searchParams }: { searchParams: Promise<{ error?: string }> }) { return <AuthForm mode="signup" failed={Boolean((await searchParams).error)} />; }
