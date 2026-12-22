import { notFound } from "next/navigation";
import type { Metadata } from "next";
import pages from "@/data/pages.json";
import ContactForm from "@/components/ContactForm";
import { CONTACT_EMAIL } from "@/lib/site";

// Page text lives in src/data/pages.json. The policy pages are drafts: the store owner must confirm them before launch.
const data = pages as Record<string, string[]>;
const TITLES: Record<string, string> = { "privacy-policy": "Privacy Policy", contact: "Contact", "shipping-and-returns": "Shipping & Returns", "terms-and-conditions": "Terms & Conditions", about: "About Lumora", "help-center": "Help Center" };
const EMAIL = CONTACT_EMAIL;

export function generateStaticParams() { return Object.keys(TITLES).map((slug) => ({ slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> { return { title: TITLES[(await params).slug] }; }

type Block = { t: "h2" | "p" | "li"; s: string };
function blocks(lines: string[]): Block[] {
  const out: Block[] = [];
  lines.slice(1).forEach((l, i, a) => {
    const next = a[i + 1] ?? "";
    const short = l.length < 80 && !/[.:!?]$/.test(l);
    if (/^\d+\.\s/.test(l) || (short && next.length > 70)) out.push({ t: "h2", s: l });
    else if (short) out.push({ t: "li", s: l });
    else out.push({ t: "p", s: l });
  });
  return out;
}

function Contact() {
  return (
    <div className="mt-10 grid gap-8 md:grid-cols-2">
      <div className="bg-panel p-6 md:p-8">
        <h2 className="font-display text-2xl">Email us</h2>
        <p className="mt-2 text-soft">Need help with an order, product or anything else? Send us a message and we will get back to you as soon as possible.</p>
        <a href={`mailto:${EMAIL}`} className="btn btn-spark mt-6 !tracking-normal !normal-case">{EMAIL}</a>
      </div>
      <ContactForm email={EMAIL} />
    </div>
  );
}

export default async function Info({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const lines = data[slug];
  if (!lines || !TITLES[slug]) notFound();
  const bl = blocks(lines);
  return (
    <div className="mx-auto max-w-3xl px-5 py-14 md:px-8 md:py-20">
      <h1 className="font-display text-5xl md:text-7xl">{TITLES[slug]}</h1>
      {slug === "contact" ? <Contact /> : (
        <div className="mt-10 space-y-4 leading-relaxed text-soft">
          {bl.map((b, i) =>
            b.t === "h2" ? <h2 key={i} className="font-display !mt-10 text-3xl text-ink">{b.s}</h2>
            : b.t === "li" ? <p key={i} className="!mt-2 flex gap-3"><span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-spark" />{b.s}</p>
            : <p key={i}>{b.s}</p>)}
        </div>
      )}
    </div>
  );
}
