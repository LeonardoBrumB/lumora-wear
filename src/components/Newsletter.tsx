"use client";
import { useState } from "react";
import Icon from "./Icon";

/* No pop-up: the sign-up lives here and in the footer only. In this preview the email is not stored. */
export default function Newsletter() {
  const [done, setDone] = useState(false);
  return (
    <section id="newsletter" className="mx-auto max-w-[88rem] scroll-mt-32 px-5 pb-24 md:px-10">
      <div className="rv grid items-end gap-8 border-t border-line pt-16 md:grid-cols-2">
        <div>
          <h2 className="font-display text-4xl md:text-5xl">Be first to know</h2>
          <p className="mt-3 max-w-md text-lg text-soft">New arrivals and restocks, sent when there is something worth saying. Unsubscribe any time.</p>
        </div>
        {done ? (
          <p role="status" className="flex items-start gap-3 text-lg"><Icon name="check" className="mt-1 shrink-0 text-spark" />Thank you. <span className="text-soft">Preview mode: your email was not stored.</span></p>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); setDone(true); }} className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row">
              <label htmlFor="nl-email" className="sr-only">Email</label>
              <input id="nl-email" type="email" required className="field flex-1" placeholder="Your email" autoComplete="email" />
              <button className="btn btn-spark">Subscribe</button>
            </div>
            <label className="flex items-start gap-3 text-sm text-soft"><input type="checkbox" required className="mt-0.5 size-4 accent-[var(--spark)]" />Yes, send me the Lumora newsletter.</label>
          </form>
        )}
      </div>
    </section>
  );
}
