"use client";

import { useRef, useState, type FormEvent, type PointerEvent } from "react";
import { contact, profile } from "@/data/content";
import { getDb } from "@/lib/firebase";

type Status = "idle" | "sending" | "sent" | "error";

const field =
  "w-full rounded-2xl border border-line/25 bg-transparent px-4 py-3 text-[0.9rem] font-normal text-ink placeholder:text-ink/70 transition-colors focus:outline-none dark:placeholder:text-white/90 focus:placeholder:text-transparent";

const label = "mb-1.5 block text-[0.85rem] font-normal text-muted";

export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const formRef = useRef<HTMLFormElement>(null);
  const rowRef = useRef<HTMLDivElement>(null); // the button's home row, which never moves
  const [ready, setReady] = useState(false); // name, email and message are filled in
  const [off, setOff] = useState({ x: 0, y: 0 });

  const check = () => {
    const ok = formRef.current?.checkValidity() ?? false;
    setReady(ok);
    if (ok) setOff({ x: 0, y: 0 });
  };

  // Until the form is filled in, the send button slides away from the mouse
  function dodge(e: PointerEvent<HTMLButtonElement>) {
    if (ready || status === "sending" || e.pointerType !== "mouse" || !formRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const f = formRef.current.getBoundingClientRect();
    const row = rowRef.current?.getBoundingClientRect();
    if (!row) return;
    // Slides left and right only, across the whole width of the form
    const w = e.currentTarget.offsetWidth;
    const pad = 16;
    const minX = f.left + pad - row.left;
    const maxX = f.right - pad - w - row.left;
    const b = e.currentTarget.getBoundingClientRect();
    const away = b.left + b.width / 2 >= e.clientX ? 1 : -1;
    let nx = Math.min(maxX, Math.max(minX, off.x + away * 260));
    if (Math.abs(nx - off.x) < 40) nx = off.x - minX > maxX - off.x ? minX : maxX; // cornered: go to the other end
    const ny = 0;
    setOff({ x: nx, y: ny });
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    if (data.get("botcheck")) return; // honeypot: real people never fill this

    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const company = String(data.get("company") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    // Phone and company go at the top of the message so the admin inbox shows them too
    const full = [phone && `Phone: ${phone}`, company && `Company: ${company}`].filter(Boolean).join("\n");
    const fullMessage = full ? `${full}\n\n${message}` : message;

    // No Web3Forms key yet: open the visitor's email app with everything filled in
    if (!contact.web3formsKey) {
      const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
      const body = encodeURIComponent(`${fullMessage}\n\n${name}\n${email}`);
      window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
      return;
    }

    setStatus("sending");

    // Email through Web3Forms
    const sendMail = async () => {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: contact.web3formsKey,
          subject: `Portfolio enquiry from ${name}`,
          from_name: "Portfolio contact form",
          name,
          email,
          phone,
          company,
          message,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json.success === false) throw new Error(json.message || "Send failed");
    };

    // Copy in the admin inbox
    const saveCopy = async () => {
      const { addDoc, collection, serverTimestamp } = await import("firebase/firestore");
      await addDoc(collection(await getDb(), "messages"), { name, email, message: fullMessage, read: false, createdAt: serverTimestamp() });
    };

    // The message counts as sent if either one worked
    const results = await Promise.allSettled([sendMail(), saveCopy()]);
    if (results.every((r) => r.status === "rejected")) {
      setStatus("error");
      return;
    }
    form.reset();
    setReady(false);
    setOff({ x: 0, y: 0 });
    setStatus("sent");
  }

  if (status === "sent") {
    return (
      <div role="status" className="glass rounded-3xl p-8">
        <p className="display text-3xl font-semibold"><span className="grad">Thanks, message sent.</span></p>
        <p className="mt-3 text-muted">I usually reply within a day. You&apos;ll hear back at the email you gave.</p>
        <button type="button" onClick={() => setStatus("idle")} className="btn btn-ghost mt-6">Send another</button>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} onInput={check} className="glass rounded-3xl p-6 sm:p-8" aria-label="Contact form">
      <p className="font-display text-xl font-semibold"><span className="grad">Send a message</span></p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className={label}>Name</span>
          <span className="cf-box"><input name="name" required autoComplete="name" maxLength={100} className={field} placeholder="Your name" /></span>
        </label>
        <label className="block">
          <span className={label}>Email</span>
          <span className="cf-box"><input name="email" type="email" required autoComplete="email" maxLength={200} className={field} placeholder="you@company.com" /></span>
        </label>
        <label className="block">
          <span className={label}>Phone (optional)</span>
          <span className="cf-box"><input name="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={20} className={field} placeholder="+91 98765 43210" /></span>
        </label>
        <label className="block">
          <span className={label}>Company (optional)</span>
          <span className="cf-box"><input name="company" autoComplete="organization" maxLength={100} className={field} placeholder="Where you work" /></span>
        </label>
      </div>
      <label className="mt-4 block">
        <span className={label}>Message</span>
        <span className="cf-box">
          <textarea name="message" required rows={5} maxLength={5000} className={`${field} resize-y`} placeholder="Tell me about the role or project" />
        </span>
      </label>
      {/* Honeypot, hidden from people and screen readers */}
      <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      <div ref={rowRef} className="mt-6 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={status === "sending"}
          onPointerEnter={dodge}
          onPointerMove={dodge}
          style={{ transform: `translate(${off.x}px, ${off.y}px)`, transition: "transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1), background-color 0.2s, color 0.2s" }}
          className={`btn btn-solid disabled:opacity-60 ${ready ? "btn-ready" : ""}`}
        >
          {status === "sending" ? "Sending…" : "Send message"}
        </button>
        <p aria-live="polite" className="text-[0.95rem]">
          {status === "error" && (
            <span className="text-red-600 dark:text-red-400">
              Couldn&apos;t send. Please email me at{" "}
              <a href={`mailto:${profile.email}`} className="underline">{profile.email}</a>.
            </span>
          )}
        </p>
      </div>
    </form>
  );
}
