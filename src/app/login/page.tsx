import AuthForm from "@/components/AuthForm";
export const metadata = { title: "Log in", robots: { index: false, follow: false } };
export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) { return <AuthForm mode="login" failed={Boolean((await searchParams).error)} />; }
