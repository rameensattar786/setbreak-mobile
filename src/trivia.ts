import type { Play } from "./games";
import { questions } from "./questions";

const ids = Object.keys(questions);
export const totalQuestions = ids.length;
export type Trivia = {
  deck: string[];
  at: number;
  order: number[];
  picked?: number;
};

// The previous quiz always asked these ten questions in this order.
const original = [
  "biceps",
  "fat",
  "eccentric",
  "knee",
  "protein",
  "triceps",
  "isometric",
  "deltoid",
  "glutes",
  "calf",
];

function shuffle<T>(items: T[]) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

function deal(done: string[], last?: string): Trivia {
  const fresh = shuffle(ids.filter((id) => !done.includes(id)));
  if (last && fresh[0] === last) {
    const i = 1 + Math.floor(Math.random() * (fresh.length - 1));
    [fresh[0], fresh[i]] = [fresh[i], fresh[0]];
  }
  return {
    deck: [...done, ...fresh],
    at: done.length,
    order: shuffle([0, 1, 2]),
  };
}

export function startTrivia(p: Play) {
  const completed = p.q.round + (p.q.feedback ? 1 : 0);
  return (p.trivia ??= deal(original.slice(0, completed)));
}

export function answerTrivia(p: Play, id: string, choice: number) {
  const t = p.trivia!;
  if (
    t.deck[t.at] !== id ||
    t.picked !== undefined ||
    !t.order.includes(choice)
  )
    return;
  t.picked = choice;
  if (choice === 0) p.score++;
}

export function nextTrivia(p: Play, id: string) {
  const t = p.trivia!;
  if (t.deck[t.at] !== id || t.picked === undefined) return;
  if (t.at + 1 === t.deck.length) {
    p.trivia = deal([], id);
    p.score = 0;
  } else {
    t.at++;
    t.order = shuffle([0, 1, 2]);
    delete t.picked;
  }
}
