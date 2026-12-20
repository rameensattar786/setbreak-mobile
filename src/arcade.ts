// Right, up and downcourt in metres. Project the same rim and ball used by
// collision detection, so a near miss actually touches the visible iron.
export const rim = { y: 3.05, z: 4.6, r: 0.265, tube: 0.018 };
export const radius = 0.12,
  boardZ = 5,
  boardHalfWidth = 0.7,
  gravity = 9.81;
export const pixels = (z: number) => 360 / (1 + 0.43 * Math.max(0, z));
export const hoopY = (height: number) => height * 0.347;
export const handY = (height: number) => height - 83;
const spots = [0, -48, 62, 0, -83, 43, -30, 85, -64, 21];
const handHeight = 1.9;
export type Point = { x: number; y: number; z: number };
export function project(p: Point, h: number) {
  const scale = pixels(p.z),
    cy = hoopY(h);
  const vertical =
    (handY(h) - cy) / (0.5 * pixels(rim.z) + (2.55 - handHeight) * pixels(0));
  return {
    x: 170 + p.x * scale,
    y: cy + (0.5 * pixels(rim.z) + (2.55 - p.y) * scale) * vertical,
    r: radius * scale,
  };
}
export const basket = () => ({
  version: 2,
  x: 0,
  y: handHeight,
  z: 0,
  vx: 0,
  vy: 0,
  vz: 0,
  age: 0,
  attempts: 0,
  made: 0,
  points: 0,
  streak: 0,
  scored: false,
  contact: false,
  bank: false,
  last: "",
  net: 0,
  angle: 0,
  short: false,
});
export type Court = ReturnType<typeof basket>;
type SideCourt = Pick<
  Court,
  "points" | "attempts" | "streak" | "scored" | "vx" | "vy"
>;
function resetBall(b: Court) {
  b.age = b.vx = b.vy = b.vz = b.z = b.net = b.angle = 0;
  b.x = spots[b.attempts % spots.length] / pixels(0);
  b.y = handHeight;
}
export function upgradeCourt(old: Court | SideCourt): Court {
  if ("version" in old) return old;
  // A completed legacy shot already advanced attempts. Only count it here
  // when it was saved in the air on its way through the net.
  const attempts = old.attempts + (old.scored && (old.vx || old.vy) ? 1 : 0);
  // The side view didn't keep a made-shot count. Keep its points and streak.
  const b = { ...basket(), points: old.points, streak: old.streak, attempts };
  resetBall(b);
  return b;
}
export const inFlight = (b: Court) => b.vz !== 0 || b.vy !== 0;
const clamp = (x: number, limit: number) =>
  Math.max(-limit, Math.min(x, limit));

export function flick(b: Court, dx: number, dy: number, ms: number, h = 500) {
  if (inFlight(b) || dy >= -18) return false;
  const rise = -dy;
  const distance = handY(h) - hoopY(h);
  const target = b.x * pixels(0) + (dx / rise) * distance;
  // Normal flicks have a generous power window. A short swipe hits the
  // front iron, and a long, fast one can bank off the glass.
  const force =
    rise * (0.5 + (0.5 * 235) / distance) +
    Math.min(60, (42 * rise) / Math.max(70, ms));
  const depth = Math.max(
    -0.5,
    Math.min(
      0.16,
      Math.min(0, force - 115) * 0.004 +
        Math.max(0, force - Math.max(282, distance / 2 + 177.5)) * 0.0018,
    ),
  );
  const t =
    1.018 +
    clamp((rise / Math.max(1, ms) - 0.75) * 0.04, 0.022) +
    Math.min(0, depth) * 0.38;
  const aim = clamp(target * 0.84, 235) / pixels(rim.z);
  b.vx = (aim - b.x) / t;
  b.vy = (rim.y - b.y) / t + (gravity * t) / 2;
  b.vz = (rim.z * (1 + depth)) / t;
  b.scored = b.contact = b.bank = b.short = false;
  b.last = "";
  return true;
}

// Closest point on a circular rim in the horizontal plane, then a sphere
// against its tube. Keep the tangential velocity so the ball can roll in.
function iron(b: Court) {
  const across = Math.hypot(b.x, b.z - rim.z);
  if (across < 1e-6) return;
  const factor = 1 - rim.r / across;
  const dx = b.x * factor,
    dz = (b.z - rim.z) * factor,
    dy = b.y - rim.y;
  const d = Math.hypot(dx, dy, dz);
  const hit = radius + rim.tube;
  if (d >= hit || d < 1e-6) return;
  const dot = (b.vx * dx + b.vy * dy + b.vz * dz) / d;
  if (dot >= 0) return;
  const move = (hit - d) / d;
  b.x += dx * move;
  b.y += dy * move;
  b.z += dz * move;
  b.vx -= (1.59 * dot * dx) / d;
  b.vy -= (1.59 * dot * dy) / d;
  b.vz -= (1.59 * dot * dz) / d;
  b.contact = true;
}
export function flight(b: Court, dt: number) {
  if (!inFlight(b)) return;
  while (dt > 0) {
    const t = Math.min(dt, 1 / 240);
    dt -= t;
    const y = b.y;
    b.age += t;
    b.angle += t * 7.4;
    b.x += b.vx * t;
    b.y += b.vy * t - (gravity * t * t) / 2;
    b.z += b.vz * t;
    b.vy -= gravity * t;
    if (!b.scored) {
      if (
        b.vz > 0 &&
        b.z >= boardZ - radius &&
        b.z <= boardZ + radius &&
        Math.abs(b.x) < boardHalfWidth + radius &&
        b.y > 2.9 &&
        b.y < 4.03
      ) {
        b.z = boardZ - radius;
        b.vz *= -0.7;
        b.bank = b.contact = true;
      }
      iron(b);
      if (y >= rim.y && b.y < rim.y) b.short = b.z < rim.z;
      if (
        y >= rim.y &&
        b.y < rim.y &&
        b.vy < 0 &&
        Math.hypot(b.x, b.z - rim.z) < rim.r - radius
      ) {
        b.scored = true;
        b.streak++;
        b.made++;
        const gain = (b.contact ? 2 : 3) + Math.min(3, b.streak - 1);
        b.points += gain;
        b.last =
          (b.bank ? "Bank" : b.contact ? "Bucket" : "Swish") + "  +" + gain;
      }
    }
    if (b.scored) {
      b.net += t;
      b.vx *= Math.exp(-16 * t);
      b.vz *= Math.exp(-22 * t);
      b.x *= Math.exp(-8 * t);
      b.z = rim.z + (b.z - rim.z) * Math.exp(-8 * t);
    }
    if (b.y < 0.38 || Math.abs(b.x) > 2.2 || b.age > 2.55 || b.z < -0.2) {
      if (!b.scored) {
        b.streak = 0;
        b.last = b.bank
          ? "Off the glass"
          : b.contact
            ? "Off the rim"
            : Math.abs(b.x) > 0.36
              ? "Wide"
              : b.short
                ? "Short"
                : "Long";
      }
      b.attempts++;
      resetBall(b);
      return;
    }
  }
}
