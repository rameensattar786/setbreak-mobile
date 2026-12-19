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
import { tower, drop, slide, basket, flight, flick } from "../src/arcade";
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
test("exact overlap, perfect drop, speed increase and complete miss", () => {
  const t = tower();
  slide(t, 0.5);
  assert.ok(t.x > 0);
  t.x = 50;
  drop(t);
  assert.equal(t.points, 2);
  t.x = 92;
  drop(t);
  assert.deepEqual(t.blocks[2], { x: 92, w: 156 });
  t.x = 144;
  drop(t);
  t.x = 0;
  drop(t);
  assert.ok(t.over);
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
