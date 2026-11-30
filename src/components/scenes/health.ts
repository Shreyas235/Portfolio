import { backdrop, vignette, withAlpha, dust, type Draw } from "./utils";

// Reha Diagnostics: a rotating DNA helix with a heartbeat line sweeping through it.
export const health: Draw = (ctx, w, h, t, p) => {
  backdrop(ctx, w, h, p, 0.5, 0.5);
  dust(ctx, w, h, t, p, 22, 9);
  const cy = h * 0.46;
  const amp = h * 0.2;
  const n = 34;
  const x0 = w * 0.06, span = w * 0.88;

  type Pt = { x: number; y: number; z: number; s: number };
  const strandA: Pt[] = [], strandB: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const x = x0 + (span * i) / (n - 1);
    const a = i * 0.42 + t * 1.1;
    strandA.push({ x, y: cy + Math.sin(a) * amp, z: Math.cos(a), s: i });
    strandB.push({ x, y: cy + Math.sin(a + Math.PI) * amp, z: Math.cos(a + Math.PI), s: i });
  }
  // rungs (back to front)
  for (let i = 0; i < n; i++) {
    const A = strandA[i], B = strandB[i];
    const depth = (A.z + B.z) / 2;
    ctx.strokeStyle = withAlpha(i % 2 ? p.a : p.b, 0.18 + 0.12 * (depth + 1));
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(A.x, A.y);
    ctx.lineTo(B.x, B.y);
    ctx.stroke();
  }
  const dots = [...strandA.map((q) => ({ ...q, c: p.b })), ...strandB.map((q) => ({ ...q, c: p.a }))].sort((a, b) => a.z - b.z);
  for (const d of dots) {
    const k = (d.z + 1) / 2;
    ctx.fillStyle = withAlpha(d.c, 0.35 + k * 0.65);
    ctx.shadowColor = d.c;
    ctx.shadowBlur = p.dark ? 10 * k : 0;
    ctx.beginPath();
    ctx.arc(d.x, d.y, 2 + k * Math.min(w, h) * 0.014, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.shadowBlur = 0;

  // ECG line
  const ecg = (u: number) => {
    const ph = ((u % 1) + 1) % 1;
    if (ph < 0.42) return 0;
    if (ph < 0.46) return -0.12;
    if (ph < 0.48) return 0.15;
    if (ph < 0.5) return -1;
    if (ph < 0.52) return 0.55;
    if (ph < 0.56) return 0;
    if (ph < 0.64) return -0.18 * Math.sin(((ph - 0.56) / 0.08) * Math.PI);
    return 0;
  };
  const head = (t * 0.32) % 1.25;
  const base = h * 0.82, eh = h * 0.12;
  ctx.lineWidth = 2;
  ctx.lineJoin = "round";
  const steps = 220;
  for (let i = 1; i < steps; i++) {
    const u0 = (i - 1) / steps, u1 = i / steps;
    const behind = head - u1;
    if (behind < 0 || behind > 0.6) continue;
    ctx.strokeStyle = withAlpha(p.dark ? "#ff7a8a" : "#e0365a", 1 - behind / 0.6);
    ctx.beginPath();
    ctx.moveTo(x0 + span * u0, base + ecg(u0 * 2.2) * eh);
    ctx.lineTo(x0 + span * u1, base + ecg(u1 * 2.2) * eh);
    ctx.stroke();
  }
  if (head <= 1) {
    const hx = x0 + span * head, hy = base + ecg(head * 2.2) * eh;
    ctx.fillStyle = p.dark ? "#ffd0d6" : "#e0365a";
    ctx.shadowColor = "#ff7a8a";
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(hx, hy, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  vignette(ctx, w, h, p);
};
