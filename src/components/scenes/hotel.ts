import { vignette, rr, rng, seg, withAlpha, type Draw } from "./utils";

// Nityotsava Residency: a hotel at dusk — windows light up one by one, string lights glow over the restaurant.
export const hotel: Draw = (ctx, w, h, t, p) => {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  if (p.dark) {
    sky.addColorStop(0, "#0a0f33");
    sky.addColorStop(0.55, "#3a2a6b");
    sky.addColorStop(0.8, "#c46a5a");
    sky.addColorStop(1, "#f2a65a");
  } else {
    sky.addColorStop(0, "#9fb4ff");
    sky.addColorStop(0.6, "#d9c8ff");
    sky.addColorStop(0.85, "#ffd2b0");
    sky.addColorStop(1, "#ffe6c9");
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  const r = rng(21);
  if (p.dark) {
    for (let i = 0; i < 50; i++) {
      const x = r() * w, y = r() * h * 0.5, tw = 0.4 + 0.6 * Math.abs(Math.sin(t * (0.5 + r()) + i));
      ctx.fillStyle = `rgba(255,255,255,${0.5 * tw})`;
      ctx.fillRect(x, y, 1.4, 1.4);
    }
  }
  // moon
  const mx = w * 0.78, my = h * 0.2, mr = Math.min(w, h) * 0.06;
  const mg = ctx.createRadialGradient(mx, my, mr * 0.5, mx, my, mr * 4);
  mg.addColorStop(0, p.dark ? "rgba(255,240,210,.35)" : "rgba(255,255,255,.6)");
  mg.addColorStop(1, "rgba(255,240,210,0)");
  ctx.fillStyle = mg;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = p.dark ? "#fff3d6" : "#ffffff";
  ctx.beginPath();
  ctx.arc(mx, my, mr, 0, Math.PI * 2);
  ctx.fill();

  const drift = Math.sin(t * 0.15);
  // hills
  ctx.fillStyle = p.dark ? "#1c1840" : "#b7a9e6";
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let x = 0; x <= w; x += w / 40) ctx.lineTo(x, h * 0.72 + Math.sin(x * 0.012 + 1 + drift * 0.2) * h * 0.04 - Math.sin(x * 0.004) * h * 0.05);
  ctx.lineTo(w, h);
  ctx.fill();

  // building
  const ox = drift * w * 0.015;
  const bx = w * 0.3 + ox, bw = w * 0.34, by = h * 0.3, bh = h * 0.58;
  ctx.fillStyle = p.dark ? "#121735" : "#4b4f7a";
  ctx.fillRect(bx, by, bw, bh);
  ctx.fillStyle = p.dark ? "#1b2150" : "#5d628f";
  ctx.fillRect(bx - bw * 0.04, by - h * 0.025, bw * 1.08, h * 0.03);
  // sign
  ctx.fillStyle = withAlpha(p.dark ? "#ffcf86" : "#fff4dc", 0.9);
  rr(ctx, bx + bw * 0.25, by + h * 0.02, bw * 0.5, h * 0.035, 3);
  ctx.fill();

  const cols = 7, rows = 7;
  const cyc = 12, lt = t % cyc;
  const order = rng(5);
  for (let rI = 0; rI < rows; rI++) {
    for (let c = 0; c < cols; c++) {
      const at = order() * 6;
      const on = seg(lt, at, at + 0.4) * (1 - seg(lt, cyc - 1.2, cyc));
      const always = order() < 0.18 ? 1 : 0;
      const lv = Math.max(on, always * 0.9);
      const wx = bx + bw * 0.08 + c * (bw * 0.84) / cols, wy = by + h * 0.085 + rI * (bh * 0.68) / rows;
      const ww = (bw * 0.84) / cols * 0.62, wh = (bh * 0.68) / rows * 0.6;
      ctx.fillStyle = lv > 0.05 ? `rgba(255,${190 + 30 * lv | 0},${110 + 40 * lv | 0},${0.25 + 0.75 * lv})` : (p.dark ? "#0b0f26" : "#3a3e66");
      ctx.fillRect(wx, wy, ww, wh);
      if (lv > 0.5 && p.dark) {
        ctx.fillStyle = `rgba(255,200,120,${0.12 * lv})`;
        ctx.fillRect(wx - ww * 0.4, wy - wh * 0.4, ww * 1.8, wh * 1.8);
      }
    }
  }
  // restaurant wing
  const rx = bx + bw * 0.98, rw = w * 0.24, ry = h * 0.7, rh = h * 0.18;
  ctx.fillStyle = p.dark ? "#161b40" : "#555a88";
  ctx.fillRect(rx, ry, rw, rh);
  const glow = ctx.createLinearGradient(0, ry + rh * 0.3, 0, ry + rh);
  glow.addColorStop(0, "rgba(255,190,110,.95)");
  glow.addColorStop(1, "rgba(255,140,80,.7)");
  ctx.fillStyle = glow;
  ctx.fillRect(rx + rw * 0.06, ry + rh * 0.32, rw * 0.88, rh * 0.5);
  // string lights
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    const lx = rx - rw * 0.1 + u * rw * 1.15;
    const ly = ry - h * 0.03 + Math.sin(u * Math.PI) * h * 0.03;
    const tw = 0.55 + 0.45 * Math.sin(t * 3 + i * 1.7);
    ctx.fillStyle = `rgba(255,214,140,${tw})`;
    ctx.shadowColor = "#ffcf86";
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(lx, ly, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  // ground + reflection glow
  ctx.fillStyle = p.dark ? "#0a0d22" : "#3f4370";
  ctx.fillRect(0, h * 0.88, w, h * 0.12);
  const rg = ctx.createRadialGradient(bx + bw, h * 0.9, 0, bx + bw, h * 0.9, w * 0.4);
  rg.addColorStop(0, "rgba(255,180,100,.28)");
  rg.addColorStop(1, "rgba(255,180,100,0)");
  ctx.fillStyle = rg;
  ctx.fillRect(0, h * 0.86, w, h * 0.14);
  vignette(ctx, w, h, p);
};
