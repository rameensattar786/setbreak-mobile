import type { Ball } from "./golf";
export const basket = () => ({
  x: 74,
  y: 318,
  vx: 0,
  vy: 0,
  hoop: 202,
  attempts: 0,
  streak: 0,
  points: 0,
  scored: false,
  contact: false,
  last: "",
});
export type Court = ReturnType<typeof basket>;
export function flick(b: Court, x: number, y: number, ms: number) {
  if (b.vx || b.vy || y >= -12) return;
  const gain = Math.min(5, 1100 / Math.max(ms, 80), 760 / Math.hypot(x, y));
  b.vx = x * gain;
  b.vy = y * gain;
  b.scored = false;
  b.contact = false;
  b.last = "";
}
function bounce(b: Ball, x: number, y: number, r: number) {
  const dx = b.x - x,
    dy = b.y - y,
    d = Math.hypot(dx, dy),
    dot = dx * b.vx + dy * b.vy;
  if (d >= r || !d || dot >= 0) return false;
  b.x = x + (dx * r) / d;
  b.y = y + (dy * r) / d;
  b.vx -= (1.67 * dot * dx) / d / d;
  b.vy -= (1.67 * dot * dy) / d / d;
  return true;
}
export function flight(b: Court, dt: number) {
  if (!b.vx && !b.vy) return;
  while (dt > 0) {
    const t = Math.min(1 / 240, dt);
    dt -= t;
    const was = b.y;
    b.x += b.vx * t;
    b.y += b.vy * t;
    b.vy += 710 * t;
    if (b.y < 129 && b.y > 28 && Math.abs(b.x - (b.hoop + 50)) < 15) {
      b.vx *= -0.75;
      b.x = b.hoop + 50 + Math.sign(b.vx) * 15;
      b.contact = true;
    }
    for (const edge of [-30, 30])
      if (bounce(b, b.hoop + edge, 122, 15)) b.contact = true;
    if (!b.scored && was < 122 && b.y >= 122 && Math.abs(b.x - b.hoop) < 17) {
      b.scored = true;
      b.streak++;
      b.points += (b.contact ? 2 : 3) + Math.min(3, b.streak - 1);
      b.last = b.contact ? "Bucket" : "Swish";
    }
    if (b.y > 410 || b.x < -40 || b.x > 340) {
      if (!b.scored) {
        b.streak = 0;
        b.last = "Miss";
      }
      b.attempts++;
      b.hoop = 160 + ((b.attempts * 37) % 77);
      b.x = 35 + ((b.attempts * 61) % 117);
      b.y = 318;
      b.vx = b.vy = 0;
      return;
    }
  }
}
export const tower = () => ({
  blocks: [{ x: 52, w: 196 }],
  x: 0,
  direction: 1,
  over: false,
  perfect: false,
  points: 0,
});
export type Stack = ReturnType<typeof tower>;
export function slide(t: Stack, dt: number) {
  if (t.over) return;
  const right = 300 - t.blocks[t.blocks.length - 1].w;
  t.x += t.direction * dt * Math.min(320, 80 + t.blocks.length * 9);
  if (t.x >= right || t.x <= 0) {
    t.x = Math.min(right, Math.max(0, t.x));
    t.direction *= -1;
  }
}
export function drop(t: Stack) {
  if (t.over) return;
  const top = t.blocks[t.blocks.length - 1];
  t.perfect = Math.abs(top.x - t.x) <= 4;
  if (t.perfect) t.x = top.x;
  const x = Math.max(t.x, top.x),
    w = Math.min(top.x + top.w, t.x + top.w) - x;
  if (w <= 0) {
    t.over = true;
    return;
  }
  t.blocks.push({ x, w });
  t.points += t.perfect ? 2 : 1;
  t.x = t.direction > 0 ? 300 - w : 0;
  t.direction *= -1;
}
