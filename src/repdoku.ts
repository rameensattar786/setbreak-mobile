import { repBoards } from "./repBoards";
import { shuffle } from "./puzzles";

// Deal short runs from each size so Elite boards are reachable early.
function dealBoards(skip = 0) {
  const sizes = Array.from({ length: 6 }, () => [] as number[]);
  for (let i = skip; i < repBoards.length; i++)
    sizes[Math.sqrt(repBoards[i].length) - 5].push(i);
  for (const group of sizes) shuffle(group);
  const order: number[] = [];
  while (sizes.some((group) => group.length))
    for (const group of sizes) order.push(...group.splice(0, 4));
  return order;
}

// First-time players start on the guided board with a single gold tile.
export function repRound(
  level = 1,
  zones = repBoards[0],
  upcoming = dealBoards(1),
) {
  return {
    level,
    zones,
    upcoming,
    cells: "-".repeat(zones.length),
    history: [] as string[],
    marking: false,
    hints: 3,
    hint: -1,
  };
}
export type RepRound = ReturnType<typeof repRound>;

function drawBoard(level: number, order: number[]) {
  return repRound(level, repBoards[order[0]], order.slice(1));
}

export function nextRep(q: RepRound) {
  if (bells(q.cells).length !== Math.sqrt(q.zones.length)) return q;
  return drawBoard(q.level + 1, q.upcoming.length ? q.upcoming : dealBoards());
}

export function restoreRep(q: RepRound) {
  if (q.upcoming) return;
  // Old saves played the first 60 in order, rotating them on each replay.
  const original = 60;
  const upcoming = dealBoards(Math.min(q.level, original));
  if (
    q.level > original &&
    !q.history.length &&
    q.hints === 3 &&
    !q.marking &&
    !/[ox]/.test(q.cells)
  ) {
    Object.assign(q, drawBoard(q.level, upcoming));
    return;
  }
  let zones = repBoards[(q.level - 1) % original];
  const size = Math.sqrt(zones.length);
  const turns = Math.floor((q.level - 1) / original) % 4;
  for (let j = 0; j < turns; j++)
    zones = [...zones]
      .map(
        (_, i) => zones[(size - 1 - (i % size)) * size + Math.floor(i / size)],
      )
      .join("");
  q.zones = zones;
  q.upcoming = upcoming;
}

export function bells(cells: string) {
  const positions: number[] = [];
  for (let i = 0; i < cells.length; i++)
    if (cells[i] === "o") positions.push(i);
  return positions;
}

export function blocked(zones: string, placed: number[], i: number) {
  const size = Math.sqrt(zones.length);
  for (const j of placed) {
    if (i === j) continue;
    const x = Math.abs((i % size) - (j % size)),
      y = Math.abs(Math.floor(i / size) - Math.floor(j / size));
    if (!y) return "This row already has a kettlebell.";
    if (!x) return "This column already has a kettlebell.";
    if (x === 1 && y === 1) return "Kettlebells can’t touch diagonally.";
    if (zones[i] === zones[j]) return "This color already has a kettlebell.";
  }
  return "";
}

// Stop after a second solution so the same search can verify the level pack.
export function solutions(zones: string) {
  const size = Math.sqrt(zones.length);
  const found: number[][] = [],
    path: number[] = [];
  function place(row: number) {
    if (row === size) {
      found.push([...path]);
      return;
    }
    for (let col = 0; col < size && found.length < 2; col++) {
      const i = row * size + col;
      if (blocked(zones, path, i)) continue;
      path.push(i);
      place(row + 1);
      path.pop();
    }
  }
  place(0);
  return found;
}

export function hintRep(q: RepRound) {
  const zones = q.zones,
    placed = bells(q.cells);
  if (!q.hints || q.hint >= 0 || placed.length === Math.sqrt(zones.length))
    return;
  const [answer] = solutions(zones);
  // Resolve a bad placement before suggesting a square it might block.
  const wrong = placed.find((i) => !answer.includes(i));
  q.hint = wrong ?? answer.find((i) => !placed.includes(i))!;
  q.hints--;
  q.marking = false;
}

// A score is awarded exactly once, on the move that closes the board.
export function playRep(q: RepRound, i: number, mark = q.marking) {
  const zones = q.zones,
    size = Math.sqrt(zones.length);
  const placed = bells(q.cells);
  if (!q.cells[i] || placed.length === size) return 0;
  if (blocked(zones, placed, i) && !(mark && q.cells[i] === "x")) return 0;
  const next =
    q.cells[i] === "o" ? "-" : mark ? (q.cells[i] === "x" ? "-" : "x") : "o";
  q.history.push(q.cells);
  if (q.history.length > 100) q.history.shift();
  q.cells = q.cells.slice(0, i) + next + q.cells.slice(i + 1);
  q.hint = -1;
  return next === "o" && placed.length + 1 === size ? size * 10 : 0;
}

export function undoRep(q: RepRound) {
  if (!q.history.length || bells(q.cells).length === Math.sqrt(q.cells.length))
    return;
  q.cells = q.history.pop()!;
  q.hint = -1;
}
