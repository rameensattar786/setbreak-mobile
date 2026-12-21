import type { Play } from "./games";
import { puzzle } from "./puzzles";

export type Plate = 45 | 35 | 25 | 10 | 5 | 2.5;
export type Load = { bar: 45 | 35; plates: Plate[] };
export const firstLoad: Load = { bar: 45, plates: [45] };
export const difficulties = [
  "Warm-up",
  "Easy",
  "Medium",
  "Hard",
  "Expert",
  "Elite",
];

export function weight({ bar, plates }: Load) {
  const side = plates.reduce<number>((sum, plate) => sum + plate, 0);
  return { side, total: bar + side * 2 };
}

// Two correct answers unlock another plate per side. A miss changes the
// question without making it harder. Each new size starts with a familiar load.
const starters: Plate[][] = [
  [45],
  [25, 10],
  [45, 25, 10],
  [45, 25, 10, 2.5],
  [45, 45, 25, 10, 5],
  [45, 45, 35, 25, 10, 2.5],
];

function nextLoad(p: Play): Load {
  const previous = p.load ?? firstLoad;
  const size = Math.min(6, 1 + Math.floor(p.score / 20));
  const bar = p.q.round % 3 === 2 ? 35 : 45;
  if (size > previous.plates.length)
    return { bar: size === 4 ? 45 : bar, plates: starters[size - 1] };
  if (size === 1)
    return { bar, plates: [[45, 25, 10, 35, 5][p.q.round % 5] as Plate] };

  // Extra full plates allow repeated 45s. Keep fractional plates for later.
  const rack: Plate[] = [45, 45, 35, 25, 10, 5];
  if (size >= 3) rack.push(2.5);
  if (size >= 4) rack.push(45, 45);
  const plates: Plate[] = [];
  while (plates.length < size)
    plates.push(rack.splice(Math.floor(Math.random() * rack.length), 1)[0]);
  // A different stack can still have the same answer.
  const load = { bar, plates } satisfies Load;
  if (weight(load).total === weight(previous).total) {
    const index = plates.findIndex((value) => value !== rack[0]);
    plates[index] = rack[0];
  }
  plates.sort((a, b) => b - a);
  return load;
}

export function plateKey(p: Play, key: string) {
  const { q } = p;
  if (key === "Next" && q.feedback) {
    p.q = { ...puzzle(), round: q.round + 1 };
    p.load = nextLoad(p);
  } else if (!q.feedback) {
    if (key === "Check" && q.input) {
      q.won = Number(q.input) === weight(p.load ?? firstLoad).total;
      q.feedback = q.won ? "Correct" : "Not quite";
      if (q.won) p.score += 10;
    } else if (key === "Delete") q.input = q.input.slice(0, -1);
    else if (
      /^[0-9]$/.test(key) &&
      q.input.length < 3 &&
      (q.input || key !== "0")
    )
      q.input += key;
  }
}
