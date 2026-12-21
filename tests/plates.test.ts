import test from "node:test";
import assert from "node:assert/strict";
import { createPlay, retry } from "../src/games";
import { firstLoad, plateKey, weight, type Load } from "../src/plates";

test("Plate Math doubles every plate but counts the 35 or 45 lb bar once", () => {
  const plates: Load["plates"] = [45, 25, 10, 2.5];
  assert.deepEqual(weight({ bar: 45, plates }), { side: 82.5, total: 210 });
  assert.deepEqual(weight({ bar: 35, plates }), { side: 82.5, total: 200 });
  assert.equal(weight({ bar: 35, plates: [45, 45, 10, 5, 2.5] }).total, 250);
});

test("Plate Math keeps an unfinished answer, rejects invalid input and only scores once", () => {
  const p = createPlay();
  for (const key of [
    "Next",
    "Check",
    "0",
    "-",
    "1",
    ".",
    "3",
    "6",
    "8",
    "Delete",
  ])
    plateKey(p, key);
  assert.equal(p.q.input, "13");
  assert.equal(p.q.round, 0);
  const restored = JSON.parse(JSON.stringify(p));
  for (const k of ["5", "Check", "Check", "Delete", "2"]) plateKey(restored, k);
  assert.equal(restored.q.input, "135");
  assert.equal(restored.score, 10);
  assert.equal(restored.q.won, true);
  plateKey(restored, "Next");
  assert.equal(restored.q.input, "");
  assert.equal(restored.load.plates.length, 1);
  for (const key of ["1", "Check", "Next"]) plateKey(restored, key);
  assert.equal(restored.score, 10);
  assert.equal(restored.load.plates.length, 1);
  retry(restored, "Plate Math");
  assert.deepEqual(restored, createPlay());
});

test("Plate Math ramps up to six labeled plates, uses both bars and includes the 210 lb challenge", () => {
  const p = createPlay();
  const bars = new Set();
  for (let round = 0; round < 120; round++) {
    const current = p.load ?? firstLoad;
    bars.add(current.bar);
    const { plates, bar } = current;
    assert.equal(plates.length, Math.min(6, 1 + Math.floor(round / 2)));
    assert.ok(
      plates.every(
        (v, i) =>
          [45, 35, 25, 10, 5, 2.5].includes(v) && (!i || plates[i - 1] >= v),
      ),
    );
    const answer = plates.reduce((sum, v) => sum + v * 2, Number(bar));
    if (round === 6)
      assert.deepEqual(current, { bar: 45, plates: [45, 25, 10, 2.5] });
    for (const key of String(answer)) plateKey(p, key);
    plateKey(p, "Check");
    assert.equal(p.score, 10 * (round + 1));
    assert.deepEqual(p.load ?? firstLoad, current);
    plateKey(p, "Next");
    assert.equal(p.q.round, round + 1);
    assert.ok(!p.q.feedback);
    if (round >= 10) assert.notEqual(weight(p.load!).total, answer);
  }
  assert.deepEqual(bars, new Set([45, 35]));
});
