import Link from "next/link";
import { Logo } from "./Header";
import { CONTACT_EMAIL } from "@/lib/site";

const link = "inline-block py-1.5 text-soft transition hover:text-ink";

export default function Footer({ cats }: { cats: { slug: string; name: string }[] }) {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-[88rem] gap-12 px-5 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-10">
        <div>
          <Logo />
          <p className="mt-5 max-w-xs text-soft">Everyday clothing, considered. Shipped across the United States.</p>
        </div>
        <nav aria-label="Shop"><h2 className="mb-3 font-display text-xl">Shop</h2>
          <ul>
            <li><Link className={link} href="/shop">All clothing</Link></li>
            {cats.slice(0, 5).map((c) => <li key={c.slug}><Link className={link} href={`/shop?category=${c.slug}`}>{c.name}</Link></li>)}
          </ul></nav>
        <nav aria-label="Help"><h2 className="mb-3 font-display text-xl">Help</h2>
          <ul>
            <li><Link className={link} href="/info/contact">Contact us</Link></li>
            <li><Link className={link} href="/info/help-center">Help center</Link></li>
            <li><Link className={link} href="/info/shipping-and-returns">Shipping &amp; returns</Link></li>
            <li><a className={link} href={`mailto:${CONTACT_EMAIL}?subject=Feedback`}>Send feedback</a></li>
          </ul></nav>
        <nav aria-label="Company"><h2 className="mb-3 font-display text-xl">Lumora</h2>
          <ul>
            <li><Link className={link} href="/info/about">About</Link></li>
            <li><Link className={link} href="/info/terms-and-conditions">Terms &amp; conditions</Link></li>
            <li><Link className={link} href="/info/privacy-policy">Privacy policy</Link></li>
          </ul></nav>
      </div>
      <div aria-hidden="true" className="footer-word-wrap"><p className="footer-word font-display">Lumora</p></div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-[88rem] px-5 py-6 text-sm text-soft md:px-10">© 2026 Lumora. All rights reserved.</p>
      </div>
    </footer>
  );
}
