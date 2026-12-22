import { menuFor, type Menu } from "./foods";
import { migrateCourse, tee, type Golf } from "./golf";
import { basket } from "./arcade";
import { tower } from "./tower";
import { startTrivia, type Trivia } from "./trivia";
import { dealLetters, restoreLetters } from "./letters";
import { puzzle } from "./puzzles";
import { repRound, restoreRep, type RepRound } from "./repdoku";
import type { State, Rest } from "./workout";
export const games = [
  "Mini Golf",
  "Basketball Flick",
  "Plate Stack",
  "Repdoku",
  "Fitness Trivia",
  "Guess the Calories",
  "Letter Lift",
] as const;
export type Game = (typeof games)[number];

function renameGame(s: State, old: Game, name: Game) {
  if (s.rest?.game === old) s.rest.game = name;
  if (s.last === old) s.last = name;
  if (s.settings.auto === old) s.settings.auto = name;
  if (s.settings.favorites.includes(old))
    s.settings.favorites = [
      ...new Set(s.settings.favorites.map((g) => (g === old ? name : g))),
    ];
  if (s.best[old] !== undefined)
    s.best[name] = Math.max(s.best[name] ?? 0, s.best[old]);
}

// Older saves kept a separate, ordered golf round for the active workout.
function restoreGolf(s: State) {
  const old = "Tournament" as Game,
    golf = "Mini Golf";
  const round = s.games[old] ?? s.active?.course;
  if (round) {
    const play = (s.games[golf] ??= round);
    if (s.rest?.game === old || s.last === old) play.golf = round.golf;
    else play.golf.card = round.golf.card;
    round.golf.card.forEach((strokes, i) => {
      if (strokes) recordHole(play, i, strokes);
    });
    if (s.active) delete s.active.course;
  }
  renameGame(s, old, golf);
  const ball = s.games[golf]?.golf;
  if (ball) migrateCourse(ball);
}

// A saved rest may point to a game that no longer ships with the app.
export function restoreGames(s: State) {
  restoreGolf(s);
  const oldStack = "Tower Stack" as Game;
  if (s.games[oldStack]) s.games["Plate Stack"] ??= s.games[oldStack];
  renameGame(s, oldStack, "Plate Stack");
  const trivia = s.games["Fitness Trivia"];
  if (trivia) startTrivia(trivia);
  const calories = s.games["Guess the Calories"];
  if (calories) menuFor(calories);
  const letters = s.games["Letter Lift"];
  if (letters) restoreLetters(letters);
  const rep = s.games.Repdoku?.rep;
  if (rep) restoreRep(rep);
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
  trivia?: Trivia;
  wordsLeft?: string[];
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
  if (g === "Fitness Trivia") startTrivia(p);
  if (g === "Guess the Calories") menuFor(p);
  if (g === "Letter Lift") p.wordsLeft ??= dealLetters();
  if (g === "Repdoku") p.rep ??= repRound();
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
  if (g === "Repdoku" && p.rep)
    p.rep = repRound(p.rep.level, p.rep.zones, p.rep.upcoming);
  const round = p.q.round + 1,
    { index, card } = p.golf;
  Object.assign(p, createPlay());
  p.q.round = round;
  p.golf = tee(index, card);
}
