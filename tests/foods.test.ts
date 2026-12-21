import test from "node:test";
import assert from "node:assert/strict";
import { createPlay } from "../src/games";
import {
  checkEstimate,
  currentFood,
  everyday,
  fastFood,
  foodModes,
  menuFor,
  nextFood,
  setEstimate,
} from "../src/foods";

test("Foods identify the item, measure, source and calories", () => {
  assert.ok(everyday.length >= 60 && fastFood.length >= 60);
  assert.ok(new Set(fastFood.map((f) => f.source)).size >= 5);
  const foods = [...everyday, ...fastFood];
  assert.equal(
    new Set(foods.map((f) => f.source + ":" + f.name)).size,
    foods.length,
  );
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

for (const mode of foodModes)
  test(
    mode + " gives the full menu before repeating, even after a reload",
    () => {
      let p = createPlay();
      nextFood(p, mode);
      const count =
        mode === "Mixed"
          ? everyday.length + fastFood.length
          : mode === "Everyday"
            ? everyday.length
            : fastFood.length;
      const seen = new Set<string>();
      const first = currentFood(p);
      for (let i = 0; i < count; i++) {
        const { food, restaurant } = currentFood(p);
        assert.equal(
          restaurant,
          mode === "Mixed" ? i % 2 === 1 : mode === "Fast food",
        );
        seen.add(food.source + food.name);
        setEstimate(p, String(food.kcal));
        p = JSON.parse(JSON.stringify(p));
        checkEstimate(p);
        checkEstimate(p);
        setEstimate(p, "1");
        assert.equal(p.q.input, String(food.kcal));
        assert.equal(p.score, (i + 1) * 100);
        nextFood(p);
        assert.equal(p.q.round, i + 1);
        assert.equal(p.q.input, "");
      }
      assert.equal(seen.size, count);
      assert.deepEqual(currentFood(p), first);
    },
  );

test("Switches preserve progress in both lists and cannot score a food twice", () => {
  const p = createPlay();
  checkEstimate(p);
  assert.equal(p.q.feedback, "");
  setEstimate(p, "19x0");
  nextFood(p, "Everyday");
  assert.equal(p.q.input, "190");
  checkEstimate(p);
  nextFood(p, "Fast food");
  assert.equal(currentFood(p).food.name, "Double-Double");
  setEstimate(p, "12345");
  assert.equal(p.q.input, "1234");
  nextFood(p, "Everyday");
  assert.equal(currentFood(p).food.name, "Hard-boiled eggs");
  assert.equal(p.q.input, "");
  assert.equal(p.score, 100);
  assert.equal(p.q.round, 1);
  nextFood(p, "Fast food");
  setEstimate(p, "600");
  checkEstimate(p);
  assert.equal(p.score, 198);
  nextFood(p, "Mixed");
  assert.equal(currentFood(p).food.name, "Hard-boiled eggs");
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
