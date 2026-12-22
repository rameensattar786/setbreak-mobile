import type { Play } from "./games";
import { commonWords, fitnessWords } from "./letterWords";
import { puzzle, shuffle } from "./puzzles";

// The old game cycled through these 42 answers in order.
const original =
  "SQUAT LEMON PRESS PLANK TRAIN FIELD SWING STEEL REACH CHAIR PULSE CLIMB TRACK POWER WATER DRIVE BENCH BRICK CABLE LIGHT APPLE GRAPE BREAD READY CRANE BRAVE STONE TOWER SMART RHYME CLEAN BLOOM GRIND CHALK SPORT FLOOR SPEED STAND FRAME GRASP LEVEL STAGE".split(
    " ",
  );

export function dealLetters(played: string[] = [], last?: string) {
  const seen = new Set(played);
  const fitness = shuffle(
    fitnessWords.filter((word) => !seen.has(word)),
    last,
  );
  const common = shuffle(
    commonWords.filter((word) => !seen.has(word)),
    last,
  );
  // Start with a fitness word and distribute the rest evenly, including
  // when an older player's completed words change the ratio.
  const deck: string[] = [];
  let from = 0;
  for (const [i, word] of fitness.entries()) {
    const to = Math.round(((i + 1) * common.length) / fitness.length);
    deck.push(word, ...common.slice(from, to));
    from = to;
  }
  return deck;
}

export function restoreLetters(p: Play) {
  if (p.wordsLeft) return;
  const { round, guesses, input, feedback, hint } = p.q;
  const current = original[round % original.length];
  p.wordsLeft = dealLetters(original.slice(0, round + 1));
  // Preserve guesses and hints even if the old list had already wrapped.
  if (round < original.length || guesses.length || input || feedback || hint)
    p.wordsLeft.unshift(current);
}

export function nextWord(p: Play, current: string) {
  const { q, wordsLeft } = p;
  if (wordsLeft?.[0] !== current || (!q.won && q.guesses.length < 6)) return;
  wordsLeft.shift();
  if (!wordsLeft.length) p.wordsLeft = dealLetters([], current);
  p.q = { ...puzzle(), round: q.round + 1 };
}
