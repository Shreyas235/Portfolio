import { backdrop, vignette, rr, easeOut, seg, withAlpha, dust, type Draw } from "./utils";

// BK's Tech Solutions: code types out on the left while the website builds itself from wireframe to finished page.
export const bks: Draw = (ctx, w, h, t, p) => {
  backdrop(ctx, w, h, p, 0.7, 0.3);
  dust(ctx, w, h, t, p, 16, 11);
  const L = 9;
  const lt = t % L;
  const fade = 1 - seg(lt, L - 0.6, L);
  ctx.globalAlpha = fade;
  const f = Math.max(8, Math.min(w, h * 1.6) * 0.02);

  // editor
  const ex = w * 0.05, ey = h * 0.16, ew = w * 0.36, eh = h * 0.7;
  ctx.fillStyle = p.dark ? "rgba(8,12,34,.9)" : "rgba(20,24,56,.92)";
  rr(ctx, ex, ey, ew, eh, 12);
  ctx.fill();
  ["#ff6b6b", "#ffc857", "#5ce1a6"].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(ex + 14 + i * 12, ey + 13, 3.5, 0, Math.PI * 2);
    ctx.fill();
  });
  const lines = 14;
  const typed = seg(lt, 0.2, 5.2) * lines;
  const colors = [p.b, "#c792ea", "#ffcb6b", "#e8ebf7", "#82aaff"];
  for (let i = 0; i < lines; i++) {
    const k = Math.min(1, Math.max(0, typed - i));
    if (k <= 0) break;
    const indent = [0, 1, 2, 2, 1, 0, 1, 2, 3, 3, 2, 1, 1, 0][i];
    const len = [0.5, 0.62, 0.4, 0.55, 0.3, 0.45, 0.7, 0.35, 0.52, 0.4, 0.28, 0.6, 0.38, 0.2][i];
    const ly = ey + 34 + i * (eh - 50) / lines;
    ctx.fillStyle = "rgba(232,235,247,.25)";
    ctx.font = `${f * 0.7}px monospace`;
    ctx.fillText(String(i + 1), ex + 10, ly + f * 0.45);
    let x = ex + 30 + indent * ew * 0.06;
    const total = (ew - 50) * len * k;
    let used = 0, j = 0;
    while (used < total) {
      const piece = Math.min(total - used, ew * (0.06 + ((i * 7 + j * 3) % 5) * 0.025));
      ctx.fillStyle = withAlpha(colors[(i + j) % colors.length], 0.85);
      rr(ctx, x, ly, piece, f * 0.5, 2);
      ctx.fill();
      x += piece + 5; used += piece + 5; j++;
    }
    if (k < 1 && Math.floor(t * 3) % 2 === 0) {
      ctx.fillStyle = p.b;
      ctx.fillRect(x, ly - 2, 2, f * 0.8);
    }
  }

  // browser
  const bx = w * 0.45, by = h * 0.1, bw = w * 0.5, bh = h * 0.8;
  ctx.shadowColor = p.dark ? "rgba(0,0,0,.55)" : "rgba(40,50,120,.18)";
  ctx.shadowBlur = 36;
  ctx.fillStyle = p.panel;
  rr(ctx, bx, by, bw, bh, 12);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = p.faint;
  rr(ctx, bx + bw * 0.2, by + 8, bw * 0.6, f * 1.1, 8);
  ctx.fill();
  ctx.fillStyle = p.dim;
  ctx.font = `${f * 0.7}px "Onest Variable", sans-serif`;
  ctx.fillText("bkstechsolutions.com", bx + bw * 0.24, by + 8 + f * 0.8);

  // page elements: each goes dashed wireframe → filled
  const px = bx + bw * 0.06, pw = bw * 0.88;
  const els: { x: number; y: number; w: number; h: number; c: string; at: number; r?: number }[] = [
    { x: px, y: by + bh * 0.1, w: pw * 0.18, h: bh * 0.04, c: p.fg, at: 1 },
    { x: px + pw * 0.55, y: by + bh * 0.105, w: pw * 0.45, h: bh * 0.03, c: p.dim, at: 1.3 },
    { x: px, y: by + bh * 0.2, w: pw, h: bh * 0.3, c: withAlpha(p.a, 0.9), at: 1.8, r: 10 },
    { x: px + pw * 0.06, y: by + bh * 0.27, w: pw * 0.5, h: bh * 0.05, c: "#ffffff", at: 2.6 },
    { x: px + pw * 0.06, y: by + bh * 0.35, w: pw * 0.36, h: bh * 0.025, c: "rgba(255,255,255,.7)", at: 2.9 },
    { x: px + pw * 0.06, y: by + bh * 0.41, w: pw * 0.2, h: bh * 0.05, c: p.b, at: 3.3, r: 20 },
    { x: px, y: by + bh * 0.56, w: pw * 0.31, h: bh * 0.22, c: p.faint, at: 3.7, r: 8 },
    { x: px + pw * 0.345, y: by + bh * 0.56, w: pw * 0.31, h: bh * 0.22, c: p.faint, at: 3.9, r: 8 },
    { x: px + pw * 0.69, y: by + bh * 0.56, w: pw * 0.31, h: bh * 0.22, c: p.faint, at: 4.1, r: 8 },
    { x: px + pw * 0.25, y: by + bh * 0.84, w: pw * 0.5, h: bh * 0.06, c: withAlpha(p.warm, 0.9), at: 4.6, r: 20 },
  ];
  els.forEach((e) => {
    const wire = seg(lt, e.at - 0.8, e.at - 0.4);
    const fill = easeOut(seg(lt, e.at, e.at + 0.6));
    if (wire <= 0) return;
    ctx.globalAlpha = fade * wire;
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = withAlpha(p.b, 0.7 * (1 - fill));
    ctx.lineWidth = 1;
    rr(ctx, e.x, e.y, e.w, e.h, e.r ?? 4);
    ctx.stroke();
    ctx.setLineDash([]);
    if (fill > 0) {
      ctx.globalAlpha = fade * fill;
      ctx.fillStyle = e.c;
      rr(ctx, e.x, e.y + (1 - fill) * 8, e.w, e.h, e.r ?? 4);
      ctx.fill();
    }
  });
  // card icons
  [0, 1, 2].forEach((i) => {
    const a = easeOut(seg(lt, 4.3 + i * 0.15, 4.9 + i * 0.15));
    ctx.globalAlpha = fade * a;
    ctx.fillStyle = i === 1 ? p.b : p.a;
    ctx.beginPath();
    ctx.arc(px + pw * (0.07 + i * 0.345), by + bh * 0.62, bh * 0.025, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = p.dim;
    rr(ctx, px + pw * (0.035 + i * 0.345), by + bh * 0.68, pw * 0.22, bh * 0.018, 3);
    ctx.fill();
    rr(ctx, px + pw * (0.035 + i * 0.345), by + bh * 0.715, pw * 0.15, bh * 0.018, 3);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
  vignette(ctx, w, h, p);
};
