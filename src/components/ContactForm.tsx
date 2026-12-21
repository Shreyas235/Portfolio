"use client";

import { useState, type FormEvent } from "react";
import { contact, profile } from "@/data/content";
import { getDb } from "@/lib/firebase";

type Status = "idle" | "sending" | "sent" | "error";

const field =
  "mt-2 w-full rounded-2xl border border-line/20 bg-transparent px-4 py-3 text-ink placeholder:text-muted/70 transition-colors focus:border-violet focus:outline-none";

export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    if (data.get("botcheck")) return; // honeypot: real people never fill this

    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    // No Web3Forms key yet: open the visitor's email app with everything filled in
    if (!contact.web3formsKey) {
      const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
      const body = encodeURIComponent(`${message}\n\n${name}\n${email}`);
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
          message,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json.success === false) throw new Error(json.message || "Send failed");
    };

    // Copy in the admin inbox
    const saveCopy = async () => {
      const { addDoc, collection, serverTimestamp } = await import("firebase/firestore");
      await addDoc(collection(await getDb(), "messages"), { name, email, message, read: false, createdAt: serverTimestamp() });
    };

    // The message counts as sent if either one worked
    const results = await Promise.allSettled([sendMail(), saveCopy()]);
    if (results.every((r) => r.status === "rejected")) {
      setStatus("error");
      return;
    }
    form.reset();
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
    <form onSubmit={onSubmit} className="glass rounded-3xl p-6 sm:p-8" aria-label="Contact form">
      <p className="font-display text-lg font-semibold">Send a message</p>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <label className="block text-[0.95rem] text-muted">
          Name
          <input name="name" required autoComplete="name" maxLength={100} className={field} placeholder="Your name" />
        </label>
        <label className="block text-[0.95rem] text-muted">
          Email
          <input name="email" type="email" required autoComplete="email" maxLength={200} className={field} placeholder="you@company.com" />
        </label>
      </div>
      <label className="mt-5 block text-[0.95rem] text-muted">
        Message
        <textarea
          name="message"
          required
          rows={5}
          maxLength={5000}
          className={`${field} resize-y`}
          placeholder="Tell me about the role or project"
        />
      </label>
      {/* Honeypot, hidden from people and screen readers */}
      <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button type="submit" disabled={status === "sending"} className="btn btn-solid disabled:opacity-60">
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
