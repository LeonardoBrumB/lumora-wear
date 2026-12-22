"use client";
import { useEffect, useRef, useState } from "react";

/* Hides the top bar while scrolling down and brings it back when scrolling up.
   It never hides while a menu is open (locked) or while something inside it has focus. */
export function useHideOnScroll(locked: boolean) {
  const ref = useRef<HTMLElement>(null);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY, d = y - last;
      if (Math.abs(d) < 8) return;
      last = y;
      const focused = !!ref.current && ref.current.contains(document.activeElement) && document.activeElement !== document.body;
      setHidden(d > 0 && y > 140 && !locked && !focused);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [locked]);
  return { ref, hidden: hidden && !locked };
}
