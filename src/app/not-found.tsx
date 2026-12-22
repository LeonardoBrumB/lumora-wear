import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-28 text-center md:px-8">
      <p className="font-display text-9xl text-spark">404</p>
      <h1 className="font-display mt-4 text-3xl md:text-4xl">We could not find this page</h1>
      <p className="mt-3 text-lg text-soft">It may have moved or sold out. The shop is a good place to start again.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3"><Link href="/" className="btn btn-ghost">Home</Link><Link href="/shop" className="btn btn-spark">Shop all clothing</Link></div>
    </div>
  );
}
