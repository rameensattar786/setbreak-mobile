import test from "node:test";
import assert from "node:assert/strict";
import {
  fresh,
  start,
  complete,
  duration,
  allowance,
  extend,
  reconcile,
  finish,
  previous,
  delta,
  undo,
  convert,
  valid,
  type Day,
} from "../src/workout";
import { launch, canPlay, restoreGames, createPlay } from "../src/games";
import { putt, roll, moving, tee } from "../src/golf";
function runningTest(s: ReturnType<typeof fresh>) {
  return s.rest;
}
const day: Day = {
  title: "Push",
  training: true,
  lifts: [{ id: "press", name: "Bench", target: "8", sets: 3 }],
};
function fixture(seconds = 180) {
  const s = fresh();
  s.settings.duration = seconds;
  start(s, day, 0);
  Object.assign(s.active!.moves[0].rows[0], { weight: "185", reps: "8" });
  complete(s, 0, 0, 0);
  return s;
}
test("exact seconds, validation and no duplicate sets", () => {
  for (const n of [120, 121, 150, 180]) {
    const s = fixture(n);
    assert.equal(s.rest?.end, n * 1000);
    assert.equal(complete(s, 0, 0, 100), false);
    assert.equal(s.rest?.end, n * 1000);
  }
  for (const n of [119, 181, 180.1, NaN, 0]) assert.throws(() => duration(n));
});
test("original deadline, frozen input, optional extension and final expiry", () => {
  const s = fixture();
  const r = s.rest!,
    id = r.id;
  launch(s, r, "Mini Golf");
  assert.equal(extend(s, id, 179999), false);
  assert.equal(reconcile(s, 165000), "warning");
  assert.equal(reconcile(s, 165500), undefined);
  assert.equal(canPlay(s, id, r.end, "Mini Golf", 180000), false);
  assert.equal(reconcile(s, 180000), "end");
  assert.equal(reconcile(s, 181000), undefined);
  assert.equal(allowance(r, 185000), 25000);
  assert.ok(extend(s, id, 185000));
  assert.equal(r.end, 210000);
  assert.ok(!extend(s, id, 186000));
  assert.equal(canPlay(s, id, 180000, "Mini Golf", 187000), false);
  assert.equal(reconcile(s, 210000), "end");
  assert.equal(allowance(r, 210000), 0);
});
test("background, denied notifications, undo/redo and early exit", () => {
  const s = JSON.parse(JSON.stringify(fixture()));
  assert.equal(s.settings.alerts, false);
  assert.equal(reconcile(s, 211000), "end");
  assert.equal(allowance(s.rest, 211000), 0);
  undo(s, 0, 0);
  assert.ok(complete(s, 0, 0, 300000));
  assert.equal(s.rest, undefined);
  const a = fixture();
  const id = a.rest!.id;
  delete a.rest;
  assert.ok(!extend(a, id, 180001));
});
test("history is stable across template edits, units and different routines", () => {
  const s = fixture();
  for (const [i, w, r] of [
    [1, 185, 7],
    [2, 175, 9],
  ]) {
    delete s.rest;
    Object.assign(s.active!.moves[0].rows[i], {
      weight: String(w),
      reps: String(r),
    });
    assert.ok(complete(s, 0, i, i * 200000));
  }
  assert.ok(!runningTest(s));
  finish(s, 450000);
  start(s, { ...day, title: "Upper" }, 460000);
  const m = s.active!.moves[0];
  assert.deepEqual(
    m.rows.map((e) => [e.weight, e.reps, e.done]),
    [
      ["185", "8", false],
      ["185", "7", false],
      ["175", "9", false],
    ],
  );
  m.rows[0].reps = "9";
  assert.equal(
    delta(m.rows[0], previous(s, "press", 0), "lb"),
    "+1 rep at 185 lb",
  );
  m.rows[0].weight = "187.5";
  assert.equal(
    delta(m.rows[0], previous(s, "press", 0), "lb"),
    "+2.5 lb · +1 rep",
  );
  s.settings.games = false;
  complete(s, 0, 0, 461000);
  assert.equal(s.rest?.mode, "timer");
  finish(s, 470000);
  s.settings.unit = "kg";
  s.plan[0].title = "New";
  assert.equal(previous(s, "press", 1), undefined);
  assert.equal(previous(s, "press", 0)?.weight, convert("187.5", "lb", "kg"));
  assert.equal(s.history[1].moves[0].rows[0].weight, "185");
  assert.ok(valid({ weight: "BW", reps: "12", done: false }));
});
test("mid-shot checkpoint persists across switching, expiry and reload", () => {
  const s = fixture(),
    b = launch(s, s.rest!, "Mini Golf").golf;
  putt(b, -95, -30);
  roll(b, 0.25);
  assert.ok(moving(b));
  launch(s, s.rest!, "Plate Stack");
  reconcile(s, 180000);
  const copy = JSON.parse(JSON.stringify(s));
  extend(copy, copy.rest.id, 181000);
  const restored = launch(copy, copy.rest, "Mini Golf").golf;
  assert.deepEqual(restored, b);
  roll(restored, 0.02);
  assert.notEqual(restored.x, b.x);
  assert.equal(restored.strokes, 1);
});

test("Plate Stack keeps a saved tower, best score and game preferences", () => {
  const old = JSON.parse(JSON.stringify(fixture()));
  const play = createPlay();
  play.stack.level = 9;
  old.games["Tower Stack"] = play;
  old.best["Tower Stack"] = 38;
  old.settings.favorites = ["Mini Golf", "Tower Stack"];
  old.settings.auto = old.last = old.rest.game = "Tower Stack";
  old.rest.mode = "game";
  restoreGames(old);
  assert.deepEqual(old.games, { "Plate Stack": play });
  assert.deepEqual(old.best, { "Plate Stack": 38 });
  assert.deepEqual(old.settings.favorites, ["Mini Golf", "Plate Stack"]);
  assert.equal(old.settings.auto, "Plate Stack");
  assert.equal(old.last, "Plate Stack");
  assert.equal(old.rest.game, "Plate Stack");
  assert.equal(old.rest.mode, "game");
  const reloaded = JSON.parse(JSON.stringify(old));
  restoreGames(reloaded);
  assert.deepEqual(reloaded, old);
});

test("the active tournament shot, scorecard and preferences merge into Mini Golf", () => {
  const s = fixture();
  const golf = launch(s, s.rest!, "Mini Golf");
  golf.golfBests = [1, 4];
  const old = JSON.parse(JSON.stringify(s));
  const round = createPlay();
  round.golf = tee(2, [2, 3]);
  putt(round.golf, 0, -40);
  roll(round.golf, 0.12);
  old.games.Tournament = old.active.course = round;
  old.settings.favorites = ["Tournament", "Mini Golf", "Tower Stack"];
  old.settings.auto = old.last = old.rest.game = "Tournament";
  old.best.Tournament = 2;
  restoreGames(old);
  assert.equal(old.last, "Mini Golf");
  assert.equal(old.settings.auto, "Mini Golf");
  assert.equal(old.rest.game, "Mini Golf");
  assert.deepEqual(old.settings.favorites, ["Mini Golf", "Plate Stack"]);
  assert.deepEqual(old.games["Mini Golf"].golf, round.golf);
  assert.deepEqual(old.games["Mini Golf"].golfBests, [1, 3]);
  assert.equal(old.active.course, undefined);
  assert.equal(old.games.Tournament, undefined);
  assert.equal(old.best["Mini Golf"], 2);
  const reloaded = JSON.parse(JSON.stringify(old));
  restoreGames(reloaded);
  assert.deepEqual(reloaded, old);
  finish(reloaded, 300000);
  assert.deepEqual(reloaded.games["Mini Golf"].golf.card, []);
  assert.deepEqual(reloaded.games["Mini Golf"].golfBests, [1, 3]);
  assert.equal(reloaded.history[0].course, undefined);
});
test("merging a separate scorecard keeps the most recent Mini Golf shot", () => {
  const s = fixture();
  const play = launch(s, s.rest!, "Mini Golf");
  putt(play.golf, 0, -71);
  const old = JSON.parse(JSON.stringify(s));
  old.games.Tournament = { ...createPlay(), golf: tee(18, Array(18).fill(3)) };
  restoreGames(old);
  assert.deepEqual(old.games["Mini Golf"].golf, {
    ...play.golf,
    card: Array(18).fill(3),
  });
});
