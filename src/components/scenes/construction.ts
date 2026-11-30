import { vignette, easeInOut, seg, withAlpha, type Draw } from "./utils";

// Raksha Engineers: on a glowing blueprint, a crane lifts beams into a rising building frame.
export const construction: Draw = (ctx, w, h, t, p) => {
  ctx.fillStyle = p.dark ? "#06122e" : "#e3ecfb";
  ctx.fillRect(0, 0, w, h);
  // blueprint grid
  const gs = Math.max(14, Math.min(w, h) * 0.05);
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += gs) {
    ctx.strokeStyle = withAlpha(p.b, (Math.round(x / gs) % 5 === 0) ? 0.22 : 0.08);
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  for (let y = 0; y < h; y += gs) {
    ctx.strokeStyle = withAlpha(p.b, (Math.round(y / gs) % 5 === 0) ? 0.22 : 0.08);
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }

  const ground = h * 0.88;
  const fx = w * 0.18, fw = w * 0.4, levels = 5, lh = h * 0.12, bays = 4;
  const L = 12, lt = t % L;
  const fade = 1 - seg(lt, L - 0.7, L);
  const placed = Math.min(levels, Math.floor(lt / 1.8)); // a level every 1.8s
  const cur = lt / 1.8 - Math.floor(lt / 1.8);

  ctx.globalAlpha = fade;
  ctx.strokeStyle = p.dark ? "#9fe8f5" : "#0b6f8a";
  ctx.lineWidth = 2;
  ctx.shadowColor = p.b;
  ctx.shadowBlur = p.dark ? 8 : 0;
  // ground line
  ctx.beginPath(); ctx.moveTo(w * 0.05, ground); ctx.lineTo(w * 0.95, ground); ctx.stroke();
  for (let l = 0; l < placed; l++) {
    const y0 = ground - l * lh, y1 = y0 - lh;
    for (let b = 0; b <= bays; b++) {
      const x = fx + (fw * b) / bays;
      ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(fx, y1); ctx.lineTo(fx + fw, y1); ctx.stroke();
    // bracing
    ctx.save();
    ctx.globalAlpha = fade * 0.45;
    for (let b = 0; b < bays; b++) {
      const x = fx + (fw * b) / bays;
      ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x + fw / bays, y1); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.shadowBlur = 0;

  // crane
  const mx = w * 0.72, top = h * 0.12;
  ctx.strokeStyle = p.dark ? "#ffc857" : "#c98a00";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(mx - 8, ground); ctx.lineTo(mx - 8, top); ctx.moveTo(mx + 8, ground); ctx.lineTo(mx + 8, top); ctx.stroke();
  ctx.lineWidth = 1;
  for (let y = ground; y > top; y -= 16) {
    ctx.beginPath(); ctx.moveTo(mx - 8, y); ctx.lineTo(mx + 8, y - 16); ctx.stroke();
  }
  const jibL = w * 0.62, jibR = w * 0.18;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(mx - jibL, top); ctx.lineTo(mx + jibR, top); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(mx, top - h * 0.06); ctx.lineTo(mx - jibL * 0.85, top); ctx.moveTo(mx, top - h * 0.06); ctx.lineTo(mx + jibR, top); ctx.stroke();
  ctx.fillStyle = p.dark ? "#ffc857" : "#c98a00";
  ctx.fillRect(mx + jibR - 22, top, 20, 14);

  // trolley + beam travelling to its slot
  if (placed < levels) {
    const targetX = fx + fw / 2, targetY = ground - placed * lh - lh;
    const pickX = mx - 30, pickY = ground - 10;
    const k1 = easeInOut(seg(cur, 0, 0.35)); // lift
    const k2 = easeInOut(seg(cur, 0.35, 0.75)); // travel
    const k3 = easeInOut(seg(cur, 0.75, 1)); // lower
    const tx = pickX + (targetX - pickX) * k2;
    const ty = pickY - (pickY - (targetY - h * 0.06)) * k1 + h * 0.06 * k3;
    ctx.strokeStyle = p.dim;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(tx, top); ctx.lineTo(tx, ty); ctx.stroke();
    const sway = Math.sin(t * 2) * 0.03 * (1 - k3);
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(sway);
    ctx.strokeStyle = p.dark ? "#ffffff" : "#0b6f8a";
    ctx.lineWidth = 3;
    ctx.shadowColor = p.b;
    ctx.shadowBlur = p.dark ? 14 : 0;
    ctx.beginPath(); ctx.moveTo(-fw / 2, 0); ctx.lineTo(fw / 2, 0); ctx.stroke();
    ctx.restore();
    ctx.shadowBlur = 0;
    ctx.fillStyle = p.dark ? "#ffc857" : "#c98a00";
    ctx.fillRect(tx - 6, top, 12, 6);
  }
  // dimension annotations
  ctx.fillStyle = withAlpha(p.b, 0.8);
  ctx.font = `${Math.max(9, gs * 0.38)}px monospace`;
  ctx.fillText(`LEVEL ${Math.min(placed + 1, levels)}/${levels}`, fx, ground + gs * 0.8);
  ctx.globalAlpha = 1;
  vignette(ctx, w, h, p);
};
