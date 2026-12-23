"use client";

import { useLayoutEffect, useRef, useState, type FormEvent, type MouseEvent, type PointerEvent } from "react";
import { contact, profile } from "@/data/content";
import { getDb } from "@/lib/firebase";

type Status = "idle" | "sending" | "sent" | "error";
type Part = { id: number; x: number; y: number; sx: number; sy: number; tx: number; ty: number; size: number; color: string; delay: number };

const PART_COLORS = ["#ffffff", "#ffffff", "#c4b5fd", "#67e8f9", "#8b5cf6"];

// Black-hole send animation: where the button is, and which stage we are in
type Fx = { x: number; y: number; w: number; h: number; phase: "sink" | "back" | "burst" };
type Bit = { id: number; bx: number; by: number; size: number; color: string; delay: number };

function BlackHole({ mini }: { mini?: boolean }) {
  return (
    <span className={`bh ${mini ? "bh-mini" : ""}`}>
      <span className="bh-halo" />
      <span className="bh-lens" />
      <span className="bh-disk bh-disk-back" />
      <span className="bh-horizon" />
      <span className="bh-disk bh-disk-front" />
    </span>
  );
}

const sleep = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Keyframes that spiral an element into the point (cx, cy), shrinking and fading as it goes. */
function spiralFrames(el: HTMLElement, cx: number, cy: number): Keyframe[] {
  const r = el.getBoundingClientRect();
  const sx = r.left + r.width / 2;
  const sy = r.top + r.height / 2;
  const vx = sx - cx;
  const vy = sy - cy;
  const N = 28;
  return Array.from({ length: N + 1 }, (_, i) => {
    const u = i / N;
    const k = Math.pow(u, 2.2); // starts slowly, then is pulled in faster and faster
    const a = k * Math.PI * 2.6;
    const scale = 1 - k;
    const px = cx + (vx * Math.cos(a) - vy * Math.sin(a)) * scale;
    const py = cy + (vx * Math.sin(a) + vy * Math.cos(a)) * scale;
    // Stretched along its length and blurred as it nears the centre, like matter falling in
    const sc = Math.max(0.04, scale);
    return {
      offset: u,
      transform: `translate(${px - sx}px, ${py - sy}px) rotate(${a}rad) scale(${sc * (1 + k * 1.7)}, ${sc * (1 - k * 0.4)})`,
      opacity: u < 0.72 ? 1 : Math.max(0, 1 - (u - 0.72) / 0.28),
      filter: `blur(${(k * 3.5).toFixed(2)}px) brightness(${(1 + k * 0.9).toFixed(2)})`,
    };
  });
}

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
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const sinkAnims = useRef<Animation[]>([]);
  const [fx, setFx] = useState<Fx | null>(null);
  const [bits, setBits] = useState<Bit[]>([]);
  const emerge = useRef<{ x: number; y: number } | null>(null);
  const [hold, setHold] = useState(0); // keeps the card the same height as the form it replaces

  // After "Send another", the new form spirals out of the point the card collapsed into
  useLayoutEffect(() => {
    if (status !== "idle" || !emerge.current || !wrapRef.current) return;
    const { x, y } = emerge.current;
    emerge.current = null;
    wrapRef.current.querySelectorAll<HTMLElement>("[data-sink], [data-emerge]").forEach((el, i) => {
      const frames = spiralFrames(el, x, y)
        .map((f) => ({ ...f, offset: 1 - (f.offset as number) }))
        .reverse();
      el.animate(frames, { duration: 900, delay: i * 50, easing: "linear", fill: "backwards" });
    });
  }, [status]);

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
    const grid = wrapRef.current?.parentElement;
    const area = grid?.getBoundingClientRect() ?? f;
    const left = grid?.firstElementChild?.getBoundingClientRect(); // the text and links on the left stay clear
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
    const network = Promise.allSettled([sendMail(), saveCopy()]).then((results) => !results.every((r) => r.status === "rejected"));
    const animate = !reducedMotion();
    const sunk = animate ? playSink() : Promise.resolve();

    const [ok] = await Promise.all([network, sunk]);
    if (!ok) {
      sinkAnims.current.forEach((a) => a.cancel());
      sinkAnims.current = [];
      setFx(null);
      setStatus("error");
      return;
    }
    form.reset();
    setReady(false);
    setOff({ x: 0, y: 0 });
    if (animate) {
      setBits(
        Array.from({ length: 40 }, (_, n) => {
          const ang = (n / 40) * Math.PI * 2 + Math.random() * 0.3;
          const dist = 110 + Math.random() * 230;
          return {
            id: n,
            bx: Math.cos(ang) * dist,
            by: Math.sin(ang) * dist * 0.75,
            size: 4 + Math.random() * 6,
            color: PART_COLORS[n % PART_COLORS.length],
            delay: Math.random() * 0.06,
          };
        }),
      );
      setFx((f) => (f ? { ...f, phase: "burst" } : f));
    }
    setStatus("sent");
    if (animate) {
      await sleep(1300);
      setFx(null);
      setBits([]);
    }
  }

  /** "Send another": the thank-you card is pulled into a point, then the form blows back out of it. */
  async function again(e: MouseEvent<HTMLButtonElement>) {
    const wrap = wrapRef.current;
    if (!wrap || fx) return;
    if (reducedMotion()) {
      setStatus("idle");
      setHold(0);
      return;
    }
    const w = wrap.getBoundingClientRect();
    const b = e.currentTarget.getBoundingClientRect();
    const cx = b.left + b.width / 2;
    const cy = b.top + b.height / 2;
    const at = { x: cx - w.left, y: cy - w.top };
    setFx({ ...at, w: 0, h: 0, phase: "back" });
    Array.from(wrap.querySelectorAll<HTMLElement>("[data-out]")).forEach((el, i) =>
      el.animate(spiralFrames(el, cx, cy), { duration: 650, delay: 120 + i * 45, easing: "linear", fill: "forwards" }),
    );
    await sleep(1000);
    emerge.current = { x: cx, y: cy };
    setBits(
      Array.from({ length: 28 }, (_, n) => {
        const ang = (n / 28) * Math.PI * 2 + Math.random() * 0.3;
        const dist = 90 + Math.random() * 190;
        return { id: n, bx: Math.cos(ang) * dist, by: Math.sin(ang) * dist * 0.75, size: 4 + Math.random() * 5, color: PART_COLORS[n % PART_COLORS.length], delay: Math.random() * 0.05 };
      }),
    );
    setFx({ ...at, w: 0, h: 0, phase: "burst" });
    setStatus("idle");
    setHold(0);
    await sleep(1100);
    setFx(null);
    setBits([]);
  }

  /** Everything in the form spirals into the send button, which collapses to a dot. Resolves when the dot is ready. */
  async function playSink() {
    const wrap = wrapRef.current;
    const btn = btnRef.current;
    if (!wrap || !btn) return;
    const w = wrap.getBoundingClientRect();
    const b = btn.getBoundingClientRect();
    const cx = b.left + b.width / 2;
    const cy = b.top + b.height / 2;
    setHold(w.height);
    setFx({ x: cx - w.left, y: cy - w.top, w: b.width, h: b.height, phase: "sink" });
    const targets = Array.from(wrap.querySelectorAll<HTMLElement>("[data-sink]"));
    sinkAnims.current = targets.map((el, i) =>
      el.animate(spiralFrames(el, cx, cy), { duration: 1000, delay: 260 + i * 45, easing: "linear", fill: "forwards" }),
    );
    await sleep(1900);
  }

  const sentCard = (
    <div
      role="status"
      className={`glass flex flex-col items-center justify-center rounded-3xl p-8 text-center ${fx?.phase === "burst" ? "cf-reveal" : ""}`}
      style={{ minHeight: hold || undefined, ["--ox" as string]: `${fx?.x ?? 0}px`, ["--oy" as string]: `${fx?.y ?? 0}px` }}
    >
      <span data-out className="cf-rise grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-violet to-cyan shadow-[0_0_36px_rgb(var(--violet)/0.5)]" style={{ animationDelay: "0.25s" }} aria-hidden="true">
        <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path className="cf-check" d="m5 12.5 4.5 4.5L19 7.5" />
        </svg>
      </span>
      <p data-out className="cf-rise display mt-6 text-3xl font-semibold sm:text-4xl" style={{ animationDelay: "0.4s" }}><span className="grad">Thanks, message sent.</span></p>
      <p data-out className="cf-rise mt-3 max-w-sm text-muted" style={{ animationDelay: "0.55s" }}>I usually reply within a day. You&apos;ll hear back at the email you gave.</p>
      <button type="button" data-out onClick={again} className="cf-rise btn btn-ghost mt-6" style={{ animationDelay: "0.7s" }}>Send another</button>
    </div>
  );

  const overlay = fx && (
    <div className="pointer-events-none absolute inset-0 z-40" aria-hidden="true" style={{ ["--x" as string]: `${fx.x}px`, ["--y" as string]: `${fx.y}px`, ["--w" as string]: `${fx.w}px`, ["--h" as string]: `${fx.h}px` }}>
      {fx.phase === "sink" ? (
        <>
          <BlackHole />
          <span className="cf-core" />
        </>
      ) : fx.phase === "back" ? (
        <BlackHole mini />
      ) : (
        <>
          <span className="cf-core cf-core-burst" />
          <span className="cf-shock" />
          <span className="cf-shock" style={{ animationDelay: "0.12s", borderColor: "rgb(var(--violet))" }} />
          {bits.map((b) => (
            <i key={b.id} className="cf-bit" style={{ width: b.size, height: b.size, background: b.color, animationDelay: `${b.delay}s`, ["--bx" as string]: `${b.bx}px`, ["--by" as string]: `${b.by}px` }} />
          ))}
        </>
      )}
    </div>
  );

  const formEl = (
    <form ref={formRef} onSubmit={onSubmit} onInput={check} className={`glass relative rounded-3xl p-6 sm:p-8 ${fx ? "pointer-events-none" : ""}`} aria-label="Contact form" aria-busy={status === "sending"}>
      <p data-sink className="font-display text-xl font-semibold"><span className="grad">Send a message</span></p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label data-sink className="block">
          <span className={label}>Name</span>
          <span className="cf-box"><input name="name" required autoComplete="name" maxLength={100} className={field} placeholder="Your name" /></span>
        </label>
        <label data-sink className="block">
          <span className={label}>Email</span>
          <span className="cf-box"><input name="email" type="email" required autoComplete="email" maxLength={200} className={field} placeholder="you@company.com" /></span>
        </label>
        <label data-sink className="block">
          <span className={label}>Phone (optional)</span>
          <span className="cf-box"><input name="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={20} className={field} placeholder="+91 98765 43210" /></span>
        </label>
        <label data-sink className="block">
          <span className={label}>Company (optional)</span>
          <span className="cf-box"><input name="company" autoComplete="organization" maxLength={100} className={field} placeholder="Where you work" /></span>
        </label>
      </div>
      <label data-sink className="mt-4 block">
        <span className={label}>Message</span>
        <span className="cf-box">
          <textarea name="message" required rows={5} maxLength={5000} className={`${field} resize-y`} placeholder="Tell me about the role or project" />
        </span>
      </label>
      {/* Honeypot, hidden from people and screen readers */}
      <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      <div ref={rowRef} data-emerge className="mt-6 flex flex-wrap items-center gap-4">
        <button
          ref={btnRef}
          type="submit"
          disabled={status === "sending"}
          onPointerEnter={dodge}
          style={{
            transform: `translate(${off.x}px, ${off.y}px)`,
            opacity: gone ? 0 : 1,
            pointerEvents: gone ? "none" : undefined,
            transition: ready ? "transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1)" : "background-color 0.2s, color 0.2s",
          }}
          className={`btn btn-solid relative z-30 disabled:opacity-60 ${ready ? "btn-ready" : ""} ${pop ? "cf-pop" : ""} ${fx?.phase === "sink" ? "cf-btn-out" : ""}`}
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

  return (
    <div ref={wrapRef} className="relative">
      {status === "sent" ? sentCard : formEl}
      {overlay}
    </div>
  );
}
