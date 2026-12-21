import { backdrop, vignette, rng, withAlpha, rr, type Draw } from "./utils";

// Vegwings Agro: low-poly vegetables and fruit tumble in slow motion, get sliced by a light blade, and drop into a pack.
type Kind = "tomato" | "carrot" | "pepper" | "leaf" | "orange";
const kinds: Kind[] = ["tomato", "carrot", "pepper", "leaf", "orange"];

function shape(ctx: CanvasRenderingContext2D, k: Kind, s: number) {
  ctx.beginPath();
  switch (k) {
    case "tomato":
    case "orange": {
      const n = 9;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const rr2 = s * (0.92 + ((i * 37) % 7) * 0.02);
        (i ? ctx.lineTo : ctx.moveTo).call(ctx, Math.cos(a) * rr2, Math.sin(a) * rr2 * 0.9);
      }
      break;
    }
    case "carrot":
      ctx.moveTo(-s * 0.35, -s); ctx.lineTo(s * 0.35, -s); ctx.lineTo(s * 0.08, s * 1.1); ctx.lineTo(-s * 0.08, s * 1.1);
      break;
    case "pepper":
      ctx.moveTo(-s * 0.7, -s * 0.6); ctx.lineTo(s * 0.7, -s * 0.6); ctx.lineTo(s * 0.8, s * 0.3); ctx.lineTo(s * 0.3, s * 0.95); ctx.lineTo(-s * 0.3, s * 0.95); ctx.lineTo(-s * 0.8, s * 0.3);
      break;
    case "leaf":
      ctx.moveTo(0, -s); ctx.lineTo(s * 0.55, -s * 0.2); ctx.lineTo(s * 0.35, s * 0.7); ctx.lineTo(0, s); ctx.lineTo(-s * 0.35, s * 0.7); ctx.lineTo(-s * 0.55, -s * 0.2);
      break;
  }
  ctx.closePath();
}
const colorOf = (k: Kind) => ({ tomato: "#ff4d4d", carrot: "#ff8a2a", pepper: "#ffd23f", leaf: "#3ccf7a", orange: "#ffa23a" })[k];

export const agro: Draw = (ctx, w, h, t, p) => {
  backdrop(ctx, w, h, p, 0.5, 0.4);
  const blade = h * 0.5;
  const packY = h * 0.86;
  const S = Math.min(w, h) * 0.055;

  // blade of light
  const bg = ctx.createLinearGradient(0, blade - 8, 0, blade + 8);
  bg.addColorStop(0, withAlpha(p.b, 0));
  bg.addColorStop(0.5, withAlpha(p.b, 0.9));
  bg.addColorStop(1, withAlpha(p.b, 0));
  ctx.fillStyle = bg;
  ctx.fillRect(w * 0.08, blade - 8, w * 0.84, 16);
  ctx.fillStyle = p.dark ? "#ffffff" : p.b;
  ctx.fillRect(w * 0.08, blade - 0.75, w * 0.84, 1.5);

  const count = 9;
  const period = 6.5;
  for (let i = 0; i < count; i++) {
    const r = rng(100 + i);
    const k = kinds[i % kinds.length];
    const offset = (i / count) * period;
    const cyc = Math.floor((t + offset) / period);
    const u = ((t + offset) % period) / period; // 0..1 fall progress
    const rr2 = rng(100 + i + cyc * 13);
    const x = w * (0.18 + rr2() * 0.64);
    const y = -S * 2 + u * (packY + S * 2);
    const rot = r() * 6 + t * (0.4 + r() * 0.6) * (r() > 0.5 ? 1 : -1);
    const size = S * (0.8 + r() * 0.5);
    const cut = y > blade;
    const sep = cut ? Math.min(1, (y - blade) / (h * 0.15)) : 0;
    const alpha = 1 - Math.max(0, (y - packY + S) / S);
    if (alpha <= 0) continue;
    ctx.globalAlpha = Math.max(0, alpha);
    const col = colorOf(k);
    const halves = cut ? [-1, 1] : [0];
    halves.forEach((side) => {
      ctx.save();
      ctx.translate(x + side * sep * size * 0.7, y);
      ctx.rotate(rot + side * sep * 0.5);
      if (side !== 0) {
        ctx.beginPath();
        ctx.rect(side < 0 ? -size * 2 : 0, -size * 2, size * 2, size * 4);
        ctx.clip();
      }
      shape(ctx, k, size);
      const g = ctx.createLinearGradient(-size, -size, size, size);
      g.addColorStop(0, col);
      g.addColorStop(1, withAlpha(col, 0.55));
      ctx.fillStyle = g;
      ctx.fill();
      // facet highlight
      ctx.fillStyle = "rgba(255,255,255,.18)";
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(-size * 0.5, -size * 0.6); ctx.lineTo(size * 0.2, -size * 0.8);
      ctx.closePath(); ctx.fill();
      if (k === "tomato" || k === "carrot" || k === "pepper") {
        ctx.fillStyle = "#2fb36a";
        ctx.beginPath();
        const ty = k === "carrot" ? -size : -size * 0.75;
        ctx.moveTo(0, ty); ctx.lineTo(-size * 0.3, ty - size * 0.35); ctx.lineTo(0, ty - size * 0.15); ctx.lineTo(size * 0.3, ty - size * 0.35);
        ctx.closePath(); ctx.fill();
      }
      if (side !== 0) {
        ctx.fillStyle = "rgba(255,255,255,.55)";
        ctx.fillRect(-1, -size, 2, size * 2);
      }
      ctx.restore();
    });
    // flash when crossing the blade
    const near = Math.abs(y - blade);
    if (near < 14) {
      ctx.fillStyle = withAlpha(p.b, 0.5 * (1 - near / 14));
      ctx.beginPath();
      ctx.arc(x, blade, 22, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  // pack
  const pw = w * 0.5, px = w * 0.25;
  ctx.fillStyle = p.dark ? "rgba(79,209,232,.08)" : "rgba(11,143,174,.08)";
  rr(ctx, px, packY, pw, h * 0.12, 10);
  ctx.fill();
  ctx.strokeStyle = withAlpha(p.b, 0.7);
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = p.fg;
  ctx.font = `600 ${Math.max(9, S * 0.38)}px "Unbounded Variable", sans-serif`;
  ctx.textAlign = "center";
  ctx.fillText("FRESH · CUT · PACKED", w / 2, packY + h * 0.07);
  ctx.textAlign = "start";
  vignette(ctx, w, h, p);
};
