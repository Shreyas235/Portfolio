import { backdrop, vignette, rr, easeOut, seg, withAlpha, dust, type Draw } from "./utils";

// BK's Team App: a phone with the team chat (messages and a voice note) next to a day planner that fills with synced events.
export const team: Draw = (ctx, w, h, t, p) => {
  backdrop(ctx, w, h, p, 0.3, 0.35);
  dust(ctx, w, h, t, p, 16, 5);
  const L = 9;
  const lt = t % L;
  const fade = 1 - seg(lt, L - 0.6, L);
  ctx.globalAlpha = fade;
  const f = Math.max(8, Math.min(w, h * 1.6) * 0.02);

  // phone
  const pw = Math.min(w * 0.32, h * 0.52), ph = h * 0.82;
  const px = w * 0.08, py = h * 0.09;
  ctx.shadowColor = p.dark ? "rgba(0,0,0,.55)" : "rgba(40,50,120,.18)";
  ctx.shadowBlur = 36;
  ctx.fillStyle = p.panel;
  rr(ctx, px, py, pw, ph, 20);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = withAlpha(p.a, 0.95);
  rr(ctx, px, py, pw, ph * 0.1, 20);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = `600 ${f * 0.85}px "Onest Variable", sans-serif`;
  ctx.fillText("Team chat", px + pw * 0.08, py + ph * 0.063);

  // messages
  const msgs = [
    { mine: false, wd: 0.55, at: 0.6 },
    { mine: true, wd: 0.42, at: 1.6 },
    { mine: false, wd: 0.62, at: 2.6 },
    { mine: true, wd: 0.7, at: 3.6, voice: true },
    { mine: false, wd: 0.4, at: 4.8 },
  ];
  msgs.forEach((m, i) => {
    const a = easeOut(seg(lt, m.at, m.at + 0.5));
    if (a <= 0) return;
    const bh = ph * 0.085, bw = pw * m.wd;
    const bx = m.mine ? px + pw * 0.92 - bw : px + pw * 0.08;
    const by = py + ph * 0.16 + i * ph * 0.15 + (1 - a) * 10;
    ctx.globalAlpha = fade * a;
    ctx.fillStyle = m.mine ? p.a : p.faint;
    rr(ctx, bx, by, bw, bh, 12);
    ctx.fill();
    if ("voice" in m && m.voice) {
      // voice note: play dot and an animated waveform
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(bx + bh * 0.55, by + bh / 2, bh * 0.22, 0, Math.PI * 2);
      ctx.fill();
      const bars = 14;
      for (let k = 0; k < bars; k++) {
        const amp = 0.25 + 0.75 * Math.abs(Math.sin(k * 1.7 + t * 5 * (lt > 3.6 && lt < 5.4 ? 1 : 0)));
        const bxk = bx + bh * 1.05 + k * ((bw - bh * 1.3) / bars);
        ctx.fillStyle = "rgba(255,255,255,.85)";
        rr(ctx, bxk, by + bh / 2 - (bh * 0.55 * amp) / 2, 2.5, bh * 0.55 * amp, 1.2);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = m.mine ? "rgba(255,255,255,.85)" : p.dim;
      rr(ctx, bx + bw * 0.1, by + bh * 0.3, bw * 0.8, bh * 0.14, 3);
      ctx.fill();
      rr(ctx, bx + bw * 0.1, by + bh * 0.58, bw * 0.5, bh * 0.14, 3);
      ctx.fill();
    }
  });
  ctx.globalAlpha = fade;

  // planner
  const cx = w * 0.5, cy = h * 0.12, cw = w * 0.45, ch = h * 0.76;
  ctx.shadowColor = p.dark ? "rgba(0,0,0,.55)" : "rgba(40,50,120,.18)";
  ctx.shadowBlur = 36;
  ctx.fillStyle = p.panel;
  rr(ctx, cx, cy, cw, ch, 14);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = p.fg;
  ctx.font = `600 ${f * 0.9}px "Onest Variable", sans-serif`;
  ctx.fillText("Today", cx + cw * 0.06, cy + ch * 0.1);
  const rows = 6;
  for (let i = 0; i < rows; i++) {
    const ry = cy + ch * 0.18 + i * (ch * 0.78) / rows;
    ctx.fillStyle = p.faint;
    ctx.fillRect(cx + cw * 0.16, ry, cw * 0.78, 1);
    ctx.fillStyle = p.dim;
    ctx.font = `${f * 0.68}px "Onest Variable", sans-serif`;
    ctx.fillText(`${9 + i}:00`, cx + cw * 0.05, ry + f * 0.3);
  }
  const rowH = (ch * 0.78) / rows;
  const events = [
    { row: 0.2, len: 1.2, c: p.a, at: 1.4 },
    { row: 2.1, len: 0.9, c: p.b, at: 2.4 },
    { row: 3.4, len: 1.5, c: p.warm, at: 3.4 },
    { row: 5.0, len: 0.8, c: p.a, at: 4.4 },
  ];
  events.forEach((e) => {
    const a = easeOut(seg(lt, e.at, e.at + 0.6));
    if (a <= 0) return;
    ctx.globalAlpha = fade * a;
    ctx.fillStyle = withAlpha(e.c, 0.9);
    rr(ctx, cx + cw * 0.18, cy + ch * 0.18 + e.row * rowH + 3, cw * 0.74 * a, e.len * rowH - 6, 8);
    ctx.fill();
  });

  // synced pill
  const s = easeOut(seg(lt, 5.8, 6.4));
  if (s > 0) {
    ctx.globalAlpha = fade * s;
    const sw = cw * 0.34, sh = f * 1.5;
    const sx = cx + cw - sw - cw * 0.05, sy = cy + ch * 0.045;
    ctx.fillStyle = withAlpha(p.b, 0.2);
    rr(ctx, sx, sy, sw, sh, sh / 2);
    ctx.fill();
    ctx.fillStyle = p.b;
    ctx.font = `600 ${f * 0.7}px "Onest Variable", sans-serif`;
    ctx.fillText("✓ Synced", sx + sw * 0.18, sy + sh * 0.68);
  }

  ctx.globalAlpha = 1;
  vignette(ctx, w, h, p);
};
