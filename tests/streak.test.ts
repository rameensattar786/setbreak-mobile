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
  start(s, s.plan[0], now - 300000);
  Object.assign(s.active!.moves[0].rows[0], { weight: "100", reps: "8" });
  assert.ok(complete(s, 0, 0, now - 200000));
  finish(s, now);
}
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
