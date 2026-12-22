"use client";
import Link from "next/link";
import Icon from "@/components/Icon";
import { CheckoutButton, Lines } from "@/components/CartDrawer";
import { useCart } from "@/components/Providers";
import { money } from "@/lib/format";

export default function CartPage() {
  const { lines, subtotal, count, clear, busy } = useCart();
  return (
    <div className="mx-auto max-w-5xl px-5 py-12 md:px-8">
      <h1 className="font-display text-5xl md:text-7xl">Your bag</h1>
      {lines.length === 0 ? (
        <div className="mt-10 border border-line p-12 text-center">
          <Icon name="bag" size={40} className="mx-auto text-soft" />
          <p className="mt-4 font-display text-3xl">Your bag is empty</p>
          <p className="mt-1 text-soft">Add a few things and they will show up here.</p>
          <Link href="/shop" className="btn btn-spark mt-6">Shop all clothing</Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_22rem]">
          <div className="border-y border-line"><Lines /></div>
          <aside className="h-fit bg-panel p-6">
            <h2 className="font-display text-2xl">Order summary</h2>
            <dl className="mt-5 space-y-3">
              <div className="flex justify-between"><dt className="text-soft">Items ({count})</dt><dd>{money(subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-soft">Shipping and taxes</dt><dd className="text-soft">At checkout</dd></div>
              <div className="flex justify-between border-t border-line pt-3 text-lg"><dt>Subtotal</dt><dd className="font-display text-2xl">{money(subtotal)}</dd></div>
            </dl>
            <CheckoutButton />
            <button onClick={clear} disabled={busy} className="mt-4 w-full text-center text-sm text-soft underline hover:text-ink">Empty bag</button>
          </aside>
        </div>
      )}
    </div>
  );
}
