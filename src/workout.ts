import type { Game, Play } from "./games";
export const days = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
export type Unit = "lb" | "kg";
export type Lift = {
  id: string;
  name: string;
  sets: number;
  target: string;
  rest?: number;
};
export type Day = { title: string; training: boolean; lifts: Lift[] };
export type Entry = {
  weight: string;
  reps: string;
  done: boolean;
  rested?: boolean;
};
export type Move = Lift & { rows: Entry[] };
export type Session = {
  title: string;
  start: number;
  end?: number;
  finishedDay?: number;
  unit: Unit;
  moves: Move[];
  course?: Play; // Legacy golf round, merged on load.
  planDay?: number;
  buildDay?: boolean;
  currentMove?: number;
};
export type Rest = {
  id: string;
  origin: string;
  start: number;
  original: number;
  end: number;
  extended: boolean;
  warned?: boolean;
  expired?: boolean;
  game?: Game;
  mode: "picker" | "timer" | "game" | "log";
};
export type State = {
  plan: Day[];
  setupDone?: boolean;
  schedules?: { from: number; training: boolean[] }[];
  streakResetAt?: number;
  custom: string[];
  active?: Session;
  history: Session[];
  rest?: Rest;
  settings: {
    unit: Unit;
    duration: number;
    games: boolean;
    auto: Game | "picker" | "shuffle" | "timer";
    favorites: Game[];
    haptics: boolean;
    alerts: boolean;
    solid: boolean;
    quiet: boolean;
  };
  games: Partial<Record<Game, Play>>;
  last?: Game;
  best: Partial<Record<Game, number>>;
};

// Local calendar dates, independent of 23/25-hour daylight saving days.
export function calendarDay(now: number) {
  const d = new Date(now);
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
}
export const weekdayIndex = (now: number) => (new Date(now).getDay() + 6) % 7;

// The first split also covers workouts saved before schedule tracking.
// Later changes apply from the editing date, including after an offline gap.
export function recordSchedule(s: State, now: number) {
  const schedules = (s.schedules ??= []);
  const previous = schedules[schedules.length - 1];
  if (previous && s.plan.every((d, i) => d.training === previous.training[i]))
    return;
  const from = previous ? calendarDay(now) : 0;
  const training = s.plan.map((d) => d.training);
  if (previous?.from === from) previous.training = training;
  else schedules.push({ from, training });
}

export function workoutStreak(s: State, now: number) {
  const today = calendarDay(now);
  const completed = new Set<number>();
  const streakDays = new Set<number>();
  let earliest = today;
  for (const session of s.history) {
    if (session.end === undefined) continue;
    const day = session.finishedDay ?? calendarDay(session.end);
    completed.add(day);
    // A reset affects the streak, never the calendar's completion marks.
    if (s.streakResetAt !== undefined && session.start < s.streakResetAt)
      continue;
    streakDays.add(day);
    earliest = Math.min(earliest, day);
  }
  const schedules = s.schedules ?? [];
  let index = schedules.length - 1;
  let length = 0;
  let missedDay: number | undefined;
  for (let day = today; day >= earliest; day--) {
    while (index > 0 && schedules[index].from > day) index--;
    // The Unix epoch was a Thursday. The weekly split starts on Monday.
    const weekday = (((day + 3) % 7) + 7) % 7;
    if (streakDays.has(day)) length++;
    else if (
      day < today &&
      (schedules[index]?.training[weekday] ?? s.plan[weekday].training)
    ) {
      missedDay = weekday;
      break;
    }
  }
  const weekday = weekdayIndex(now);
  const nextTraining = days
    .map((_, i) => (weekday + 1 + i) % 7)
    .find((i) => s.plan[i].training);
  return {
    days: length,
    today,
    completed,
    savedToday: streakDays.has(today),
    missedDay,
    nextTraining,
  };
}

export function fresh(): State {
  return {
    plan: days.map(() => ({ title: "", training: false, lifts: [] })),
    custom: [],
    history: [],
    settings: {
      unit: "lb",
      duration: 150,
      games: true,
      auto: "picker",
      favorites: ["Mini Golf", "Plate Stack"],
      haptics: true,
      alerts: false,
      solid: false,
      quiet: false,
    },
    games: {},
    best: {},
  };
}
export function duration(n: number) {
  if (!Number.isInteger(n) || n < 120 || n > 180)
    throw Error("Rest must be 120–180 seconds");
  return n;
}
export function time(s: number) {
  s = Math.max(0, Math.ceil(s));
  return [Math.floor(s / 60), s % 60]
    .map((x) => String(x).padStart(2, "0"))
    .join(":");
}
export function convert(w: string, from: Unit, to: Unit) {
  return from === to || !w || w === "BW"
    ? w
    : String(
        +(Number(w) * (to === "kg" ? 0.45359237 : 1 / 0.45359237)).toFixed(2),
      );
}
export function previous(s: State, id: string, i: number) {
  const h = s.history.find((h) =>
    h.moves.some((m) => m.id === id && m.rows.some((e) => e.done)),
  );
  const row = h?.moves.find((m) => m.id === id)?.rows[i];
  return row?.done && h
    ? {
        ...row,
        weight: convert(row.weight, h.unit, s.active?.unit ?? s.settings.unit),
      }
    : undefined;
}
export function delta(row: Entry, last: Entry | undefined, u: Unit) {
  if (!last || !valid(row)) return "";
  const sign = (n: number) => (n > 0 ? "+" + n : String(n));
  const r = +row.reps - +last.reps,
    w = +(Number(row.weight) - Number(last.weight)).toFixed(2);
  const weight = row.weight === "BW" ? "bodyweight" : row.weight + " " + u;
  if (row.weight !== last.weight && !Number.isFinite(w))
    return "Now " + weight + " × " + row.reps;
  const reps = sign(r) + " rep" + (Math.abs(r) === 1 ? "" : "s");
  return w
    ? [sign(w) + " " + u, r ? reps : "same reps"].join(" · ")
    : r
      ? reps + " at " + weight
      : "Matched last set";
}
export const valid = (e: Entry) =>
  (e.weight === "BW" ||
    (/^\d+(\.\d{1,3})?$/.test(e.weight) && Number(e.weight) > 0)) &&
  /^\d{1,4}$/.test(e.reps) &&
  Number(e.reps) > 0;
export function newRow(last?: Entry): Entry {
  return { weight: last?.weight ?? "", reps: last?.reps ?? "", done: false };
}
export function start(s: State, d: Day, now: number, confirmOtherDay = false) {
  if (s.active || !d.training) return;
  const planDay = s.plan.indexOf(d);
  if (planDay >= 0 && planDay !== weekdayIndex(now)) {
    if (!confirmOtherDay) return "wrong-day";
    s.streakResetAt = now;
  }
  s.active = {
    title: d.title || "Workout",
    planDay: planDay < 0 ? undefined : planDay,
    buildDay: !d.lifts.length,
    unit: s.settings.unit,
    start: now,
    moves: d.lifts.map((l) => sessionMove(s, l)),
  };
}

function sessionMove(s: State, l: Lift): Move {
  return {
    ...l,
    rows: Array.from({ length: l.sets }, (_, i) =>
      newRow(previous(s, l.id, i)),
    ),
  };
}

export function addMove(s: State, l: Lift, saveToDay: boolean) {
  const a = s.active;
  if (!a || a.moves.some((m) => m.id === l.id)) return false;
  const day = a.planDay === undefined ? undefined : s.plan[a.planDay];
  a.moves.push(sessionMove(s, l));
  a.currentMove = a.moves.length - 1;
  if (saveToDay && day?.training && !day.lifts.some((m) => m.id === l.id))
    day.lifts.push({ ...l });
  return true;
}
export function next(a: Session) {
  // Stay with the exercise the lifter chose, then wrap to unfinished work.
  const selected = a.currentMove ?? 0;
  const incomplete = (m: Move) => m.rows.some((e) => !e.done);
  let mi = a.moves.findIndex((m, i) => i >= selected && incomplete(m));
  if (mi < 0 && selected > 0) mi = a.moves.findIndex(incomplete);
  return [mi, a.moves[mi]?.rows.findIndex((e) => !e.done) ?? -1] as const;
}
export const count = (a: Session) =>
  a.moves.reduce((n, m) => n + m.rows.filter((e) => e.done).length, 0);
export function running(r: Rest | undefined, now: number) {
  return r && !r.expired && now < r.end ? r : undefined;
}
export function allowance(r: Rest | undefined, now: number) {
  return r && !r.extended && now >= r.original
    ? Math.max(0, r.original + 30000 - now)
    : 0;
}
export function reconcile(s: State, now: number) {
  const r = s.rest;
  if (!r || r.expired) return;
  if (now >= r.end) {
    r.expired = true;
    return "end";
  }
  if (!r.warned && now >= r.end - 15000) {
    r.warned = true;
    return "warning";
  }
}
export function extend(s: State, id: string, now: number) {
  let r = s.rest;
  if (!r || r.id !== id || !allowance(r, now)) return false;
  r.extended = true;
  r.expired = false;
  r.warned = false;
  r.end = r.original + 30000;
  r.mode = r.game && s.settings.games ? "game" : "timer";
  return true;
}
export function complete(s: State, mi: number, i: number, now: number) {
  const a = s.active,
    m = a?.moves[mi],
    e = m?.rows[i];
  if (!a || !m || !e || e.done || !valid(e) || running(s.rest, now))
    return false;
  const ms = duration(m.rest ?? s.settings.duration) * 1000;
  e.done = true;
  a.currentMove = mi;
  s.rest = undefined;
  if (next(a)[0] >= 0 && !e.rested) {
    e.rested = true;
    const { auto, games, favorites } = s.settings;
    const pick = !games
      ? "timer"
      : auto === "shuffle"
        ? (favorites[Math.floor(Math.random() * favorites.length)] ?? "picker")
        : auto;
    s.rest = {
      id: [a.start, mi, i].join("-"),
      origin: mi + "-" + i,
      start: now,
      original: now + ms,
      end: now + ms,
      extended: false,
      mode: pick === "picker" || pick === "timer" ? pick : "game",
      game: pick === "timer" || pick === "picker" ? undefined : pick,
    };
  }
  return true;
}
export function undo(s: State, mi: number, i: number) {
  const e = s.active?.moves[mi]?.rows[i];
  if (!e?.done) return;
  e.done = false;
  if (s.rest?.origin === mi + "-" + i || s.rest?.expired) s.rest = undefined;
}
export function finish(s: State, now: number) {
  if (!s.active) return;
  const a = s.active;
  a.end = now;
  if (count(a)) {
    recordSchedule(s, now);
    a.finishedDay = calendarDay(now);
    delete a.course;
    s.history.unshift(a);
  }
  s.rest = undefined;
  s.active = undefined;
  const golf = s.games["Mini Golf"]?.golf;
  if (golf) golf.card = [];
}
