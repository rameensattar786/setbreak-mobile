import test from "node:test";
import assert from "node:assert/strict";
import {
  guide,
  holes,
  idleSpin,
  migrateCourse,
  moving,
  putt,
  relative,
  roll,
  tee,
  type Golf,
  type Impact,
} from "../src/golf";
import { createPlay, recordHole, retry } from "../src/games";

// Actual drag vectors in course units, starting at the initial blade angle.
// Play straight through a tournament, including the layup on Avalanche.
const shots: [number, number][][] = [
  [[33, -72]],
  [[-77, -69]],
  [[-3, -85]],
  [[-41, -67]],
  [[2, -82]],
  [[89, -53]],
  [[0, -79]],
  [[49, -94]],
  [[77, -86]],
  [[40, -68]],
  [[-6, -55]],
  [[-4, -109]],
  [
    [114, 18],
    [67, -32],
  ],
  [[-42, -67]],
  [[80, -43]],
  [[-57, -104]],
  [[-112, 27]],
  [[44, -90]],
];

for (const fps of [30, 60, 120]) {
  test("complete all 18 tournament holes at " + fps + " fps", () => {
    const b = tee();
    for (const [level, h] of holes.entries()) {
      let cups = 0;
      for (const [dx, dy] of shots[level]) {
        putt(b, dx, dy);
        for (let frame = 0; frame < fps * 8 && moving(b); frame++) {
          if (roll(b, 1 / fps, true)) cups++;
        }
      }
      assert.equal(cups, 1, h.name);
      assert.equal(b.index, level + 1, h.name);
      assert.equal(b.card[level], shots[level].length);
    }
    assert.equal(b.card.length, 18);
    assert.equal(relative(b), 19 - 48);
  });
}

function shot(b: Golf, x: number, y: number, dt = 8) {
  const effects: Impact[] = [];
  putt(b, x, y);
  roll(b, dt, false, (kind) => effects.push(kind));
  return effects;
}
test("Twin Gates has a clear line, and both visible banks deflect a ball", () => {
  const b = tee(6);
  assert.deepEqual(shot(b, 0, -79), ["cup"]);
  for (const x of [121, 219]) {
    const ball = { ...tee(6), x, y: 220 };
    const effects = shot(ball, 0, -60, 0.17);
    assert.deepEqual(effects, ["bank"]);
    assert.ok(ball.vy > 0);
  }
});
test("preview follows the first bank without changing the shot", () => {
  const b = tee(1);
  const dots = guide(b, 0, -82);
  assert.ok(dots.some((p, i) => i > 0 && p.y > dots[i - 1].y));
  assert.ok(dots.every((p) => p.y >= 220));
  assert.deepEqual(b, tee(1));
  putt(b, 1, 2);
  assert.deepEqual(b, tee(1));
});
test("water restores the actual lie and counts one stroke", () => {
  const b = { ...tee(4), x: 170, y: 303 };
  assert.deepEqual(shot(b, 0, -60), ["water"]);
  assert.deepEqual([b.x, b.y, b.strokes, moving(b)], [170, 303, 1, false]);
});
test("rough slows the ball more than fairway, and bumpers kick it back", () => {
  const rough = { ...tee(), x: 89, y: 272 },
    green = { ...tee(), x: 160, y: 272 };
  shot(rough, 0, -30, 0.1);
  shot(green, 0, -30, 0.1);
  assert.ok(rough.y > green.y && Math.abs(rough.vy) < Math.abs(green.vy));
  const bumper = { ...tee(), x: 234, y: 204 };
  assert.deepEqual(shot(bumper, 0, -70, 0.08), ["spring"]);
  assert.ok(bumper.vy > 0);
});
test("boost pads fire once and paired portals preserve direction without looping", () => {
  const boosted = tee(5);
  assert.deepEqual(shot(boosted, 0, -70, 0.38), ["boost"]);
  assert.ok(boosted.vy < -400);
  const warp = tee(7);
  assert.deepEqual(shot(warp, 0, -60, 0.24), ["warp", "warp"]);
  assert.ok(warp.x === 249 && warp.y < 153 && warp.vy < 0);
});
test("a moving blade banks a shot, and never sweeps a stationary ball", () => {
  const b = tee(2);
  assert.ok(idleSpin(b, 0.1));
  assert.ok(shot(b, 0, -65).includes("spring"));
  assert.equal(moving(b), false);
  const close = { ...tee(2), x: 170, y: 243 };
  assert.equal(idleSpin(close, 0.5), false);
  assert.equal(close.spin, 0);
});
test("old courses keep scores, retries use the right tee and records only improve", () => {
  const p = createPlay();
  const saved = {
    x: 25,
    y: 302,
    index: 6,
    vx: 57,
    vy: 23,
    strokes: 2,
    card: [1, 2, 2, 3, 3, 2],
  } as Golf;
  migrateCourse(saved);
  assert.deepEqual(saved, { ...tee(6, saved.card), strokes: 2 });
  putt(saved, 0, -80);
  roll(saved, 0.16, true);
  const checkpoint = JSON.parse(JSON.stringify(saved));
  migrateCourse(saved);
  assert.deepEqual(saved, checkpoint);
  p.golf = saved;
  recordHole(p, 6, 2);
  recordHole(p, 6, 1);
  recordHole(p, 6, 4);
  retry(p, "Mini Golf");
  assert.deepEqual(p.golf, tee(6));
  assert.equal(p.golfBests?.[6], 1);
});
