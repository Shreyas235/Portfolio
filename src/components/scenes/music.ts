import { backdrop, vignette, withAlpha, dust, type Draw } from "./utils";

// Music App UI: a spinning vinyl with grooves catching the light, a tonearm, sound rings and a live equalizer.
export const music: Draw = (ctx, w, h, t, p) => {
  backdrop(ctx, w, h, p, 0.42, 0.45);
  dust(ctx, w, h, t, p, 20, 5);
  const beat = Math.pow(Math.max(0, Math.sin(t * Math.PI * 2 * 1.1)), 8);
  const cx = w * 0.42, cy = h * 0.46, R = Math.min(w, h) * 0.34;

  // sound rings
  for (let i = 0; i < 4; i++) {
    const k = ((t * 0.5 + i / 4) % 1);
    ctx.strokeStyle = withAlpha(p.a, (1 - k) * 0.35);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, R * (1.02 + k * 0.7), 0, Math.PI * 2);
    ctx.stroke();
  }

  // glow
  const g = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 1.5);
  g.addColorStop(0, withAlpha(p.a, 0.25 + beat * 0.15));
  g.addColorStop(1, withAlpha(p.a, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // record
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(t * 1.6);
  ctx.fillStyle = "#0b0d1c";
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, Math.PI * 2);
  ctx.fill();
  for (let r = R * 0.38; r < R * 0.97; r += 3) {
    ctx.strokeStyle = `rgba(255,255,255,${0.025 + ((r * 13) % 7) * 0.006})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  // light sheen
  const sheen = ctx.createConicGradient(0, 0, 0);
  sheen.addColorStop(0, "rgba(255,255,255,0)");
  sheen.addColorStop(0.08, "rgba(200,200,255,.16)");
  sheen.addColorStop(0.16, "rgba(255,255,255,0)");
  sheen.addColorStop(0.5, "rgba(255,255,255,0)");
  sheen.addColorStop(0.58, "rgba(120,220,255,.12)");
  sheen.addColorStop(0.66, "rgba(255,255,255,0)");
  ctx.rotate(-t * 1.6);
  ctx.fillStyle = sheen;
  ctx.beginPath();
  ctx.arc(0, 0, R * 0.97, 0, Math.PI * 2);
  ctx.fill();
  ctx.rotate(t * 1.6);
  // label
  const lg = ctx.createLinearGradient(-R * 0.3, -R * 0.3, R * 0.3, R * 0.3);
  lg.addColorStop(0, p.a);
  lg.addColorStop(1, p.b);
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.arc(0, 0, R * 0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.85)";
  ctx.fillRect(-R * 0.16, -R * 0.03, R * 0.32, R * 0.025);
  ctx.fillRect(-R * 0.1, R * 0.03, R * 0.2, R * 0.02);
  ctx.fillStyle = "#0b0d1c";
  ctx.beginPath();
  ctx.arc(0, 0, R * 0.03, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // tonearm
  const ax = cx + R * 1.12, ay = cy - R * 0.85;
  const ang = 2.05 + Math.sin(t * 0.7) * 0.015;
  ctx.strokeStyle = p.dark ? "#c9cde3" : "#5a6080";
  ctx.lineWidth = Math.max(2, R * 0.03);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  const ex = ax + Math.cos(ang) * R * 1.05, ey = ay + Math.sin(ang) * R * 1.05;
  ctx.lineTo(ex, ey);
  ctx.stroke();
  ctx.fillStyle = p.dark ? "#e8ebf7" : "#3a3f60";
  ctx.beginPath();
  ctx.arc(ax, ay, R * 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(ex - R * 0.05, ey - R * 0.03, R * 0.1, R * 0.08);

  // equalizer
  const bars = 28;
  const ex0 = w * 0.08, ew = w * 0.84, base = h * 0.94;
  for (let i = 0; i < bars; i++) {
    const v = 0.2 + 0.5 * Math.abs(Math.sin(t * 2.4 + i * 0.55)) * (0.6 + 0.4 * Math.sin(t * 1.3 + i)) + beat * 0.3 * Math.exp(-Math.pow((i - bars / 2) / 6, 2));
    const bw = ew / bars;
    const bh = h * 0.13 * v;
    const grad = ctx.createLinearGradient(0, base - bh, 0, base);
    grad.addColorStop(0, p.b);
    grad.addColorStop(1, withAlpha(p.a, 0.4));
    ctx.fillStyle = grad;
    ctx.fillRect(ex0 + i * bw + bw * 0.2, base - bh, bw * 0.6, bh);
  }
  vignette(ctx, w, h, p);
};
