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
import { launch, canPlay } from "../src/games";
import { holes, tee, putt, roll, moving } from "../src/golf";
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
test("each of the 18 holes can be putted from the tee", () => {
  const shots = [
    [305, -1],
    [300, -3],
    [300, 3],
    [300, -10],
    [300, 10],
    [305, 0],
    [440, 61],
    [370, -50],
    [380, 61],
    [345, -48],
    [385, 49],
    [440, -61],
    [520, -27],
    [470, 72],
    [470, -81],
    [430, 72],
    [540, 72],
    [450, 75],
  ];
  const layups = [
    [47.029858, -43.588649],
    [-44.84692, -48.999412],
    [48.262969, -39.084122],
    [-51.862534, -28.570977],
    [44.84692, -48.999412],
    [-48.612625, -34.767257],
  ];
  for (const i of holes.keys()) {
    const b = tee(i);
    function shoot(x: number, y: number) {
      putt(b, x, y);
      for (let j = 0; j < 400 && moving(b); j++) roll(b, 1 / 60, true);
    }
    if (i >= 12) shoot(layups[i - 12][0], layups[i - 12][1]);
    const [v, j] = shots[i];
    shoot(
      (v * Math.sin((j * Math.PI) / 180)) / 4.4,
      (-v * Math.cos((j * Math.PI) / 180)) / 4.4,
    );
    assert.equal(b.index, i + 1, "Hole " + (i + 1));
    assert.deepEqual(b.card, [i >= 12 ? 2 : 1]);
  }
});
test("mid-shot checkpoint persists across switching, expiry and reload", () => {
  const s = fixture(),
    b = launch(s, s.rest!, "Tournament").golf;
  putt(b, -95, -30);
  roll(b, 0.25, true);
  assert.ok(moving(b));
  launch(s, s.rest!, "Mini Golf");
  reconcile(s, 180000);
  const copy = JSON.parse(JSON.stringify(s));
  extend(copy, copy.rest.id, 181000);
  const restored = launch(copy, copy.rest, "Tournament").golf;
  assert.deepEqual(restored, b);
  roll(restored, 0.02, true);
  assert.notEqual(restored.x, b.x);
  assert.equal(restored.strokes, 1);
});
