import test from "node:test";
import assert from "node:assert/strict";
import { repBoards } from "../src/repBoards";
import {
  bells,
  blocked,
  hintRep,
  playRep,
  repBoard,
  repRound,
  solutions,
  undoRep,
} from "../src/repdoku";

test("Every Repdoku level has connected regions and exactly one playable answer, including on replay", () => {
  assert.equal(new Set(repBoards).size, 60);
  for (let level = 1; level <= repBoards.length * 4; level++) {
    const zones = repBoard(level),
      n = Math.sqrt(zones.length);
    assert.ok(Number.isInteger(n) && n >= 5 && n <= 10);
    assert.equal(new Set(zones).size, n);
    for (let k = 0; k < n; k++) {
      const start = zones.indexOf(String(k));
      assert.notEqual(start, -1);
      const region = new Set([start]);
      for (const i of region) {
        for (const j of [i - n, i + n, i - 1, i + 1]) {
          if (Math.abs((i % n) - (j % n)) <= 1 && zones[i] === zones[j])
            region.add(j);
        }
      }
      assert.equal(region.size, [...zones].filter((v) => +v === k).length);
    }
    const answers = solutions(zones);
    assert.equal(answers.length, 1, "Level " + level);
    const q = repRound(level),
      [answer] = answers;
    assert.equal(new Set(answer.map((i) => i % n)).size, n);
    assert.equal(new Set(answer.map((i) => zones[i])).size, n);
    assert.ok(
      answer.every((v, i) => !i || Math.abs((v % n) - (answer[i - 1] % n)) > 1),
    );
    for (const [r, i] of answer.entries())
      assert.equal(playRep(q, i), r === n - 1 ? n * 10 : 0);
    const done = JSON.stringify(q);
    assert.equal(playRep(q, answer[0]), 0);
    undoRep(q);
    hintRep(q);
    assert.equal(JSON.stringify(q), done);
  }
});
test("Rows, columns, colors and diagonals block placement without spending undo history", () => {
  const q = repRound(),
    z = repBoard(1);
  playRep(q, 1);
  for (const [i, reason] of [
    [0, /row/],
    [21, /column/],
    [7, /diagonal/],
    [8, /color/],
  ] as const) {
    assert.match(blocked(z, [1], i), reason);
    playRep(q, i);
  }
  assert.deepEqual(bells(q.cells), [1]);
  assert.equal(q.history.length, 1);
  undoRep(q);
  assert.deepEqual(q, repRound());
});
test("Marks, hints, wrong bells and undo survive a saved rest", () => {
  const q = repRound();
  playRep(q, 0, true);
  assert.equal(q.cells[0], "x");
  playRep(q, 1);
  hintRep(q);
  assert.equal(q.hint, 1);
  hintRep(q);
  assert.equal(q.hints, 2);
  const saved = JSON.parse(JSON.stringify(q));
  playRep(saved, 1);
  hintRep(saved);
  assert.equal(saved.hint, 0);
  playRep(saved, 0);
  assert.equal(saved.cells[0], "o");
  undoRep(saved);
  assert.equal(saved.cells[0], "x");
  hintRep(saved);
  assert.equal(saved.hints, 0);
  playRep(saved, 0);
  hintRep(saved);
  assert.equal(saved.hint, -1);
  assert.equal(saved.hints, 0);
});

test("A mark can still be erased when a later bell blocks its tile", () => {
  const q = repRound();
  playRep(q, 1, true);
  playRep(q, 0);
  playRep(q, 1, true);
  assert.equal(q.cells[1], "-");
  playRep(q, 1);
  assert.deepEqual(bells(q.cells), [0]);
});
