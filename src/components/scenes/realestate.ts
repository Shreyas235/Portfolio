import { backdrop, vignette, easeOut, seg, withAlpha, type Draw } from "./utils";

// Ananta Habitat: apartment towers rise floor by floor from a blueprint grid while the camera slowly orbits.
export const realestate: Draw = (ctx, w, h, t, p) => {
  backdrop(ctx, w, h, p, 0.5, 0.25);
  const L = 11, lt = t % L;
  const fade = 1 - seg(lt, L - 0.7, L);
  const S = Math.min(w, h) * 0.07;
  const ang = 0.6 + Math.sin(t * 0.12) * 0.25;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const ox = w * 0.5, oy = h * 0.66;
  const P = (x: number, y: number, z: number): [number, number] => {
    const rx = x * ca - y * sa, ry = x * sa + y * ca;
    return [ox + rx * S, oy + ry * S * 0.5 - z * S * 0.62];
  };

  // blueprint grid
  ctx.strokeStyle = withAlpha(p.b, p.dark ? 0.16 : 0.22);
  ctx.lineWidth = 1;
  for (let i = -6; i <= 6; i++) {
    let a = P(i, -6, 0), b = P(i, 6, 0);
    ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke();
    a = P(-6, i, 0); b = P(6, i, 0);
    ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke();
  }

  const towers = [
    { x: -2.6, y: -1, w: 1.8, d: 1.8, f: 9, at: 0.4 },
    { x: 0.4, y: -2.2, w: 1.6, d: 1.6, f: 13, at: 1.2 },
    { x: 1.4, y: 1.0, w: 2.0, d: 1.6, f: 7, at: 2 },
  ];
  // sort far to near
  const sorted = [...towers].sort((A, B) => (A.x * sa + A.y * ca) - (B.x * sa + B.y * ca));
  ctx.globalAlpha = fade;
  for (const T of sorted) {
    const built = easeOut(seg(lt, T.at, T.at + 3.4)) * T.f;
    const floorH = 0.55;
    // footprint outline in blueprint
    const corners: [number, number][] = [[T.x, T.y], [T.x + T.w, T.y], [T.x + T.w, T.y + T.d], [T.x, T.y + T.d]];
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = withAlpha(p.b, 0.8);
    ctx.beginPath();
    corners.forEach((c, i) => (i ? ctx.lineTo : ctx.moveTo).call(ctx, ...P(c[0], c[1], 0)));
    ctx.closePath(); ctx.stroke();
    ctx.setLineDash([]);
    const floors = Math.floor(built);
    for (let f = 0; f < Math.ceil(built); f++) {
      const part = f < floors ? 1 : built - floors;
      const z0 = f * floorH, z1 = z0 + floorH * part;
      // visible faces depend on angle: draw two side faces + top
      const faces: [number, number][][] = [
        [corners[0], corners[1]], [corners[1], corners[2]], [corners[2], corners[3]], [corners[3], corners[0]],
      ];
      faces.forEach(([a, b], fi) => {
        const nx = b[1] - a[1], ny = -(b[0] - a[0]);
        const vis = nx * sa + ny * ca; // facing camera?
        if (vis <= 0) return;
        const shade = fi % 2 ? (p.dark ? 0.35 : 0.75) : (p.dark ? 0.55 : 0.9);
        ctx.fillStyle = p.dark ? `rgba(${80 * shade + 30 | 0},${70 * shade + 40 | 0},${200 * shade + 40 | 0},1)` : `rgba(${200 * shade | 0},${205 * shade | 0},${255 * shade | 0},1)`;
        ctx.beginPath();
        ctx.moveTo(...P(a[0], a[1], z0)); ctx.lineTo(...P(b[0], b[1], z0));
        ctx.lineTo(...P(b[0], b[1], z1)); ctx.lineTo(...P(a[0], a[1], z1));
        ctx.closePath(); ctx.fill();
        // windows strip
        if (part === 1) {
          for (let k = 1; k < 4; k++) {
            const u = k / 4;
            const wx = a[0] + (b[0] - a[0]) * u, wy = a[1] + (b[1] - a[1]) * u;
            const lit = ((f * 7 + k * 3 + fi) % 5 === 0) ? 1 : 0;
            ctx.strokeStyle = lit ? withAlpha(p.warm, 0.9) : withAlpha(p.b, p.dark ? 0.45 : 0.55);
            ctx.lineWidth = Math.max(1.5, S * 0.07);
            ctx.beginPath();
            ctx.moveTo(...P(wx, wy, z0 + floorH * 0.3));
            ctx.lineTo(...P(wx, wy, z0 + floorH * 0.75));
            ctx.stroke();
          }
        }
      });
      // top slab
      ctx.fillStyle = p.dark ? "#3d3a8f" : "#eef0ff";
      ctx.beginPath();
      corners.forEach((c, i) => (i ? ctx.lineTo : ctx.moveTo).call(ctx, ...P(c[0], c[1], z1)));
      ctx.closePath(); ctx.fill();
      if (f === Math.ceil(built) - 1 && part < 1) {
        ctx.strokeStyle = p.b;
        ctx.lineWidth = 1.5;
        ctx.shadowColor = p.b;
        ctx.shadowBlur = p.dark ? 12 : 0;
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
    }
  }
  ctx.globalAlpha = 1;
  vignette(ctx, w, h, p);
};
