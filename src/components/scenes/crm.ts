import { backdrop, vignette, rr, easeOut, seg, withAlpha, dust, type Draw } from "./utils";

// Windreamway CRM: a dashboard that assembles itself — KPIs count up, charts draw, rows slide in, notifications pop.
export const crm: Draw = (ctx, w, h, t, p) => {
  backdrop(ctx, w, h, p, 0.3, 0.2);
  dust(ctx, w, h, t, p, 18, 3);
  const L = 9;
  const lt = t % L;
  const fade = 1 - seg(lt, L - 0.6, L);
  const f = Math.max(9, Math.min(w, h * 1.6) * 0.024);
  ctx.globalAlpha = fade;

  // gentle camera drift
  const z = 1 + Math.sin(t * 0.25) * 0.015;
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.scale(z, z);
  ctx.translate(-w / 2, -h / 2);

  const x0 = w * 0.07, y0 = h * 0.1, pw = w * 0.86, ph = h * 0.82;
  ctx.shadowColor = p.dark ? "rgba(0,0,0,.6)" : "rgba(40,50,120,.18)";
  ctx.shadowBlur = 40;
  ctx.fillStyle = p.panel;
  rr(ctx, x0, y0, pw, ph, 14);
  ctx.fill();
  ctx.shadowBlur = 0;

  // sidebar
  const sw = pw * 0.15;
  ctx.fillStyle = withAlpha(p.a, p.dark ? 0.12 : 0.08);
  rr(ctx, x0, y0, sw, ph, 14);
  ctx.fill();
  for (let i = 0; i < 6; i++) {
    const a = easeOut(seg(lt, 0.1 + i * 0.08, 0.6 + i * 0.08));
    ctx.fillStyle = i === 1 ? p.a : p.faint;
    rr(ctx, x0 + sw * 0.18, y0 + ph * (0.14 + i * 0.1), sw * 0.64 * a, f * 0.55, 4);
    ctx.fill();
  }

  const cx = x0 + sw + pw * 0.04;
  const cw = pw - sw - pw * 0.08;

  // KPI tiles
  const kpis = [
    { l: "Members", v: (k: number) => Math.round(1284 * k).toLocaleString("en-IN") },
    { l: "Payments", v: (k: number) => "₹" + (4.2 * k).toFixed(1) + "L" },
    { l: "Chapters", v: (k: number) => String(Math.round(36 * k)) },
  ];
  const kw = (cw - pw * 0.04) / 3;
  kpis.forEach((k, i) => {
    const a = easeOut(seg(lt, 0.3 + i * 0.15, 1 + i * 0.15));
    const kx = cx + i * (kw + pw * 0.02), ky = y0 + ph * 0.07 + (1 - a) * 12;
    ctx.globalAlpha = fade * a;
    ctx.fillStyle = p.faint;
    rr(ctx, kx, ky, kw, ph * 0.17, 10);
    ctx.fill();
    ctx.fillStyle = p.dim;
    ctx.font = `${f * 0.8}px "Onest Variable", sans-serif`;
    ctx.fillText(k.l, kx + kw * 0.1, ky + ph * 0.065);
    ctx.fillStyle = p.fg;
    ctx.font = `600 ${f * 1.45}px "Unbounded Variable", sans-serif`;
    ctx.fillText(k.v(easeOut(seg(lt, 0.5, 2.4))), kx + kw * 0.1, ky + ph * 0.14);
  });
  ctx.globalAlpha = fade;

  // line chart
  const gx = cx, gy = y0 + ph * 0.3, gw = cw * 0.6, gh = ph * 0.34;
  ctx.fillStyle = p.faint;
  rr(ctx, gx, gy, gw, gh, 10);
  ctx.fill();
  const pts: [number, number][] = [];
  const N = 24;
  for (let i = 0; i <= N; i++) {
    const v = 0.25 + i / N * 0.45 + Math.sin(i * 0.9) * 0.08 + Math.sin(i * 2.3) * 0.04;
    pts.push([gx + gw * 0.06 + (gw * 0.88 * i) / N, gy + gh * 0.88 - gh * 0.72 * v]);
  }
  const pr = easeOut(seg(lt, 0.9, 3.2));
  const upto = Math.max(1, Math.floor(pr * N));
  const grad = ctx.createLinearGradient(0, gy, 0, gy + gh);
  grad.addColorStop(0, withAlpha(p.a, 0.35));
  grad.addColorStop(1, withAlpha(p.a, 0));
  ctx.beginPath();
  ctx.moveTo(pts[0][0], gy + gh * 0.9);
  for (let i = 0; i <= upto; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.lineTo(pts[upto][0], gy + gh * 0.9);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.beginPath();
  for (let i = 0; i <= upto; i++) (i ? ctx.lineTo : ctx.moveTo).call(ctx, pts[i][0], pts[i][1]);
  ctx.strokeStyle = p.a;
  ctx.lineWidth = 2.2;
  ctx.shadowColor = p.a;
  ctx.shadowBlur = p.dark ? 12 : 0;
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = p.b;
  ctx.beginPath();
  ctx.arc(pts[upto][0], pts[upto][1], 3.5, 0, Math.PI * 2);
  ctx.fill();

  // bar chart
  const bx = gx + gw + cw * 0.04, bw = cw - gw - cw * 0.04;
  ctx.fillStyle = p.faint;
  rr(ctx, bx, gy, bw, gh, 10);
  ctx.fill();
  const bars = [0.5, 0.8, 0.62, 0.92, 0.7];
  bars.forEach((v, i) => {
    const a = easeOut(seg(lt, 1.2 + i * 0.12, 2.4 + i * 0.12));
    const bh = gh * 0.72 * v * a;
    const ww = (bw * 0.7) / bars.length;
    ctx.fillStyle = i === 3 ? p.b : withAlpha(p.b, 0.4);
    rr(ctx, bx + bw * 0.15 + i * ww, gy + gh * 0.88 - bh, ww * 0.62, bh, 3);
    ctx.fill();
  });

  // table rows
  for (let i = 0; i < 4; i++) {
    const a = easeOut(seg(lt, 2 + i * 0.22, 2.8 + i * 0.22));
    const ry = y0 + ph * (0.7 + i * 0.065);
    ctx.globalAlpha = fade * a;
    ctx.save();
    ctx.translate((1 - a) * 30, 0);
    ctx.fillStyle = i % 2 ? "transparent" : p.faint;
    rr(ctx, cx, ry, cw, ph * 0.055, 6);
    ctx.fill();
    ctx.fillStyle = withAlpha(p.a, 0.8);
    ctx.beginPath();
    ctx.arc(cx + cw * 0.03, ry + ph * 0.0275, f * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = p.dim;
    rr(ctx, cx + cw * 0.07, ry + ph * 0.02, cw * (0.18 + (i % 3) * 0.04), f * 0.4, 3);
    ctx.fill();
    ctx.fillStyle = p.faint;
    rr(ctx, cx + cw * 0.42, ry + ph * 0.02, cw * 0.14, f * 0.4, 3);
    ctx.fill();
    ctx.fillStyle = i === 1 ? withAlpha(p.warm, 0.8) : withAlpha(p.b, 0.7);
    rr(ctx, cx + cw * 0.78, ry + ph * 0.014, cw * 0.14, ph * 0.028, 8);
    ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = fade;

  // notifications
  const toasts = [
    { at: 3.6, title: "Payment received", sub: "₹2,500 · Membership", c: p.b },
    { at: 5.2, title: "SMS sent", sub: "248 members notified", c: p.a },
  ];
  toasts.forEach((n, i) => {
    const a = easeOut(seg(lt, n.at, n.at + 0.6)) * (1 - seg(lt, n.at + 2.6, n.at + 3.1));
    if (a <= 0) return;
    const tw = Math.max(150, pw * 0.34), th = f * 3.4;
    const tx = x0 + pw - tw - pw * 0.03 + (1 - a) * 40;
    const ty = y0 + ph * 0.06 + i * (th + 8);
    ctx.globalAlpha = fade * a;
    ctx.shadowColor = "rgba(0,0,0,.35)";
    ctx.shadowBlur = 24;
    ctx.fillStyle = p.dark ? "#22244f" : "#ffffff";
    rr(ctx, tx, ty, tw, th, 10);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = n.c;
    ctx.beginPath();
    ctx.arc(tx + th * 0.5, ty + th / 2, th * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = p.fg;
    ctx.font = `600 ${f * 0.85}px "Onest Variable", sans-serif`;
    ctx.fillText(n.title, tx + th * 0.95, ty + th * 0.43);
    ctx.fillStyle = p.dim;
    ctx.font = `${f * 0.75}px "Onest Variable", sans-serif`;
    ctx.fillText(n.sub, tx + th * 0.95, ty + th * 0.75);
  });
  ctx.restore();
  ctx.globalAlpha = 1;
  vignette(ctx, w, h, p);
};
