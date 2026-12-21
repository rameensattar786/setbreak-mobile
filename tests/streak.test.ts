import assert from "node:assert/strict";
import test from "node:test";
import {
  calendarDay,
  complete,
  finish,
  fresh,
  recordSchedule,
  start,
  workoutStreak,
  type State,
} from "../src/workout";

// Monday, July 6, 2026 in the device's local timezone.
const at = (offset: number, hour = 12) =>
  new Date(2026, 6, 6 + offset, hour).getTime();
function split(...weekdays: number[]) {
  const s = fresh();
  for (const index of weekdays) {
    s.plan[index] = {
      title: "Push",
      training: true,
      lifts: [{ id: "bench", name: "Bench", target: "8", sets: 1 }],
    };
  }
  recordSchedule(s, at(0));
  return s;
}
function saveWorkout(s: State, now: number) {
  // These history fixtures aren't requests to run a different weekday's plan.
  start(s, { ...s.plan[0] }, now - 300000);
  Object.assign(s.active!.moves[0].rows[0], { weight: "100", reps: "8" });
  assert.ok(complete(s, 0, 0, now - 200000));
  finish(s, now);
}
test("Starting another weekday requires confirmation and resets only the streak", () => {
  const s = split(0, 2, 4);
  saveWorkout(s, at(0));
  saveWorkout(s, at(2));
  const before = JSON.stringify(s);
  assert.equal(start(s, s.plan[4], at(2, 13)), "wrong-day");
  assert.equal(JSON.stringify(s), before);
  assert.equal(workoutStreak(s, at(2, 13)).days, 2);
  start(s, s.plan[4], at(2, 13), true);
  const reloaded: State = JSON.parse(JSON.stringify(s));
  const reset = workoutStreak(reloaded, at(2, 13));
  assert.equal(reset.days, 0);
  assert.equal(reset.savedToday, false);
  assert.ok(reset.completed.has(reset.today));
  assert.equal(reloaded.history.length, 2);
  assert.equal(reloaded.active?.planDay, 4);
  start(reloaded, reloaded.plan[0], at(2, 14), true);
  assert.equal(reloaded.streakResetAt, at(2, 13));
  Object.assign(reloaded.active!.moves[0].rows[0], {
    weight: "135",
    reps: "5",
  });
  complete(reloaded, 0, 0, at(2, 15));
  finish(reloaded, at(2, 16));
  assert.equal(workoutStreak(reloaded, at(3)).days, 1);
  start(reloaded, reloaded.plan[4], at(4, 11));
  assert.equal(reloaded.streakResetAt, at(2, 13));
  Object.assign(reloaded.active!.moves[0].rows[0], {
    weight: "135",
    reps: "6",
  });
  complete(reloaded, 0, 0, at(4, 12));
  finish(reloaded, at(4, 13));
  assert.equal(workoutStreak(reloaded, at(4, 14)).days, 2);
});
test("Rest days never reset a streak by themselves, but discarding a confirmed off-day workout keeps the reset", () => {
  const s = split(0, 2);
  saveWorkout(s, at(0));
  start(s, s.plan[1], at(1), true);
  assert.equal(s.active, undefined);
  assert.equal(workoutStreak(s, at(1)).days, 1);
  assert.equal(start(s, s.plan[0], at(1)), "wrong-day");
  start(s, s.plan[0], at(1), true);
  finish(s, at(1, 13));
  assert.equal(workoutStreak(s, at(2)).days, 0);
  assert.equal(s.history.length, 1);
});
test("a completed set is not a streak until saved and an empty workout never counts", () => {
  const s = split(0, 2);
  start(s, s.plan[0], at(0));
  finish(s, at(0));
  assert.equal(workoutStreak(s, at(0)).days, 0);
  start(s, s.plan[0], at(0));
  Object.assign(s.active!.moves[0].rows[0], { weight: "BW", reps: "5" });
  complete(s, 0, 0, at(0));
  assert.equal(workoutStreak(s, at(0)).days, 0);
  finish(s, at(0));
  assert.equal(workoutStreak(s, at(0)).days, 1);
  saveWorkout(s, at(0, 21));
  assert.equal(workoutStreak(s, at(0, 22)).days, 1);
});
test("rest days preserve a streak, today's deadline is midnight, a missed workout resets it", () => {
  const s = split(0, 2, 4);
  saveWorkout(s, at(0));
  assert.equal(workoutStreak(s, at(1)).days, 1);
  assert.equal(workoutStreak(s, at(2, 23)).days, 1);
  saveWorkout(s, at(2, 23));
  const copy = JSON.parse(JSON.stringify(s));
  assert.equal(workoutStreak(copy, at(5, 0) - 1).days, 2);
  assert.equal(workoutStreak(copy, at(5, 0)).days, 0);
  assert.equal(workoutStreak(copy, at(7, 8)).days, 0);
  saveWorkout(copy, at(7));
  assert.equal(workoutStreak(copy, at(7)).days, 1);
});
test("the split repeats across weeks, even when the app was closed", () => {
  const s = split(0);
  saveWorkout(s, at(0));
  assert.equal(workoutStreak(s, at(7)).days, 1);
  saveWorkout(s, at(7));
  assert.equal(workoutStreak(s, at(13)).days, 2);
  assert.equal(workoutStreak(s, at(30)).days, 0);
});
test("changing a split cannot miss a past rest day or excuse a past missed day", () => {
  const s = split(0, 4);
  saveWorkout(s, at(0));
  s.plan[1].training = true;
  recordSchedule(s, at(2));
  assert.equal(workoutStreak(s, at(2)).days, 1);
  s.plan[4].training = false;
  recordSchedule(s, at(5));
  assert.equal(workoutStreak(s, at(5)).days, 0);
  saveWorkout(s, at(6));
  assert.equal(workoutStreak(s, at(6)).days, 1);
});
test("same-day plan changes apply to that day and do not create duplicate snapshots", () => {
  const s = split(0, 1);
  saveWorkout(s, at(0));
  s.plan[1].training = false;
  recordSchedule(s, at(1));
  s.plan[2].training = true;
  recordSchedule(s, at(1, 18));
  assert.equal(s.schedules?.length, 2);
  assert.equal(workoutStreak(s, at(2)).days, 1);
  assert.equal(workoutStreak(s, at(3)).days, 0);
});
test("older history uses the original split and new sessions count by local finish date", () => {
  const s = split(0, 2);
  saveWorkout(s, at(0));
  delete s.history[0].finishedDay;
  delete s.schedules;
  recordSchedule(s, at(2));
  saveWorkout(s, at(2));
  assert.equal(workoutStreak(s, at(2)).days, 2);
  saveWorkout(s, at(3, 0) + 1000);
  const result = workoutStreak(s, at(3));
  assert.equal(result.days, 3);
  assert.ok(result.completed.has(result.today));
  assert.equal(
    calendarDay(new Date(2026, 2, 9).getTime()) -
      calendarDay(new Date(2026, 2, 8).getTime()),
    1,
  );
});
