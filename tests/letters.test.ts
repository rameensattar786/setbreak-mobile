import test from "node:test";
import assert from "node:assert/strict";
import { createPlay, launch, restoreGames } from "../src/games";
import { dealLetters, nextWord, restoreLetters } from "../src/letters";
import { fitnessWords, targets } from "../src/letterWords";
import { fresh, start, complete, finish } from "../src/workout";
import dictionary from "../src/dictionary.json";

test("Letter Lift has 1,000 distinct, playable answers including 250 fitness words", () => {
  const valid = new Set(dictionary.toUpperCase().split(" "));
  assert.equal(targets.length, 1000);
  assert.equal(new Set(targets).size, targets.length);
  for (const word of targets) {
    assert.match(word, /^[A-Z]{5}$/);
    assert.ok(valid.has(word), word);
  }
  assert.equal(fitnessWords.length, 250);
  for (const word of [
    "LUNGE",
    "QUADS",
    "CHALK",
    "BENCH",
    "SQUAT",
    "PLANK",
    "PRESS",
    "GLUTE",
    "CURLS",
    "GRIPS",
  ])
    assert.ok(fitnessWords.includes(word), word);
});

test("wins and six misses advance exactly once through two whole shuffled word lists", () => {
  let p = createPlay();
  p.wordsLeft = dealLetters();
  const gym = new Set(fitnessWords);
  let last = "";
  for (let pass = 0; pass < 2; pass++) {
    const used = new Set<string>();
    for (let i = 0; i < targets.length; i++) {
      if (i % 13 === 0) p = JSON.parse(JSON.stringify(p));
      const word = p.wordsLeft![0];
      assert.equal(p.wordsLeft!.length, targets.length - i);
      assert.notEqual(word, last);
      assert.ok(!used.has(word), word);
      assert.equal(gym.has(word), i % 4 === 0);
      used.add(word);
      nextWord(p, word);
      assert.equal(p.wordsLeft![0], word);
      if (i % 2 === 0) {
        p.q.won = true;
        p.q.guesses = [word];
      } else
        p.q.guesses = ["BENCH", "GLUTE", "HINGE", "SQUAT", "PLATE", "LIFTS"];
      nextWord(p, last);
      assert.equal(p.wordsLeft![0], word);
      nextWord(p, word);
      nextWord(p, word);
      assert.equal(p.q.round, pass * targets.length + i + 1);
      assert.deepEqual(p.q.guesses, []);
      last = word;
    }
    assert.deepEqual(used, new Set(targets));
    assert.notEqual(p.wordsLeft![0], last);
  }
});

test("upgrading a saved board keeps the old answer, guesses, hint and points", () => {
  const p = createPlay();
  p.score = 11;
  Object.assign(p.q, {
    round: 3,
    guesses: ["BENCH", "LEMON"],
    input: "PL",
    hint: true,
  });
  const s = fresh();
  s.games["Letter Lift"] = p;
  restoreGames(s);
  assert.equal(p.wordsLeft![0], "PLANK");
  assert.equal(p.wordsLeft!.length, targets.length - 3);
  assert.deepEqual(p.q.guesses, ["BENCH", "LEMON"]);
  assert.equal(p.q.input, "PL");
  assert.ok(p.q.hint);
  assert.equal(p.score, 11);
  for (const old of ["SQUAT", "LEMON", "PRESS"])
    assert.ok(!p.wordsLeft!.includes(old));
  const reloaded = JSON.parse(JSON.stringify(s));
  restoreGames(reloaded);
  assert.deepEqual(reloaded, s);
});

test("older players past the 42-word loop get unseen words and keep pending results", () => {
  const p = createPlay();
  p.q.round = 85;
  restoreLetters(p);
  assert.equal(p.wordsLeft!.length, targets.length - 42);
  assert.ok(!p.wordsLeft!.includes("LEMON"));
  const result = createPlay();
  result.q.round = 85;
  result.q.guesses = ["LEMON"];
  result.q.won = true;
  restoreLetters(result);
  assert.equal(result.wordsLeft![0], "LEMON");
  nextWord(result, "LEMON");
  assert.deepEqual(new Set(result.wordsLeft), new Set(p.wordsLeft));
});

test("Letter Lift keeps its place across rest games, a workout change and reload", () => {
  let s = fresh();
  const day = {
    title: "Push",
    training: true,
    lifts: [{ id: "press", name: "Bench", target: "8", sets: 2 }],
  };
  let pending: string[] = [];
  for (let i = 0; i < 2; i++) {
    const now = i * 300000;
    start(s, day, now);
    Object.assign(s.active!.moves[0].rows[0], { weight: "20", reps: "8" });
    complete(s, 0, 0, now);
    const p = launch(s, s.rest!, "Letter Lift");
    if (i) assert.deepEqual(p.wordsLeft, pending);
    const word = p.wordsLeft![0];
    p.q.won = true;
    p.q.guesses = [word];
    nextWord(p, word);
    pending = [...p.wordsLeft!];
    launch(s, s.rest!, "Fitness Trivia");
    assert.deepEqual(launch(s, s.rest!, "Letter Lift").wordsLeft, pending);
    finish(s, now + 200000);
    s = JSON.parse(JSON.stringify(s));
    restoreGames(s);
  }
  assert.equal(pending.length, targets.length - 2);
});
