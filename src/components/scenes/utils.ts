export type Pal = {
  dark: boolean;
  bg0: string; bg1: string; fg: string; dim: string; faint: string;
  a: string; b: string; warm: string; panel: string;
};

export type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number, t: number, p: Pal) => void;

export const palette = (dark: boolean): Pal =>
  dark
    ? { dark, bg0: "#070b22", bg1: "#1b2160", fg: "#e8ebf7", dim: "rgba(232,235,247,.55)", faint: "rgba(232,235,247,.12)", a: "#8B7CFF", b: "#4FD1E8", warm: "#ffb46b", panel: "rgba(22,29,69,.92)" }
    : { dark, bg0: "#cfd5f0", bg1: "#f8f9fe", fg: "#141838", dim: "rgba(20,24,56,.55)", faint: "rgba(20,24,56,.12)", a: "#5B4BE0", b: "#0b8fae", warm: "#e07b2a", panel: "rgba(255,255,255,.95)" };

/** Cinematic backdrop: radial light + vignette */
export function backdrop(ctx: CanvasRenderingContext2D, w: number, h: number, p: Pal, cx = 0.5, cy = 0.35) {
  const g = ctx.createRadialGradient(w * cx, h * cy, 0, w * cx, h * cy, Math.max(w, h) * 0.9);
  g.addColorStop(0, p.bg1);
  g.addColorStop(1, p.bg0);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

export function vignette(ctx: CanvasRenderingContext2D, w: number, h: number, p: Pal) {
  const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, p.dark ? "rgba(0,0,0,.55)" : "rgba(40,50,110,.18)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

export function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
export const easeInOut = (x: number) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
/** progress of value t within [a,b] */
export const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));

export function rng(seed: number) {
  // scramble small seeds so the first values are well spread
  seed = (Math.abs(Math.imul(seed + 1, 2654435761)) % 2147483646) + 1;
  for (let i = 0; i < 3; i++) seed = (seed * 16807) % 2147483647;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

export function withAlpha(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

/** Faint drifting dust particles for depth */
export function dust(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, p: Pal, count = 26, seed = 7) {
  const r = rng(seed);
  ctx.fillStyle = p.dark ? "rgba(200,210,255,.35)" : "rgba(60,70,140,.18)";
  for (let i = 0; i < count; i++) {
    const x = (r() * w + t * (6 + r() * 10)) % w;
    const y = (r() * h - t * (3 + r() * 6) + h * 10) % h;
    const s = 0.6 + r() * 1.4;
    ctx.beginPath();
    ctx.arc(x, y, s, 0, Math.PI * 2);
    ctx.fill();
  }
}
