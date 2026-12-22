import test from "node:test";
import assert from "node:assert/strict";
import { createPlay, restoreGames, launch } from "../src/games";
import { fresh, start, complete, finish } from "../src/workout";
import {
  checkEstimate,
  currentFood,
  everyday,
  fastFood,
  foodCount,
  menuComplete,
  menuFor,
  nextFood,
  setEstimate,
} from "../src/foods";

test("Foods identify the item, measure, source and calories", () => {
  assert.ok(everyday.length >= 60 && fastFood.length >= 60);
  assert.ok(new Set(fastFood.map((f) => f.source)).size >= 5);
  const foods = [...everyday, ...fastFood];
  assert.equal(new Set(foods.map((f) => f.name)).size, foods.length);
  assert.equal(new Set(foods.map((f) => f.art)).size, foods.length);
  for (const f of foods) {
    assert.ok(f.source && f.name && f.art);
    assert.ok(Number.isInteger(f.kcal) && f.kcal > 0 && f.kcal < 10000);
    assert.doesNotMatch(f.serving, /⅒|⅕|1\/10|^\d+ (medium|large|small)$/);
    assert.match(f.serving, /^(\d+|[½¾¼]|Half) /);
    if (f.source !== "McDonald’s") assert.match(f.serving, / · [\d.]+ (g|mL)$/);
  }
  assert.deepEqual(
    everyday.find((f) => f.name === "Honeydew melon")?.serving,
    "1 cup diced · 170 g",
  );
});

for (const mode of ["Mixed", "Everyday", "Fast food"] as const)
  test(
    mode +
      " shares a complete no-repeat cycle across reloads and both categories",
    () => {
      let p = createPlay();
      let last = "";
      for (let pass = 0; pass < 2; pass++) {
        const seen = new Set<string>();
        for (let i = 0; i < foodCount; i++) {
          const { food, restaurant } = currentFood(p);
          if (mode === "Mixed") assert.equal(restaurant, i % 2 === 1);
          assert.ok(!seen.has(food.name), food.name);
          assert.notEqual(food.name, last);
          seen.add(food.name);
          last = food.name;
          setEstimate(p, String(food.kcal));
          p = JSON.parse(JSON.stringify(p));
          checkEstimate(p);
          checkEstimate(p);
          setEstimate(p, "1");
          assert.equal(p.q.input, String(food.kcal));
          assert.equal(p.score, (pass * foodCount + i + 1) * 100);
          nextFood(p, menuComplete(menuFor(p), mode) ? "Mixed" : mode);
          assert.equal(p.q.input, "");
          if (menuComplete(menuFor(p), mode)) {
            const active = currentFood(p);
            nextFood(p, mode);
            assert.deepEqual(currentFood(p), active);
            assert.equal(menuFor(p).mode, "Mixed");
          }
        }
        assert.equal(seen.size, foodCount);
        assert.equal(menuFor(p).homeLeft.length, everyday.length);
        assert.equal(menuFor(p).fastLeft.length, fastFood.length);
      }
    },
  );

test("Changing filters keeps a compatible draft and never brings back a skipped food", () => {
  const p = createPlay();
  const first = currentFood(p);
  setEstimate(p, "19x0");
  nextFood(p, "Everyday");
  assert.equal(p.q.input, "190");
  assert.deepEqual(currentFood(p), first);
  nextFood(p, "Fast food");
  const fast = currentFood(p);
  assert.ok(fast.restaurant);
  assert.equal(p.q.input, "");
  setEstimate(p, "12345");
  assert.equal(p.q.input, "1234");
  nextFood(p, "Mixed");
  assert.deepEqual(currentFood(p), fast);
  assert.equal(p.q.input, "1234");
  nextFood(p, "Everyday");
  assert.notEqual(currentFood(p).food, first.food);
  nextFood(p, "Fast food");
  assert.notEqual(currentFood(p).food, fast.food);
  assert.equal(p.score, 0);
});

test("Older menus keep the active portion and stop a completed category from looping", () => {
  const p = createPlay();
  p.menu = { mode: "Mixed", everyday: 2, fast: 3, nextFast: true };
  p.q.input = "300";
  assert.equal(currentFood(p).food, fastFood[3]);
  checkEstimate(p);
  nextFood(p);
  assert.equal(currentFood(p).food, everyday[2]);
  assert.equal(menuFor(p).fastLeft.length, fastFood.length - 4);
  const old = createPlay();
  old.menu = { mode: "Everyday", everyday: everyday.length + 3, fast: 5 };
  assert.equal(currentFood(old).food, fastFood[5]);
  assert.equal(menuComplete(menuFor(old), "Everyday"), true);
  const pending = createPlay();
  pending.menu = { mode: "Fast food", everyday: 20, fast: fastFood.length + 4 };
  pending.q.input = "150";
  assert.equal(currentFood(pending).food, fastFood[4]);
  checkEstimate(pending);
  nextFood(pending);
  assert.equal(currentFood(pending).food, everyday[20]);
});

test("A low score, a score reset and another workout all keep the same food history", () => {
  let s = fresh();
  const day = {
    title: "Pull",
    training: true,
    lifts: [{ id: "row", name: "Row", target: "8", sets: 2 }],
  };
  let first = "";
  for (let i = 0; i < 2; i++) {
    const now = i * 400000;
    start(s, day, now);
    Object.assign(s.active!.moves[0].rows[0], { weight: "20", reps: "8" });
    complete(s, 0, 0, now);
    const p = launch(s, s.rest!, "Guess the Calories");
    nextFood(p, "Everyday");
    assert.equal(menuFor(p).homeLeft.length, everyday.length - i);
    const food = currentFood(p).food;
    assert.notEqual(food.name, first);
    first = food.name;
    setEstimate(p, "0");
    checkEstimate(p);
    nextFood(p);
    p.score = p.q.round = 0;
    finish(s, now + 200000);
    s = JSON.parse(JSON.stringify(s));
    restoreGames(s);
  }
  assert.equal(menuFor(createPlay()).homeLeft.length, everyday.length);
});

test("A guess far outside the serving scores zero without blocking the next round", () => {
  const p = createPlay();
  setEstimate(p, "0");
  checkEstimate(p);
  assert.equal(p.score, 0);
  nextFood(p);
  assert.equal(p.q.round, 1);
});

test("An in-progress fruit question keeps its original portion and score", () => {
  const p = createPlay();
  p.q.round = 7;
  p.q.input = "50";
  assert.equal(currentFood(p).food.name, "Honeydew melon");
  assert.match(currentFood(p).food.serving, /134 g/);
  checkEstimate(p);
  assert.equal(p.score, 100);
  nextFood(p);
  assert.equal(menuFor(p).legacy, undefined);
  assert.equal(p.q.round, 8);
  assert.ok(currentFood(p).restaurant);
});
