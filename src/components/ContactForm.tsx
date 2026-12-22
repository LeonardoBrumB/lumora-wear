"use client";
import { useState } from "react";

/* Opens the visitor's email app with the message filled in.
   A form with action="mailto:" is blocked by our Content-Security-Policy (form-action 'self'),
   so the mailto link is built here instead. Nothing is sent to or stored by this site. */
export default function ContactForm({ email }: { email: string }) {
  const [opened, setOpened] = useState(false);
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name") ?? "").trim().slice(0, 100);
    const subject = String(f.get("subject") ?? "").trim().slice(0, 150) || "Question for Lumora";
    const message = String(f.get("message") ?? "").trim().slice(0, 3000);
    const body = `${message}\n\n${name}`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setOpened(true);
  }
  return (
    <form onSubmit={submit} className="card space-y-4 p-6 md:p-8">
      <div><label htmlFor="c-name" className="mb-2 block font-semibold">Name</label><input id="c-name" name="name" required maxLength={100} className="field" autoComplete="name" /></div>
      <div><label htmlFor="c-sub" className="mb-2 block font-semibold">Subject</label><input id="c-sub" name="subject" maxLength={150} className="field" /></div>
      <div><label htmlFor="c-msg" className="mb-2 block font-semibold">Message</label><textarea id="c-msg" name="message" required maxLength={3000} rows={5} className="field !min-h-32 py-3" /></div>
      <button className="btn btn-spark w-full">Open in my email app</button>
      <p className="text-sm text-soft" role="status">
        {opened ? <>Your email app should open now. If it does not, write to <a href={`mailto:${email}`} className="text-spark underline">{email}</a>.</> : "This opens your email app with the message ready to send."}
      </p>
    </form>
  );
}
