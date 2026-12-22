import test from "node:test";
import assert from "node:assert/strict";
import {
  guide,
  holes,
  idleSpin,
  migrateCourse,
  moving,
  putt,
  scorecard,
  roll,
  tee,
  type Golf,
  type Impact,
} from "../src/golf";
import { createPlay, recordHole, retry } from "../src/games";

// Actual drag vectors in course units, starting at the initial bar angle.
// Play straight through the course, including the layup on Avalanche.
const shots: [number, number][][] = [
  [[30, -69]],
  [[-77, -69]],
  [[-2, -87]],
  [[-49, -75]],
  [[2, -82]],
  [[89, -53]],
  [[0, -73]],
  [[49, -94]],
  [[75, -85]],
  [[34, -62]],
  [[-7, -55]],
  [[-3, -105]],
  [
    [114, 18],
    [-32, 111],
  ],
  [[-41, -65]],
  [[80, -43]],
  [[-64, -99]],
  [[-111, 27]],
  [[47, -93]],
];

for (const fps of [30, 60, 120]) {
  test("complete all 18 holes at " + fps + " fps", () => {
    const b = tee();
    for (const [level, h] of holes.entries()) {
      let cups = 0;
      for (const [dx, dy] of shots[level]) {
        putt(b, dx, dy);
        for (let frame = 0; frame < fps * 8 && moving(b); frame++) {
          if (roll(b, 1 / fps)) cups++;
        }
      }
      assert.equal(cups, 1, h.name);
      assert.equal(b.index, (level + 1) % holes.length, h.name);
      assert.equal(b.card[level], shots[level].length);
    }
    assert.equal(b.card.length, 18);
    assert.deepEqual(scorecard(b.card), { count: 18, net: 19 - 48 });
  });
}

function shot(b: Golf, x: number, y: number, dt = 8) {
  const effects: Impact[] = [];
  putt(b, x, y);
  roll(b, dt, (kind) => effects.push(kind));
  return effects;
}
test("Twin Gates has a clear line, and both visible banks deflect a ball", () => {
  const b = tee(6);
  assert.deepEqual(shot(b, 0, -73), ["cup"]);
  for (const x of [121, 219]) {
    const ball = { ...tee(6), x, y: 220 };
    const effects = shot(ball, 0, -60, 0.17);
    assert.deepEqual(effects, ["bank"]);
    assert.ok(ball.vy > 0);
  }
});
test("a dumbbell rebounds at the edge of the end weight and closer in at the grip", () => {
  const [grip, , weight] = holes[0].bars[0];
  const nx = (weight.x2 - weight.x1) / 16,
    ny = (weight.y2 - weight.y1) / 16;
  for (const [x, y, gap] of [
    [grip.x2, grip.y2, 23],
    [(grip.x1 + grip.x2) / 2, (grip.y1 + grip.y2) / 2, 11.5],
  ]) {
    const b = { ...tee(), x: x + nx * (gap + 2), y: y + ny * (gap + 2) };
    assert.deepEqual(shot(b, -50 * nx, -50 * ny, 1 / 180), []);
    const hits: Impact[] = [];
    roll(b, 1 / 180, (kind) => hits.push(kind));
    assert.deepEqual(hits, ["bank"]);
    assert.ok(Math.abs(Math.hypot(b.x - x, b.y - y) - gap) < 0.001);
    assert.ok(b.vx * nx + b.vy * ny > 0);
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
test("a rotating bar banks a shot, and never sweeps a stationary ball", () => {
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
  roll(saved, 0.16);
  const checkpoint = JSON.parse(JSON.stringify(saved));
  migrateCourse(saved);
  assert.deepEqual(saved, checkpoint);
  p.golf = saved;
  recordHole(p, 6, 2);
  recordHole(p, 6, 1);
  recordHole(p, 6, 4);
  retry(p, "Mini Golf");
  assert.deepEqual(p.golf, tee(6, saved.card));
  assert.equal(p.golfBests?.[6], 1);
});

test("a ball must enter the cup slowly, even when it slows down inside", () => {
  const fast = { ...tee(6), y: 85.1, vy: -201, strokes: 1 };
  const impacts: Impact[] = [];
  assert.equal(
    roll(fast, 0.13, (kind) => impacts.push(kind)),
    false,
  );
  assert.ok(fast.y < 63 && Math.abs(fast.vy) < 200);
  assert.deepEqual(impacts, ["fast"]);
  assert.equal(fast.index, 6);
  const soft = { ...tee(6), y: 85.1, vy: -195, strokes: 1 };
  assert.equal(roll(soft, 0.02), true);
  assert.deepEqual(shot(tee(6), 0, -79), ["fast", "bank", "cup"]);
});

test("aim ignores rotating barbells while a real shot still hits them", () => {
  const ball = tee(2);
  const dots = guide(ball, 0, -65);
  assert.equal(dots.length, 17);
  assert.ok(
    dots.every((p, i) => p.x === ball.x && (!i || p.y < dots[i - 1].y)),
  );
  assert.ok(dots.at(-1)!.y < holes[2].spinner!.y);
  assert.deepEqual(guide({ ...ball, spin: Math.PI / 2 }, 0, -65), dots);
  assert.deepEqual(ball, tee(2));
  assert.ok(shot(ball, 0, -65).includes("spring"));
});

test("the workout card counts each hole once and keeps the lowest score after a reload", () => {
  const b = tee(6);
  b.strokes = 2;
  shot(b, 0, -73);
  const card = JSON.parse(JSON.stringify(b.card));
  const replay = tee(6, card);
  assert.deepEqual(scorecard(card), { count: 1, net: 3 - holes[6].par });
  replay.y = 119;
  guide(replay, 0, -30);
  assert.equal(card[6], 3);
  shot(replay, 0, -30);
  assert.deepEqual(scorecard(replay.card), { count: 1, net: 1 - holes[6].par });
  const worse = tee(6, replay.card);
  worse.strokes = 1;
  shot(worse, 0, -73);
  assert.deepEqual(worse.card, replay.card);
});
