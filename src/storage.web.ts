import { fresh, start, type State } from "./workout";

const demo =
  typeof window !== "undefined" &&
  new URLSearchParams(window.location.search).get("session") === "demo";
const key = demo ? "setbreak.demo.v1" : "setbreak.v1";

// The isolated phone preview is opt-in. Refreshes retain its workout within
// this tab only. No fixture or reset ever touches the regular workout store.
function example(): State {
  const s = fresh(),
    now = Date.now(),
    today = (new Date(now).getDay() + 6) % 7;
  const plan = s.plan[today];
  plan.training = true;
  plan.title = "Upper push";
  plan.lifts = ["Bench press", "Incline DB press", "Cable fly"].map(
    (name, i) => ({
      id: name.toLowerCase(),
      name,
      sets: 3,
      target: i ? "10–12" : "8–10",
    }),
  );
  const [bench] = plan.lifts;
  s.history.push({
    title: "Upper push",
    unit: "lb",
    start: now - 604800000,
    end: now - 603540000,
    moves: [
      {
        ...bench,
        rows: [
          ["185", "8"],
          ["185", "7"],
          ["175", "9"],
        ].map(([weight, reps]) => ({ weight, reps, done: true })),
      },
    ],
  });
  start(s, plan, now);
  return s;
}
export function read(): State {
  const raw = (demo ? sessionStorage : localStorage).getItem(key);
  if (raw) return JSON.parse(raw);
  if (__DEV__ && demo) {
    const s = example();
    write(s);
    return s;
  }
  return fresh();
}
export function write(s: State) {
  (demo ? sessionStorage : localStorage).setItem(key, JSON.stringify(s));
}
