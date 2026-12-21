import test from "node:test";
import assert from "node:assert/strict";
import { bodyFront } from "react-native-body-highlighter/dist/assets/bodyFront";
import { bodyBack } from "react-native-body-highlighter/dist/assets/bodyBack";
import { muscles, marks, quiz, targets } from "../src/puzzles";
import { games, retry, canPlay, launch, restoreGames } from "../src/games";
import {
  basket,
  boardHalfWidth,
  boardZ,
  flight,
  flick,
  inFlight,
  project,
  radius,
  rim,
  handY,
  hoopY,
  upgradeCourt,
} from "../src/arcade";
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
test("a forward shot recedes, only scores once on descent, and resumes from a checkpoint", () => {
  const b = basket();
  assert.equal(flick(b, 0, 12, 20), false);
  assert.equal(flick(b, 0, -3, 20), false);
  const hand = project(b, 500);
  assert.equal(hand.y, handY(500));
  assert.equal(hand.x, 170);
  assert.ok(flick(b, 0, -150, 180));
  assert.ok(b.vz > 0 && b.vy > 0);
  assert.equal(flick(b, 200, -110, 80), false);
  flight(b, 0.46);
  assert.ok(project(b, 500).r < hand.r);
  assert.ok(b.y > rim.y && b.vy > 0);
  assert.equal(b.points, 0);
  const restored = JSON.parse(JSON.stringify(b));
  flight(restored, 0.68);
  assert.ok(restored.scored && restored.vy < 0);
  assert.equal(restored.points, 3);
  assert.equal(restored.streak, 1);
  flight(restored, 4);
  assert.equal(restored.points, 3);
  assert.equal(restored.made, 1);
  assert.equal(restored.attempts, 1);
  assert.equal(inFlight(restored), false);
  assert.notEqual(project(restored, 500).x, hand.x);
});
test("short, off-centre and hard shots can miss, rebound or bank", () => {
  const shot = (dx: number, rise: number, ms = 165) => {
    const b = basket();
    flick(b, dx, -rise, ms);
    flight(b, 4);
    return b;
  };
  assert.equal(shot(0, 45).last, "Short");
  assert.equal(shot(60, 150).points, 0);
  const iron = shot(12, 140);
  assert.ok(iron.contact && !iron.bank);
  assert.equal(iron.points, 0);
  const bank = shot(0, 325);
  assert.ok(bank.bank && bank.scored);
  assert.equal(bank.points, 2);
  assert.equal(shot(0, 90, 450).points, 0);
  assert.equal(shot(0, 90, 80).points, 3);
});
test("bank shots only bounce when the ball reaches the narrower backboard", () => {
  for (const side of [-1, 1]) {
    const towardBoard = (x: number) => {
      const b = {
        ...basket(),
        x: side * x,
        y: rim.y + 0.24,
        z: boardZ - radius - 0.01,
        vz: 4,
      };
      flight(b, 0.02);
      return b;
    };
    const onBoard = towardBoard(boardHalfWidth - 0.01);
    const wide = towardBoard(boardHalfWidth + radius + 0.01);
    assert.ok(onBoard.bank && onBoard.vz < 0);
    assert.ok(!wide.contact && wide.vz > 0);
  }
});
test("flicks aimed at the visible hoop reach it from all spots on short and tall screens", () => {
  for (const height of [342, 420, 545]) {
    const b = basket();
    for (let i = 0; i < 10; i++) {
      const hand = project(b, height);
      const dx = ((170 - hand.x) * 135) / (hand.y - hoopY(height));
      flick(b, dx, -135, 155, height);
      for (let j = 0; j < 130; j++) flight(b, 1 / 60);
      assert.equal(b.streak, i + 1);
      assert.equal(b.made, i + 1);
      assert.equal(b.attempts, i + 1);
    }
    assert.equal(b.points, 54);
    flick(b, 103, -127, 160, height);
    flight(b, 4);
    assert.equal(b.streak, 0);
    assert.equal(b.points, 54);
    const direct = basket();
    flick(direct, 0, hoopY(height) - handY(height), 90, height);
    flight(direct, 4);
    assert.equal(direct.points, 3);
  }
});
test("legacy basketball scores resume with a stationary ball", () => {
  const b = upgradeCourt({
    points: 27,
    attempts: 9,
    streak: 4,
    scored: true,
    vx: 0,
    vy: 125,
  });
  assert.equal(b.points, 27);
  assert.equal(b.streak, 4);
  assert.equal(inFlight(b), false);
  assert.equal(b.attempts, 10);
  assert.equal(upgradeCourt(b), b);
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
test("local trivia questions, distractors and duplicate letters", () => {
  assert.equal(new Set(quiz.map((q) => q[0])).size, quiz.length);
  assert.ok(
    quiz.every((q) => q.length === 6 && new Set(q.slice(1, 4)).size === 3),
  );
  assert.deepEqual(marks("APPLE", "ALLEY"), ["✓", "↔", "–", "↔", "–"]);
  assert.deepEqual(marks("LEVEL", "EERIE"), ["↔", "✓", "–", "–", "–"]);
  assert.ok(targets.every((w) => w.length === 5));
});
test("retiring a game preserves the rest deadline and other saved games", () => {
  const s = fresh();
  const rest = {
    id: "test",
    start: 0,
    end: 150000,
    original: 150000,
    origin: "0-0",
    extended: false,
    mode: "picker" as const,
  };
  s.rest = rest;
  const saved = launch(s, rest, "Repdoku");
  saved.score = s.best.Repdoku = 50;
  s.settings.favorites = ["Repdoku"];
  const old = JSON.parse(JSON.stringify(s));
  old.settings.favorites.push("Retired");
  old.settings.auto = old.last = old.rest.game = "Retired";
  old.best.Retired = 80;
  old.games.Retired = saved;
  restoreGames(old);
  delete s.last;
  delete s.rest.game;
  s.rest.mode = "picker";
  assert.deepEqual(old, s);
  restoreGames(old);
  assert.deepEqual(old, s);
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
    assert.ok(canPlay(s, r.id, 150000, g, 144999));
    assert.ok(!canPlay(s, r.id, 150000, g, 145000));
    assert.ok(!canPlay(s, r.id, 150000, g, 149999));
    assert.ok(!canPlay(s, r.id, 150000, g, 150000));
    const restored = JSON.parse(JSON.stringify(s));
    assert.equal(restored.games[g].q.input, "CR");
    retry(p, g);
    assert.equal(p.score, g === "Tournament" ? 4 : 0);
    assert.equal(r.end, 150000);
  }
});
