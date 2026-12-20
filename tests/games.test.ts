import test from "node:test";
import assert from "node:assert/strict";
import { bodyFront } from "react-native-body-highlighter/dist/assets/bodyFront";
import { bodyBack } from "react-native-body-highlighter/dist/assets/bodyBack";
import {
  muscles,
  foods,
  closeness,
  marks,
  sequence,
  quiz,
  targets,
} from "../src/puzzles";
import { games, retry, canPlay, launch } from "../src/games";
import { basket, flight, flick } from "../src/arcade";
import {
  tower,
  drop,
  slide,
  speed,
  axis,
  top,
  base,
  upgradeTower,
} from "../src/tower";
import { fresh, start, complete } from "../src/workout";
test("basket scores once on descent, rebounding off a rim and backboard works", () => {
  const b = basket();
  b.x = b.hoop;
  b.y = 95;
  b.vy = 180;
  flight(b, 0.2);
  assert.equal(b.points, 3);
  assert.equal(b.streak, 1);
  b.y = 95;
  flight(b, 0.2);
  assert.equal(b.points, 3);
  const rim = basket();
  rim.x = rim.hoop + 30;
  rim.y = 102;
  rim.vy = 160;
  flight(rim, 0.05);
  assert.ok(rim.vy < 0 && rim.contact);
  const board = basket();
  board.x = 231;
  board.y = 70;
  board.vx = 150;
  flight(board, 0.06);
  assert.ok(board.vx < 0);
  const shot = basket();
  flick(shot, 25, -135, 180);
  assert.ok(shot.vy < 0 && shot.vx > 0);
  flight(shot, 4);
  assert.equal(shot.attempts, 1);
});
test("a stack keeps the exact overlap and cuts along alternating axes", () => {
  const s = tower();
  s.offset = 20;
  const right = drop(s)!;
  assert.deepEqual(right.offcut, { x: 50, z: -50, w: 20, d: 100 });
  assert.deepEqual(top(s), { x: -30, z: -50, w: 80, d: 100 });
  assert.equal(axis(s), "z");
  s.offset = -25;
  const back = drop(s)!;
  assert.deepEqual(back.offcut, { x: -30, z: -75, w: 80, d: 25 });
  assert.deepEqual(top(s), { x: -30, z: -50, w: 80, d: 75 });
  assert.equal(s.points, 2);
  s.offset = -80;
  assert.ok(drop(s)?.missed);
  assert.equal(s.level, 2);
  const before = JSON.stringify(s);
  slide(s, 10);
  assert.equal(drop(s), undefined);
  assert.equal(JSON.stringify(s), before);
});
test("perfect drops snap, grow trimmed floors in bounds, and award a bonus every third landing", () => {
  const s = tower();
  s.offset = -16;
  drop(s);
  s.offset = 12;
  drop(s);
  for (const offset of [5, 0, -4]) {
    s.offset = offset;
    const result = drop(s)!;
    assert.ok(result.perfect && !result.offcut);
    assert.equal(result.expanded, offset === -4);
  }
  assert.deepEqual(top(s), { x: -50, z: -44, w: 90, d: 94 });
  assert.equal(s.points, 11);
  for (let i = 0; i < 45; i++) {
    s.offset = 0;
    drop(s);
  }
  assert.equal(s.level, 50);
  assert.equal(s.blocks.length, 20);
  assert.deepEqual(top(s), base);
  assert.equal(s.perfects, 48);
  s.offset = 6;
  drop(s);
  assert.equal(s.combo, 0);
});
test("tower movement reflects across frame boundaries and speeds up with height", () => {
  const a = tower(),
    b = tower();
  slide(a, 7.8);
  for (let i = 0; i < 468; i++) slide(b, 1 / 60);
  assert.ok(Math.abs(a.offset - b.offset) < 1e-7);
  assert.equal(a.direction, b.direction);
  a.offset = 0;
  drop(a);
  assert.ok(speed(a) > speed(b));
  const resumed = JSON.parse(JSON.stringify(a));
  slide(a, 0.25);
  slide(resumed, 0.25);
  assert.deepEqual(a, resumed);
});
test("original flat saves retain height, position and score after upgrade", () => {
  const s = upgradeTower({
    blocks: [
      { x: 52, w: 196 },
      { x: 101, w: 147 },
    ],
    x: 52,
    direction: -1,
    points: 1,
    over: false,
  });
  assert.equal(s.level, 1);
  assert.equal(s.points, 1);
  assert.equal(s.offset, -25);
  assert.deepEqual(top(s), { x: -25, z: -50, w: 75, d: 100 });
  assert.equal(upgradeTower(s), s);
});
test("anatomy answer regions have paired or common SVG paths on the displayed side", () => {
  for (const [slug, , side] of muscles) {
    const p = (side === "front" ? bodyFront : bodyBack).find(
      (x) => x.slug === slug,
    )?.path;
    assert.ok(p?.common?.length || (p?.left?.length && p?.right?.length), slug);
  }
});
test("local question rounds, estimates, distractors and duplicate letters", () => {
  for (let i = 0; i < 75; i++) {
    const { answer, options } = sequence(i);
    assert.ok(options.includes(answer));
    assert.equal(new Set(options).size, 4);
  }
  assert.equal(new Set(quiz.map((q) => q[0])).size, quiz.length);
  assert.ok(
    quiz.every((q) => q.length === 6 && new Set(q.slice(1, 4)).size === 3),
  );
  for (const f of foods) {
    assert.equal(closeness(f[4], f[4]), 100);
    assert.equal(closeness(0, f[4]), 0);
  }
  assert.deepEqual(marks("APPLE", "ALLEY"), ["✓", "↔", "–", "↔", "–"]);
  assert.deepEqual(marks("LEVEL", "EERIE"), ["↔", "✓", "–", "–", "–"]);
  assert.ok(targets.every((w) => w.length === 5));
});
test("every game rejects input at zero, serializes and retries without changing rest", () => {
  const s = fresh();
  start(
    s,
    {
      title: "Test",
      training: true,
      lifts: [{ name: "Row", id: "row", sets: 2, target: "8" }],
    },
    0,
  );
  Object.assign(s.active!.moves[0].rows[0], { weight: "20", reps: "8" });
  complete(s, 0, 0, 0);
  const r = s.rest!;
  for (const g of games) {
    const p = launch(s, r, g);
    p.score = 4;
    p.q.input = "CR";
    assert.ok(canPlay(s, r.id, 150000, g, 149999));
    assert.ok(!canPlay(s, r.id, 150000, g, 150000));
    const restored = JSON.parse(JSON.stringify(s));
    assert.equal(restored.games[g].q.input, "CR");
    retry(p, g);
    assert.equal(p.score, g === "Tournament" ? 4 : 0);
    assert.equal(r.end, 150000);
  }
});
