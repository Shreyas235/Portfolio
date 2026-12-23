"use client";

import { useRef, useState, type FormEvent, type PointerEvent } from "react";
import { contact, profile } from "@/data/content";
import { getDb } from "@/lib/firebase";

type Status = "idle" | "sending" | "sent" | "error";
type Part = { id: number; x: number; y: number; sx: number; sy: number; tx: number; ty: number; size: number; color: string; delay: number };

const PART_COLORS = ["#ffffff", "#ffffff", "#c4b5fd", "#67e8f9", "#8b5cf6"];

const field =
  "w-full rounded-2xl border border-line/25 bg-transparent px-4 py-3 text-[0.9rem] font-normal text-ink placeholder:text-ink/70 transition-colors focus:outline-none dark:placeholder:text-white/90 focus:placeholder:text-transparent";

const label = "mb-1.5 block text-[0.85rem] font-normal text-muted";

export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const formRef = useRef<HTMLFormElement>(null);
  const rowRef = useRef<HTMLDivElement>(null); // the button's home row, which never moves
  const [ready, setReady] = useState(false); // name, email and message are filled in
  const [off, setOff] = useState({ x: 0, y: 0 });
  const [gone, setGone] = useState(false); // button is scattered into particles
  const [pop, setPop] = useState(false); // button has just re-formed
  const [parts, setParts] = useState<Part[]>([]);
  const busy = useRef(false);

  const check = () => {
    const ok = formRef.current?.checkValidity() ?? false;
    setReady(ok);
    if (ok) setOff({ x: 0, y: 0 });
  };

  // Until the form is filled in, hovering the send button blows it into particles
  // that re-form somewhere else in the contact area
  function dodge(e: PointerEvent<HTMLButtonElement>) {
    if (ready || busy.current || status === "sending" || e.pointerType !== "mouse" || !formRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const form = formRef.current;
    const f = form.getBoundingClientRect();
    const row = rowRef.current?.getBoundingClientRect();
    const area = form.parentElement?.getBoundingClientRect() ?? f;
    const left = form.parentElement?.firstElementChild?.getBoundingClientRect(); // the text and links on the left stay clear
    if (!row) return;
    const btn = e.currentTarget;
    const b = btn.getBoundingClientRect();
    const w = btn.offsetWidth;
    const h = btn.offsetHeight;
    const pad = 12;
    const L = Math.max(area.left, 0) + pad;
    const R = Math.min(area.right, window.innerWidth) - pad - w;
    const T = Math.max(area.top, 0) + pad;
    const B = Math.min(area.bottom, window.innerHeight) - pad - h;

    // Pick a spot away from the mouse, the old spot and the left-hand content
    let tx = L;
    let ty = T;
    for (let k = 0; k < 40; k++) {
      const x = L + Math.random() * Math.max(0, R - L);
      const y = T + Math.random() * Math.max(0, B - T);
      const farFromMouse = Math.hypot(x + w / 2 - e.clientX, y + h / 2 - e.clientY) > 260;
      const farFromHere = Math.hypot(x - b.left, y - b.top) > 180;
      const hitsLeft = left && x < left.right + 16 && x + w > left.left - 16 && y < left.bottom + 16 && y + h > left.top - 16;
      tx = x;
      ty = y;
      if (farFromMouse && farFromHere && !hitsLeft) break;
    }

    busy.current = true;
    const dx = tx - b.left;
    const dy = ty - b.top;
    setParts(
      Array.from({ length: 26 }, (_, n) => {
        const u = Math.random();
        const v = Math.random();
        return {
          id: n,
          x: b.left + u * w - f.left,
          y: b.top + v * h - f.top,
          sx: (Math.random() - 0.5) * 220,
          sy: (Math.random() - 0.5) * 150,
          tx: dx,
          ty: dy,
          size: 4 + Math.random() * 5,
          color: PART_COLORS[n % PART_COLORS.length],
          delay: Math.random() * 0.08,
        };
      }),
    );
    setGone(true);
    window.setTimeout(() => {
      setOff({ x: tx - row.left, y: ty - row.top });
      setGone(false);
      setParts([]);
      setPop(true);
      busy.current = false;
      window.setTimeout(() => setPop(false), 350);
    }, 750);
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
    <form ref={formRef} onSubmit={onSubmit} onInput={check} className="glass relative rounded-3xl p-6 sm:p-8" aria-label="Contact form">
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
          style={{
            transform: `translate(${off.x}px, ${off.y}px)`,
            opacity: gone ? 0 : 1,
            pointerEvents: gone ? "none" : undefined,
            transition: ready ? "transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1)" : "background-color 0.2s, color 0.2s",
          }}
          className={`btn btn-solid relative z-30 disabled:opacity-60 ${ready ? "btn-ready" : ""} ${pop ? "cf-pop" : ""}`}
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
      {parts.map((p) => (
        <i
          key={p.id}
          aria-hidden="true"
          className="cf-part"
          style={{
            left: p.x,
            top: p.y,
            width: p.size,
            height: p.size,
            background: p.color,
            animationDelay: `${p.delay}s`,
            ["--sx" as string]: `${p.sx}px`,
            ["--sy" as string]: `${p.sy}px`,
            ["--tx" as string]: `${p.tx}px`,
            ["--ty" as string]: `${p.ty}px`,
          }}
        />
      ))}
    </form>
  );
}
