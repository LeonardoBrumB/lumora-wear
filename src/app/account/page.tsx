"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Icon from "@/components/Icon";
import { useAuth } from "@/components/Providers";

export default function Account() {
  const { user, ready, logout } = useAuth();
  const router = useRouter();
  useEffect(() => { if (ready && !user) router.replace("/login"); }, [ready, user, router]);
  if (!user) return <div className="mx-auto max-w-3xl px-5 py-24 text-soft md:px-8" role="status">Loading…</div>;
  return (
    <div className="mx-auto max-w-3xl px-5 py-14 md:px-8">
      <p className="eyebrow">My account</p>
      <h1 className="font-display mt-2 text-4xl md:text-5xl">Hi, {user.name.split(" ")[0]}</h1>
      <div className="card mt-10 divide-y divide-line">
        <div className="flex items-center gap-4 p-6"><span className="grid size-12 place-items-center bg-panel2 text-spark"><Icon name="user" /></span><div><p className="font-semibold">{user.name}</p><p className="text-soft">{user.email}</p></div></div>
        <div className="p-6"><h2 className="font-display text-xl">My orders</h2><p className="mt-2 text-soft">After each order you receive a confirmation email with the details and tracking.</p><Link href="/shop" className="btn btn-ghost mt-4">Keep shopping</Link></div>
        <div className="p-6"><button onClick={() => { void logout(); }} className="btn btn-ghost">Log out</button></div>
      </div>
    </div>
  );
}
