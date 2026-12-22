"use client";
import Icon from "./Icon";
import { useTheme } from "./Providers";

/* Sliding sun/moon switch. Sits in the top bar at every screen size. */
export default function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, toggle } = useTheme();
  const dark = theme === "dark";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark theme"
      className={"tt " + className}
      onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); toggle({ x: r.left + r.width / 2, y: r.top + r.height / 2 }); }}
    >
      <span className="tt-track" aria-hidden="true">
        <span className="tt-icons"><Icon name="sun" size={13} /><Icon name="moon" size={13} /></span>
        <span className="tt-knob"><Icon key={theme} className="icon-swap" name={dark ? "moon" : "sun"} size={14} /></span>
      </span>
    </button>
  );
}
