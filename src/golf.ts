// One logical 300 × 390 court. Each wall leaves a route around its end.
export type Ball = { x: number; y: number; vx: number; vy: number };
export type Golf = Ball & { index: number; strokes: number; card: number[] };
export const holes = Array.from({ length: 18 }, (_, i) => {
  const side = i % 2 === 0 ? 1 : -1;
  const x = 150 + side * (36 + ((i * 13) % 65));
  const y = 55 + ((i * 11) % 53);
  const edge = 118 + ((i * 17) % 55);
  const gapY = i >= 12 ? 186 + ((i * 19) % 41) : 155 + ((i * 19) % 80);
  const length = i >= 12 ? 199 + ((i * 11) % 34) : i >= 6 ? edge + 88 : edge;
  const walls = [
    { x: side === 1 ? 0 : 300 - length, y: gapY, w: length, h: 16 },
  ];
  if (i >= 6) walls.push({ x: side === 1 ? 244 : 0, y: 260, w: 56, h: 17 });
  if (i >= 12) walls.push({ x: side === 1 ? 206 : 0, y: 123, w: 94, h: 14 });
  return {
    x,
    y,
    par: i < 6 ? 2 : 3,
    walls,
    start: 150 + side * (i < 6 ? 40 : -40),
  };
});
export const tee = (index = 0, card: number[] = []): Golf => ({
  index,
  card,
  strokes: 0,
  x: holes[index % 18].start,
  y: 327,
  vx: 0,
  vy: 0,
});
export const moving = (b: Ball) => Math.hypot(b.vx, b.vy) > 0;
export function putt(g: Golf, dx: number, dy: number) {
  const length = Math.hypot(dx, dy);
  if (moving(g) || length < 5) return;
  const f = Math.min(590, length * 4.4) / length;
  g.vx = dx * f;
  g.vy = dy * f;
  g.strokes++;
}
export function roll(g: Golf, dt: number, tournament: boolean) {
  if (!moving(g) || (tournament && g.index === 18)) return false;
  const hole = holes[g.index % 18];
  // Substep below the radius even at maximum power.
  while (dt > 0) {
    const t = Math.min(dt, 1 / 180);
    dt -= t;
    g.x += g.vx * t;
    g.y += g.vy * t;
    for (const [k, v, max] of [
      ["x", "vx", 293],
      ["y", "vy", 383],
    ] as const) {
      if (g[k] < 7 || g[k] > max) {
        g[k] = Math.max(7, Math.min(max, g[k]));
        g[v] *= -0.83;
      }
    }
    for (const w of hole.walls) {
      const dx = g.x - Math.max(w.x, Math.min(g.x, w.x + w.w)),
        dy = g.y - Math.max(w.y, Math.min(g.y, w.y + w.h));
      const d = Math.hypot(dx, dy);
      if (d > 0 && d < 7) {
        const dot = (g.vx * dx + g.vy * dy) / d;
        g.x += (dx * (7 - d)) / d;
        g.y += (dy * (7 - d)) / d;
        if (dot < 0) {
          g.vx -= (1.83 * dot * dx) / d;
          g.vy -= (1.83 * dot * dy) / d;
        }
      }
    }
    const speed = Math.hypot(g.vx, g.vy);
    if (Math.hypot(g.x - hole.x, g.y - hole.y) < 11 && speed < 290) {
      Object.assign(
        g,
        tee(g.index + 1, tournament ? [...g.card, g.strokes] : []),
      );
      return true;
    }
    const slow = Math.max(0, 1 - (178 * t) / speed);
    g.vx *= slow;
    g.vy *= slow;
    if (!slow) break;
  }
  return false;
}
export function relative(g: Golf) {
  return g.card.reduce((n, v, i) => n + v - holes[i].par, 0);
}
