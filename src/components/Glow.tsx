"use client";
import { useEffect, useRef } from "react";

/* A soft pool of warm light that drifts after the pointer ("Lumora" means light). Desktop only, off with reduced motion. */
export default function Glow() {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!window.matchMedia("(hover: hover)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const p = { x: innerWidth / 2, y: innerHeight / 3, tx: innerWidth / 2, ty: innerHeight / 3 };
    let raf = 0;
    const move = (e: PointerEvent) => { p.tx = e.clientX; p.ty = e.clientY; if (el.current) el.current.style.opacity = "1"; };
    const tick = () => {
      p.x += (p.tx - p.x) * 0.06; p.y += (p.ty - p.y) * 0.06;
      if (el.current) el.current.style.transform = `translate3d(${p.x - 280}px, ${p.y - 280}px, 0)`;
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", move, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => { window.removeEventListener("pointermove", move); cancelAnimationFrame(raf); };
  }, []);
  return <div ref={el} aria-hidden="true" className="glow pointer-events-none fixed left-0 top-0 z-[35] hidden size-[35rem] rounded-full opacity-0 transition-opacity duration-1000 [@media(hover:hover)]:block" />;
}
