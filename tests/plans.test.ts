import test from "node:test";
import assert from "node:assert/strict";
import { fresh, addMove, start, next, complete, finish } from "../src/workout";
import {
  makeLift,
  makePlan,
  splits,
  needsSetup,
  exerciseNames,
  focusGroups,
  findExercises,
  recommended,
} from "../src/plans";

test("First run offers a split without replacing existing workouts", () => {
  const s = fresh();
  assert.equal(needsSetup(s), true);
  s.setupDone = true;
  assert.equal(needsSetup(s), false);
  delete s.setupDone;
  s.plan[0].training = true;
  assert.equal(needsSetup(s), false);
  s.plan[0].training = false;
  s.custom.push("Custom lift");
  assert.equal(needsSetup(s), false);
});
test("Each template has seven days with relevant, independent routines", () => {
  assert.deepEqual(
    splits.map((s) => s.week.filter(Boolean).length),
    [3, 4, 5, 6, 6, 3, 4, 5],
  );
  for (const { week } of splits) {
    const plan = makePlan(week, true);
    assert.equal(plan.length, 7);
    for (const d of plan) {
      assert.equal(d.training, d.lifts.length > 0);
      const options = findExercises(d.title, "").flatMap((g) => g.names);
      assert.ok(d.lifts.every((l) => options.includes(l.name) && l.sets === 3));
      assert.equal(new Set(d.lifts.map((l) => l.id)).size, d.lifts.length);
    }
    const blank = makePlan(week, false);
    assert.deepEqual(
      blank.map((d) => d.training),
      plan.map((d) => d.training),
    );
    assert.ok(blank.every((d) => !d.lifts.length));
  }
  const upper = makePlan(splits[1].week, true);
  upper[0].lifts[0].sets = 4;
  assert.equal(upper[3].lifts[0].sets, 3);
});
test("Anterior and posterior days separate the front and back, including shoulder work", () => {
  const split = splits.find((s) => s.name === "Anterior / Posterior")!;
  assert.deepEqual(split.week, [
    "Anterior",
    "Posterior",
    "",
    "Anterior",
    "Posterior",
    "",
    "",
  ]);
  const [a, p] = makePlan(split.week, true);
  for (const [day, names] of [
    [a, ["Squat", "Bench press", "Dumbbell curl"]],
    [p, ["Hip thrust", "Romanian deadlift", "Lat pulldown"]],
  ] as const)
    for (const name of names) assert.ok(day.lifts.some((l) => l.name === name));
  assert.deepEqual(findExercises("Anterior day", "hip thrust"), []);
  assert.deepEqual(findExercises("Posterior day", "bench press"), [
    { group: "Triceps", names: ["Close-grip bench press"] },
  ]);
  assert.deepEqual(findExercises("Posterior day", "squat"), [
    { group: "Glutes", names: ["Sumo squat"] },
  ]);
  assert.deepEqual(findExercises("Anterior", "face pull", "Shoulders"), []);
  assert.deepEqual(findExercises("Posterior", "front raise", "Shoulders"), []);
  assert.ok(findExercises("Posterior", "rear delt", "Shoulders").length);
  assert.ok(findExercises("Shoulders", "front raise").length);
  assert.ok(findExercises("Shoulders", "rear delt").length);
});
test("Bro split trains one focus each weekday with both arm muscles on Friday", () => {
  const split = splits.find((s) => s.name === "Bro split")!;
  assert.deepEqual(split.week, [
    "Chest",
    "Back",
    "Legs",
    "Shoulders",
    "Arms",
    "",
    "",
  ]);
  const plan = makePlan(split.week, true);
  for (const [i, name] of [
    "Bench press",
    "Barbell row",
    "Squat",
    "Overhead press",
    "Hammer curl",
  ].entries())
    assert.ok(plan[i].lifts.some((l) => l.name === name));
  assert.ok(plan[4].lifts.some((l) => l.name === "Overhead rope extension"));
});
test("Day filters, multiple muscles, abbreviations and typed names", () => {
  assert.ok(exerciseNames.length >= 200);
  assert.equal(
    new Set(exerciseNames.map((s) => s.toLowerCase())).size,
    exerciseNames.length,
  );
  assert.deepEqual(focusGroups("Chest day"), ["Chest"]);
  assert.deepEqual(focusGroups("Upper chest"), ["Chest"]);
  assert.deepEqual(focusGroups("Lower back"), ["Back"]);
  assert.deepEqual(focusGroups("Upper body push"), focusGroups("Push"));
  assert.deepEqual(focusGroups("Upper back & biceps"), ["Back", "Biceps"]);
  assert.deepEqual(focusGroups("Chest + Back"), ["Chest", "Back"]);
  assert.ok(findExercises("Chest", "")[0].names.length >= 30);
  assert.deepEqual(findExercises("Upper", "squat"), []);
  assert.deepEqual(findExercises("Chest", "lat pulldown"), []);
  assert.deepEqual(findExercises("Upper push", "leg press"), []);
  assert.ok(
    findExercises("Upper", "incline dumbbell press")[0].names.includes(
      "Incline DB press",
    ),
  );
  assert.ok(findExercises("Chest", "flies")[0].names.includes("Cable fly"));
  assert.ok(
    recommended("Push").some((l) => l.name === "Overhead rope extension"),
  );
  assert.ok(recommended("Push").some((l) => l.name === "Triceps pushdown"));
  assert.equal(recommended("Custom day").length, 0);
  assert.equal(makeLift("  My   Press ").id, "my press");
});
test("Exercise nicknames resolve to the original names within the day's muscle groups", () => {
  for (const [day, term, lift] of [
    ["Push", "barbell bench press", "Bench press"],
    ["Chest", "incline dumbbell bench press", "Incline DB press"],
    ["Upper", "pushups", "Push-up"],
    ["Pull", "chin ups", "Chin-up"],
    ["Lower", "RDLs", "Romanian deadlift"],
    ["Upper", "OHP", "Overhead press"],
    ["Chest", "cable flys", "Cable fly"],
    ["Push", "tricep rope extensions", "Overhead rope extension"],
    ["Push", "rope push downs", "Rope pushdown"],
  ]) {
    assert.ok(
      findExercises(day, term)
        .flatMap((x) => x.names)
        .includes(lift),
      term,
    );
  }
  assert.deepEqual(findExercises("Chest", "OHP"), []);
  assert.deepEqual(findExercises("Upper", "RDL"), []);
});
test("A blank day can be built during training. New moves survive reload and preserve the selected exercise", () => {
  const s = fresh();
  s.plan = makePlan(splits[0].week, false);
  const monday = new Date(2026, 6, 6, 10).getTime();
  start(s, s.plan[1], monday);
  assert.equal(s.active, undefined);
  start(s, s.plan[0], monday);
  assert.deepEqual(next(s.active!), [-1, -1]);
  assert.ok(addMove(s, makeLift("Cable fly"), true));
  assert.ok(addMove(s, makeLift("My press"), false));
  assert.ok(!addMove(s, makeLift("MY PRESS"), true));
  const saved = JSON.parse(JSON.stringify(s)) as typeof s;
  assert.equal(saved.plan[0].lifts.length, 1);
  assert.equal(saved.active!.moves.length, 2);
  assert.deepEqual(next(saved.active!), [1, 0]);
  const rows = saved.active!.moves[1].rows;
  Object.assign(rows[0], { weight: "45", reps: "12" });
  assert.ok(complete(saved, 1, 0, monday + 1000));
  assert.deepEqual(next(saved.active!), [1, 1]);
  rows.forEach((e) => (e.done = true));
  assert.deepEqual(next(saved.active!), [0, 0]);
  const due = saved.rest!.end;
  addMove(saved, makeLift("Push-up"), true);
  assert.equal(saved.rest!.end, due);
  assert.equal(saved.plan[0].lifts.length, 2);
  finish(saved, monday + 300000);
  assert.equal(saved.history.length, 1);
});
