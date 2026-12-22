import {
  headReach,
  spinningBar,
  holes,
  type Rail,
  type Spinner,
} from "./courses";
export { holes };
export type Ball = { x: number; y: number; vx: number; vy: number };
export type Golf = Ball & {
  version: number;
  index: number;
  strokes: number;
  card: number[];
  origin: [number, number];
  carry: number;
  warpLock: boolean;
  spin: number;
  startSpin: number;
  age: number;
  usedPads: number;
};
export const radius = 7,
  maxPull = 120;
export const tee = (index = 0, card: number[] = []): Golf => {
  const [x, y] = holes[index % holes.length].start;
  return {
    version: 2,
    index,
    card,
    strokes: 0,
    x,
    y,
    vx: 0,
    vy: 0,
    origin: [x, y],
    carry: 0,
    warpLock: false,
    spin: 0,
    startSpin: 0,
    age: 0,
    usedPads: 0,
  };
};

// Coordinates in the old rectangular course are invalid on the new islands.
export function migrateCourse(g: Golf) {
  g.index %= holes.length;
  if (g.version !== 2 || g.spin === undefined)
    Object.assign(g, tee(g.index, g.card), { strokes: g.strokes });
}

export const moving = (b: Ball) => Math.hypot(b.vx, b.vy) > 0;
export function putt(g: Golf, dx: number, dy: number) {
  const length = Math.hypot(dx, dy);
  if (moving(g) || length < 5) return;
  const f = (Math.min(maxPull, length) * 4.8) / length;
  g.vx = dx * f;
  g.vy = dy * f;
  g.origin = [g.x, g.y];
  g.startSpin = g.spin;
  g.carry = 0;
  g.usedPads = g.age = 0;
  g.strokes++;
}

function bounce(
  b: Ball,
  x: number,
  y: number,
  r: number,
  spring = false,
  surfaceX = 0,
  surfaceY = 0,
) {
  const dx = b.x - x,
    dy = b.y - y,
    d = Math.hypot(dx, dy);
  if (d >= r + radius || d === 0) return false;
  const nx = dx / d,
    ny = dy / d;
  b.x = x + nx * (r + radius);
  b.y = y + ny * (r + radius);
  const dot = (b.vx - surfaceX) * nx + (b.vy - surfaceY) * ny;
  if (dot >= 0) return false;
  // Bumpers return some energy, but repeated hits always settle.
  const impulse = spring ? Math.min(-dot * 2.16, -dot + 520) : -dot * 1.84;
  b.vx += impulse * nx;
  b.vy += impulse * ny;
  return true;
}
function collide(b: Ball, { x1, y1, x2, y2, r }: Rail, rotor?: Spinner) {
  const dx = x2 - x1,
    dy = y2 - y1;
  const t = Math.max(
    0,
    Math.min(1, ((b.x - x1) * dx + (b.y - y1) * dy) / (dx * dx + dy * dy)),
  );
  const x = x1 + dx * t,
    y = y1 + dy * t;
  // Both weights rotate around the bar's center, not their own midpoints.
  return bounce(
    b,
    x,
    y,
    r,
    false,
    rotor ? (rotor.y - y) * rotor.speed : 0,
    rotor ? (x - rotor.x) * rotor.speed : 0,
  );
}

export function idleSpin(g: Golf, dt: number) {
  const rotor = holes[g.index % holes.length].spinner;
  // Don't sweep a resting ball away while the player considers a shot.
  if (
    !rotor ||
    moving(g) ||
    Math.hypot(g.x - rotor.x, g.y - rotor.y) <=
      Math.hypot(rotor.reach, headReach) + 8 + radius
  )
    return false;
  g.spin = (g.spin + rotor.speed * dt) % (2 * Math.PI);
  return true;
}
export type Impact =
  "bank" | "spring" | "warp" | "boost" | "water" | "fast" | "cup";
type Report = (type: Impact, x: number, y: number) => void;
const step = 1 / 180,
  cupRadius = 11,
  captureSpeed = 200;
const inside = (b: Ball, p: { x: number; y: number; rx: number; ry: number }) =>
  ((b.x - p.x) / p.rx) ** 2 + ((b.y - p.y) / p.ry) ** 2 < 1;

// A fixed step keeps rebounds identical on 60/120 Hz screens and in the aim
// guide. At the speed cap the ball moves less than half a radius per step.
export function roll(
  g: Golf,
  dt: number,
  report?: Report,
  mode: "play" | "preview" = "play",
) {
  if (!moving(g)) return false;
  const index = g.index % holes.length,
    h = holes[index];
  g.carry += dt;
  while (g.carry >= step) {
    g.carry -= step;
    g.age += step;
    const oldDist = Math.hypot(g.x - h.cup[0], g.y - h.cup[1]);
    g.x += g.vx * step;
    g.y += g.vy * step;
    for (const rail of h.boundary)
      if (collide(g, rail)) report?.("bank", g.x, g.y);
    for (const rail of h.rails)
      if (collide(g, rail)) report?.("bank", g.x, g.y);
    // Stop adding energy on long rallies so every shot settles.
    const powered = g.age < 4;
    if (h.spinner && mode === "play") {
      const speed = powered ? h.spinner.speed : 0;
      g.spin += step * speed;
      for (const part of spinningBar(h.spinner, g.spin))
        if (collide(g, part, powered ? h.spinner : undefined))
          report?.("spring", g.x, g.y);
    }
    for (const p of h.posts)
      if (bounce(g, p.x, p.y, p.r, powered)) report?.("spring", g.x, g.y);
    if (h.pools.some((p) => inside(g, p))) {
      report?.("water", g.x, g.y);
      [g.x, g.y] = g.origin;
      g.spin = g.startSpin;
      g.vx = g.vy = g.carry = 0;
      g.warpLock = false;
      break;
    }
    if (h.portals) {
      const entry = h.portals.findIndex(
        ([x, y]) => Math.hypot(g.x - x, g.y - y) < 16,
      );
      if (entry >= 0 && !g.warpLock) {
        report?.("warp", g.x, g.y);
        [g.x, g.y] = h.portals[1 - entry];
        report?.("warp", g.x, g.y);
      }
      g.warpLock = entry >= 0;
    }
    for (const [i, pad] of h.pads.entries()) {
      if (
        !powered ||
        g.usedPads & (1 << i) ||
        Math.hypot(g.x - pad.x, g.y - pad.y) >= 18
      )
        continue;
      g.usedPads |= 1 << i;
      const angle = (pad.angle * Math.PI) / 180;
      g.vx += Math.sin(angle) * 225;
      g.vy -= Math.cos(angle) * 225;
      report?.("boost", g.x, g.y);
    }
    const speed = Math.hypot(g.vx, g.vy);
    const dist = Math.hypot(g.x - h.cup[0], g.y - h.cup[1]);
    // Judge pace once at the lip. A fast ball must leave and come back
    // before it can drop, even if it slows while crossing the cup.
    if (oldDist >= cupRadius && dist < cupRadius) {
      if (speed < captureSpeed) {
        report?.("cup", ...h.cup);
        const card = g.card.slice();
        card[index] = Math.min(card[index] ?? Infinity, g.strokes);
        Object.assign(g, tee((index + 1) % holes.length, card));
        return true;
      }
      report?.("fast", ...h.cup);
    }
    const sand = h.sand.some((p) => inside(g, p));
    const next = Math.max(0, Math.min(600, speed) - (sand ? 660 : 179) * step);
    if (next < 1) {
      g.vx = g.vy = g.carry = 0;
      break;
    }
    g.vx *= next / speed;
    g.vy *= next / speed;
  }
  return false;
}

// Preview fixed banks and portals. Players judge the timing of rotating bars.
export function guide(g: Golf, dx: number, dy: number) {
  const sim = { ...g };
  putt(sim, dx, dy);
  const dots: { x: number; y: number }[] = [];
  let distance = 0,
    water = false;
  const impact: Report = (kind) => {
    if (kind === "water") water = true;
  };
  for (let n = 0; n < 380 && moving(sim) && dots.length < 17; n++) {
    const { x, y } = sim;
    if (roll(sim, step, impact, "preview") || water) break;
    const traveled = Math.hypot(sim.x - x, sim.y - y);
    if (traveled > 10) continue; // teleport
    distance += traveled;
    if (distance >= 11) {
      dots.push({ x: sim.x, y: sim.y });
      distance -= 11;
    }
  }
  return dots;
}
export function scorecard(card: number[] = []) {
  let count = 0,
    net = 0;
  // Playing out of order leaves gaps, serialized as null in saved games.
  for (const [i, strokes] of card.entries()) {
    if (!strokes) continue;
    count++;
    net += strokes - holes[i].par;
  }
  return { count, net };
}
