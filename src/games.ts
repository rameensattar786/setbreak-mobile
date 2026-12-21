import type { Menu } from "./foods";
import { tee, type Golf } from "./golf";
import { basket } from "./arcade";
import { tower } from "./tower";
import { puzzle } from "./puzzles";
import { repRound, type RepRound } from "./repdoku";
import type { State, Rest } from "./workout";
export const games = [
  "Mini Golf",
  "Tournament",
  "Basketball Flick",
  "Tower Stack",
  "Repdoku",
  "Muscle Anatomy",
  "Fitness Trivia",
  "Guess the Calories",
  "Letter Lift",
] as const;
export type Game = (typeof games)[number];

// A saved rest may point to a game that no longer ships with the app.
export function restoreGames(s: State) {
  const { settings, rest } = s;
  const available = (name: string) => games.some((game) => game === name);
  settings.favorites = settings.favorites.filter(available);
  if (!["picker", "shuffle", "timer", ...games].includes(settings.auto))
    settings.auto = "picker";
  if (s.last && !available(s.last)) delete s.last;
  if (rest?.game && !available(rest.game)) {
    delete rest.game;
    if (rest.mode === "game") rest.mode = settings.games ? "picker" : "timer";
  }
  for (const scores of [s.games, s.best])
    for (const name of Object.keys(scores))
      if (!available(name)) delete scores[name as Game];
}

export type Play = {
  score: number;
  golf: Golf;
  golfBests?: number[];
  court: ReturnType<typeof basket>;
  stack: ReturnType<typeof tower>;
  menu?: Menu;
  rep?: RepRound;
  q: ReturnType<typeof puzzle>;
};
export function recordHole(play: Play, index: number, strokes: number) {
  const bests = (play.golfBests ??= []);
  bests[index] = Math.min(bests[index] ?? Infinity, strokes);
}
export function createPlay(): Play {
  return {
    score: 0,
    golf: tee(),
    court: basket(),
    stack: tower(),
    q: puzzle(),
  };
}
export function launch(s: State, r: Rest, g: Game) {
  s.last = r.game = g;
  r.mode = "game";
  const p = (s.games[g] ??= createPlay());
  if (g === "Repdoku") p.rep ??= repRound();
  if (g === "Tournament" && s.active) s.active.course = p;
  return p;
}
export const countdownMs = 5000;
export function canPlay(
  s: State,
  id: string,
  end: number,
  g: Game,
  now: number,
) {
  const r = s.rest;
  return !!(
    s.active &&
    s.settings.games &&
    r?.id === id &&
    r.end === end &&
    r.mode === "game" &&
    !r.expired &&
    r.game === g &&
    now < end - countdownMs
  );
}
export function retry(p: Play, g: Game) {
  if (g === "Tournament") return;
  if (g === "Repdoku") p.rep = repRound(p.rep?.level);
  const round = p.q.round + 1,
    index = p.golf.index;
  Object.assign(p, createPlay());
  p.q.round = round;
  p.golf = tee(index);
}
