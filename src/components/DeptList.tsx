"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";

export type Dept = { slug: string; name: string; blurb: string; count: number; img: string; imgSmall: string };

/* Big serif rows. On desktop the photo of the hovered department floats after the pointer; on touch screens each row shows a small thumbnail. */
export default function DeptList({ items }: { items: Dept[] }) {
  const [active, setActive] = useState<number>(-1);
  const [hover, setHover] = useState(false);
  const pic = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0, y: 0, tx: 0, ty: 0 });

  useEffect(() => {
    if (!window.matchMedia("(hover: hover)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const move = (e: PointerEvent) => { pos.current.tx = e.clientX; pos.current.ty = e.clientY; };
    const tick = () => {
      const p = pos.current;
      p.x += (p.tx - p.x) * 0.14; p.y += (p.ty - p.y) * 0.14;
      if (pic.current) pic.current.style.transform = `translate3d(${p.x + 28}px, ${p.y - 150}px, 0) rotate(${(p.tx - p.x) * 0.04}deg)`;
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", move, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => { window.removeEventListener("pointermove", move); cancelAnimationFrame(raf); };
  }, []);

  return (
    <>
      <ul className="border-t border-line" onMouseLeave={() => { setActive(-1); setHover(false); }}>
        {items.map((d, i) => (
          <li key={d.slug} className="border-b border-line">
            <Link href={`/shop?category=${d.slug}`} onMouseEnter={() => { setActive(i); setHover(true); }} onFocus={() => setActive(i)} onBlur={() => setActive(-1)} className="group flex items-center justify-between gap-4 py-5 md:py-7">
              <span className="flex min-w-0 items-baseline gap-4 transition-transform duration-700 ease-[cubic-bezier(.2,.7,.2,1)] group-hover:translate-x-3 md:gap-6">
                <span className="font-display text-[clamp(2.8rem,9vw,8rem)] leading-[.95] transition-opacity duration-500 group-hover:italic" style={{ opacity: active === -1 || active === i ? 1 : 0.28 }}>{d.name}</span>
                <sup className="text-sm text-soft">{d.count}</sup>
              </span>
              <span className="flex shrink-0 items-center gap-5">
                <span className="hidden max-w-[14rem] text-right text-sm text-soft lg:block">{d.blurb}</span>
                <span className="plate size-16 shrink-0 md:hidden"><img src={d.imgSmall} alt="" width={64} height={64} loading="lazy" /></span>
                <Icon name="arrow" size={28} className="hidden transition duration-500 group-hover:translate-x-2 md:block" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div ref={pic} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-30 hidden motion-reduce:!hidden [@media(hover:hover)]:block">
        <div className={`pv h-[22.5rem] w-[17rem] transition duration-500 ease-[cubic-bezier(.2,.7,.2,1)] ${hover && active >= 0 ? "scale-100 opacity-100" : "scale-90 opacity-0"}`} style={{ clipPath: hover && active >= 0 ? "inset(-30px)" : "inset(12% 8% 12% 8%)" }}>
          <div className="plate relative h-full w-full">
            {items.map((d, i) => <img key={d.slug} src={d.img} alt="" width={256} height={320} loading="lazy" className={`absolute inset-0 transition-opacity duration-500 ${i === active ? "opacity-100" : "opacity-0"}`} />)}
          </div>
        </div>
      </div>
    </>
  );
}
