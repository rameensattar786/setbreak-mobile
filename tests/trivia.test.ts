import test from "node:test";
import assert from "node:assert/strict";
import { createPlay, launch, restoreGames } from "../src/games";
import { questions } from "../src/questions";
import {
  answerTrivia,
  nextTrivia,
  startTrivia,
  totalQuestions,
} from "../src/trivia";
import { fresh, start, complete, finish } from "../src/workout";

test("each trivia question has a unique prompt, three answers and an explanation", () => {
  const rows = Object.values(questions);
  assert.ok(totalQuestions >= 150);
  assert.equal(new Set(rows.map((q) => q[0])).size, 6);
  assert.equal(new Set(rows.map((q) => q[1].toLowerCase())).size, rows.length);
  for (const [topic, prompt, ...values] of rows) {
    assert.ok(
      topic && prompt.endsWith("?") && values.every((s) => s.trim()),
      prompt,
    );
    assert.equal(new Set(values.slice(0, 3)).size, 3, prompt);
  }
});

test("two full trivia decks never repeat or skip, including misses, double taps and reloads", () => {
  let p = createPlay();
  startTrivia(p);
  let last = "";
  for (let pass = 0; pass < 2; pass++) {
    const seen = new Set<string>();
    for (let i = 0; i < totalQuestions; i++) {
      const t = startTrivia(p);
      const id = t.deck[t.at];
      assert.ok(questions[id] && !seen.has(id));
      assert.equal(t.at, i);
      assert.notEqual(id, last);
      assert.deepEqual([...t.order].sort(), [0, 1, 2]);
      assert.equal(t.picked, undefined);
      seen.add(id);
      nextTrivia(p, id);
      answerTrivia(p, last, 0);
      answerTrivia(p, id, 9);
      assert.equal(p.trivia?.picked, undefined);
      const choice = i % 3;
      answerTrivia(p, id, choice);
      p = JSON.parse(JSON.stringify(p));
      assert.deepEqual(startTrivia(p), t);
      answerTrivia(p, id, 0);
      assert.equal(p.score, Math.floor(i / 3) + 1);
      assert.equal(p.trivia?.picked, choice);
      nextTrivia(p, id);
      nextTrivia(p, id);
      last = id;
    }
    assert.equal(seen.size, totalQuestions);
    assert.equal(p.score, 0);
    assert.equal(p.trivia?.at, 0);
    assert.notEqual(p.trivia?.deck[0], last);
  }
});

test("old sequential trivia saves exclude completed questions and keep points", () => {
  const s = fresh(),
    p = createPlay();
  s.games["Fitness Trivia"] = p;
  p.score = 3;
  p.q.round = 3;
  p.q.feedback = "Correct";
  restoreGames(s);
  assert.equal(p.score, 3);
  assert.equal(p.trivia?.at, 4);
  assert.deepEqual(p.trivia?.deck.slice(0, 4), [
    "biceps",
    "fat",
    "eccentric",
    "knee",
  ]);
  assert.equal(new Set(p.trivia?.deck).size, totalQuestions);
  const cycled = createPlay();
  cycled.q.round = 37;
  const t = startTrivia(cycled);
  assert.equal(t.at, 10);
  assert.equal(t.deck.length, totalQuestions);
});

test("switching games and finishing a workout preserve the same player's trivia history", () => {
  const s = fresh(),
    day = {
      title: "Push",
      training: true,
      lifts: [{ id: "a", name: "Press", target: "6", sets: 2 }],
    };
  for (let i = 0; i < 2; i++) {
    start(s, day, i * 300000);
    Object.assign(s.active!.moves[0].rows[0], { weight: "30", reps: "6" });
    complete(s, 0, 0, i * 300000);
    const p = launch(s, s.rest!, "Fitness Trivia");
    const t = p.trivia!;
    assert.equal(t.at, i);
    answerTrivia(p, t.deck[i], 0);
    launch(s, s.rest!, "Mini Golf");
    const resume = launch(s, s.rest!, "Fitness Trivia");
    assert.equal(resume.trivia?.picked, 0);
    assert.equal(resume.score, i + 1);
    nextTrivia(p, t.deck[i]);
    finish(s, i * 300000 + 200000);
  }
  assert.equal(s.games["Fitness Trivia"]?.trivia?.at, 2);
  assert.equal(startTrivia(createPlay()).at, 0);
});
