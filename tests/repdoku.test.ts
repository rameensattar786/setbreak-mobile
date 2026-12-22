import test from "node:test";
import assert from "node:assert/strict";
import { repBoards } from "../src/repBoards";
import { createPlay, launch, restoreGames, retry } from "../src/games";
import { complete, finish, fresh, start } from "../src/workout";
import {
  bells,
  blocked,
  hintRep,
  playRep,
  nextRep,
  repRound,
  solutions,
  undoRep,
} from "../src/repdoku";

// Ignore color names, rotation and reflection when comparing region shapes.
function layout(zones: string, n: number) {
  const variants = [];
  for (let turn = 0; turn < 4; turn++) {
    const rows = zones.match(new RegExp(".{" + n + "}", "g"))!;
    for (const grid of [zones, rows.reverse().join("")]) {
      const colors = [...new Set(grid)];
      variants.push([...grid].map((v) => colors.indexOf(v)).join(""));
    }
    zones = [...zones]
      .map((_, i) => zones[(n - 1 - (i % n)) * n + Math.floor(i / n)])
      .join("");
  }
  return variants.sort()[0];
}
test("1,000 different Repdoku layouts have connected regions and distinct, unique solutions", () => {
  assert.equal(repBoards.length, 1000);
  const layouts = new Set<string>(),
    placements = new Set<string>();
  for (const [index, zones] of repBoards.entries()) {
    const n = Math.sqrt(zones.length);
    layouts.add(layout(zones, n));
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
    assert.equal(answers.length, 1, "Board " + index);
    const q = repRound(index + 1, zones, []),
      [answer] = answers;
    placements.add(answer.join(","));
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
  assert.equal(layouts.size, repBoards.length);
  assert.equal(placements.size, repBoards.length);
});
test("Two full shuffles use every board once, including across reloads and the last puzzle", () => {
  let q = repRound();
  assert.equal(q.zones, repBoards[0]);
  for (let pass = 0; pass < 2; pass++) {
    const left = new Set(repBoards);
    for (let i = 0; i < repBoards.length; i++) {
      if (i % 31 === 0 || !q.upcoming.length) q = JSON.parse(JSON.stringify(q));
      assert.equal(q.level, pass * repBoards.length + i + 1);
      assert.ok(left.delete(q.zones), "Repeated board at level " + q.level);
      assert.equal(q.upcoming.length, left.size);
      assert.equal(nextRep(q), q);
      const previous = q.zones;
      for (const tile of solutions(q.zones)[0]) playRep(q, tile);
      q = nextRep(q);
      assert.notEqual(q.zones, previous);
      assert.equal(q.hints, 3);
      assert.equal(q.history.length, 0);
    }
  }
});
test("Older players resume the original or rotated board and skip every completed layout", () => {
  for (const level of [1, 22, 60, 61, 121, 181, 241]) {
    const s = fresh();
    const p = (s.games.Repdoku = createPlay());
    const n = Math.sqrt(repBoards[(level - 1) % 60].length);
    const old = {
      level,
      cells: "x" + "-".repeat(n * n - 1),
      history: ["-".repeat(n * n)],
      hints: 2,
      hint: 3,
      marking: false,
    };
    p.rep = JSON.parse(JSON.stringify(old));
    p.score = 123;
    restoreGames(s);
    const q = p.rep!;
    assert.equal(q.cells, old.cells);
    assert.equal(q.hint, 3);
    assert.equal(p.score, 123);
    assert.equal(q.upcoming.length, 1000 - Math.min(level, 60));
    assert.ok(q.upcoming.every((i) => i >= Math.min(level, 60)));
    const first = repBoards[0];
    if (level < 61) assert.equal(q.zones, repBoards[level - 1]);
    else assert.equal(q.zones[0], first[[20, 24, 4, 0][(level - 61) / 60]]);
    undoRep(q);
    assert.equal(q.cells, old.history[0]);
    const saved = JSON.parse(JSON.stringify(s));
    restoreGames(s);
    assert.deepEqual(s, saved);
  }
  const s = fresh();
  const p = (s.games.Repdoku = createPlay());
  p.rep = JSON.parse(
    '{"level":61,"cells":"-------------------------","history":[],"hints":3,"hint":-1,"marking":false}',
  );
  restoreGames(s);
  assert.ok(repBoards.indexOf(p.rep!.zones) >= 60);
  assert.equal(p.rep!.upcoming.length, 939);
});
test("Repdoku keeps the next puzzles through retry, changing games and workouts", () => {
  let s = fresh();
  const day = {
    title: "Chest",
    training: true,
    lifts: [{ id: "bench", name: "Bench", target: "8", sets: 3 }],
  };
  let saved;
  for (const now of [100, 300000]) {
    start(s, day, now);
    Object.assign(s.active!.moves[0].rows[0], { weight: "50", reps: "8" });
    complete(s, 0, 0, now);
    const p = launch(s, s.rest!, "Repdoku");
    if (saved) assert.deepEqual(p.rep, saved);
    const current = p.rep!;
    retry(p, "Repdoku");
    assert.equal(p.rep!.zones, current.zones);
    assert.deepEqual(p.rep!.upcoming, current.upcoming);
    for (const tile of solutions(p.rep!.zones)[0]) playRep(p.rep!, tile);
    p.rep = nextRep(p.rep!);
    playRep(p.rep, 2, true);
    hintRep(p.rep);
    saved = structuredClone(p.rep);
    launch(s, s.rest!, "Letter Lift");
    assert.deepEqual(launch(s, s.rest!, "Repdoku").rep, saved);
    finish(s, now + 200000);
    s = JSON.parse(JSON.stringify(s));
    restoreGames(s);
  }
});
test("Rows, columns, colors and diagonals block placement without spending undo history", () => {
  const q = repRound(),
    z = q.zones;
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
  assert.deepEqual(q, repRound(1, z, q.upcoming));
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
