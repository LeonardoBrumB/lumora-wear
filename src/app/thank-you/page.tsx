import Link from "next/link";
import Icon from "@/components/Icon";

export const metadata = { title: "Thank you", robots: { index: false, follow: false } };

/** Wix sends the customer here after a paid order. The confirmation email comes from Wix. */
export default function ThankYou() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-24 text-center md:px-8">
      <Icon name="check" size={34} className="mx-auto text-spark" />
      <h1 className="font-display mt-6 text-5xl md:text-6xl">Thank you for your order</h1>
      <p className="mt-4 text-lg text-soft">A confirmation with your order details and tracking is on its way to your email.</p>
      <Link href="/shop" className="btn btn-spark mt-8">Keep shopping</Link>
    </div>
  );
}
