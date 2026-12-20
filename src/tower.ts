// Horizontal dimensions in world units. X and Z lie on the two diagonals
// of the projected board. The origin of each slab is its back corner.
export type Slab = { x: number; z: number; w: number; d: number };
export const base: Slab = { x: -50, z: -50, w: 100, d: 100 };
export type Axis = "x" | "z";
export type Stack = {
  version: 2;
  blocks: Slab[];
  level: number;
  points: number;
  combo: number;
  perfects: number;
  offset: number;
  direction: number;
  over: boolean;
  record: boolean;
};
export type Landing = {
  level: number;
  axis: Axis;
  side: number;
  offcut?: Slab;
  perfect: boolean;
  bonus: boolean;
  expanded: boolean;
  missed: boolean;
  earned: number;
};
export const tower = (): Stack => ({
  version: 2,
  blocks: [{ ...base }],
  level: 0,
  points: 0,
  combo: 0,
  perfects: 0,
  offset: -92,
  direction: 1,
  over: false,
  record: false,
});
export const top = (s: Stack) => s.blocks[s.blocks.length - 1];
export const axis = (s: Stack): Axis => (s.level % 2 === 0 ? "x" : "z");
const span = (s: Stack) => (axis(s) === "x" ? top(s).w : top(s).d);
export const aligned = (s: Stack) =>
  Math.abs(s.offset) <= Math.min(5, span(s) * 0.6);
export const movingSlab = (s: Stack): Slab => {
  const block = top(s),
    a = axis(s);
  return { ...block, [a]: block[a] + s.offset };
};
const reach = 108;
// Reduce travel speed on narrow sections without slowing the whole run.
export function speed(s: Stack) {
  const size = span(s);
  return (
    (106 + Math.min(120, s.level * 5.5)) *
    (0.73 + 0.27 * Math.min(1, size / 52))
  );
}

export function slide(s: Stack, dt: number) {
  if (s.over || dt <= 0) return;
  const distance = speed(s) * dt;
  // Fold the full distance instead of losing overshoot on the turning frame.
  const phase = s.direction === 1 ? reach + s.offset : 3 * reach - s.offset;
  const next = (phase + distance) % (4 * reach);
  s.direction = next < 2 * reach ? 1 : -1;
  s.offset = next < 2 * reach ? next - reach : 3 * reach - next;
}

function expand(p: Slab): Slab {
  const x = Math.max(base.x, p.x - 6),
    z = Math.max(base.z, p.z - 6);
  return {
    x,
    z,
    w: Math.min(50, p.x + p.w + 6) - x,
    d: Math.min(50, p.z + p.d + 6) - z,
  };
}

export function drop(s: Stack): Landing | undefined {
  if (s.over) return;
  const a = axis(s),
    size = a === "x" ? "w" : "d";
  const p = top(s),
    moving = movingSlab(s);
  const error = Math.abs(s.offset),
    side = Math.sign(s.offset);
  const outcome: Landing = {
    level: s.level + 1,
    axis: a,
    side,
    perfect: false,
    missed: false,
    bonus: false,
    expanded: false,
    earned: 0,
  };
  if (error >= p[size]) {
    s.over = true;
    outcome.offcut = moving;
    outcome.missed = true;
    return outcome;
  }
  outcome.perfect = aligned(s);
  let placed = { ...p };
  if (outcome.perfect) {
    s.perfects++;
    s.combo++;
    if (s.combo % 3 === 0) {
      outcome.bonus = true;
      placed = expand(p);
      outcome.expanded = placed.w > p.w + 0.001 || placed.d > p.d + 0.001;
    }
  } else {
    s.combo = 0;
    placed[a] = Math.max(p[a], moving[a]);
    placed[size] = p[size] - error;
    const cut = { ...p };
    cut[a] = side > 0 ? p[a] + p[size] : moving[a];
    cut[size] = error;
    outcome.offcut = cut;
  }
  outcome.earned = outcome.bonus ? 5 : outcome.perfect ? 2 : 1;
  s.points += outcome.earned;
  s.level++;
  s.blocks.push(placed);
  // Everything below these floors is outside even the tallest viewport.
  if (s.blocks.length > 20) s.blocks.shift();
  s.offset = -reach;
  s.direction = 1;
  return outcome;
}

type FlatTower = {
  blocks: { x: number; w: number }[];
  x: number;
  direction: number;
  points: number;
  over: boolean;
};
export function upgradeTower(old: Stack | FlatTower): Stack {
  if ("version" in old) return old;
  const s = tower();
  if (!old.blocks.length) return s;
  s.blocks = old.blocks.slice(-20).map((p) => ({
    ...base,
    x: base.x + ((p.x - 52) * 100) / 196,
    w: (p.w * 100) / 196,
  }));
  s.level = old.blocks.length - 1;
  s.points = old.points;
  s.perfects = Math.max(0, s.points - s.level);
  s.over = old.over;
  s.direction = old.direction;
  s.offset = Math.max(
    -reach,
    Math.min(
      reach,
      ((old.x - old.blocks[old.blocks.length - 1].x) * 100) / 196,
    ),
  );
  return s;
}
