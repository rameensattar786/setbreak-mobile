import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  AppState,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import { useViewport } from "../src/viewport";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Settings2,
  Flame,
  ChevronLeft,
  ChevronRight,
  Check,
  Plus,
  Minus,
  Undo2,
  Star,
  CalendarDays,
  ChartNoAxesCombined,
  Layers,
  Grid2X2,
  Brain,
  UtensilsCrossed,
  createLucideIcon,
  ArrowUp,
  ArrowDown,
  Trash2,
  Flag,
  Timer,
  Shuffle,
} from "lucide-react-native";
import Svg, { Circle, Polyline } from "react-native-svg";
import {
  B,
  Field,
  T,
  Tag,
  Hint,
  Row,
  Plate,
  Rise,
  c,
  motion,
  styles as st,
} from "../src/ui";
import {
  type Session,
  type Lift,
  addMove,
  calendarDay,
  weekdayIndex,
  recordSchedule,
  workoutStreak,
  days,
  time,
  previous,
  valid,
  convert,
  delta,
  finish,
  next,
  start,
  complete,
  undo,
  allowance,
  count,
  reconcile,
  extend,
  newRow,
  running,
} from "../src/workout";
import { SplitSetup } from "../src/SplitSetup";
import { ExercisePicker } from "../src/ExercisePicker";
import { matchName, makeLift, needsSetup, recommended } from "../src/plans";
import {
  games,
  type Game,
  launch,
  countdownMs,
  restoreGames,
} from "../src/games";
import { isDemo, read, reset, watchReset, write } from "../src/storage";
import { buzz, schedule, optIn } from "../src/feedback";
import { Island } from "../src/Island";
import { RestCountdown } from "../src/RestCountdown";
import { Playfield } from "../src/Playfield";
import { holes, scorecard } from "../src/golf";
import { totalQuestions } from "../src/trivia";
import { repBoards } from "../src/repBoards";
import { upgradeTower } from "../src/tower";
import { upgradeCourt } from "../src/arcade";
const tabs = ["Today", "Split", "Progress"] as const;

const gameIcons = {
  "Mini Golf": Flag,
  "Basketball Flick": createLucideIcon("Basketball", [
    ["circle", { cx: "12", cy: "12", r: "10", key: "ball" }],
    [
      "path",
      {
        d: "M2 12h20 M12 2v20 M5 5q7 7 0 14 M19 5q-7 7 0 14",
        transform: "rotate(-30 12 12)",
        key: "seams",
      },
    ],
  ]),
  "Tower Stack": Layers,
  Repdoku: Grid2X2,
  "Fitness Trivia": Brain,
  "Guess the Calories": UtensilsCrossed,
  "Letter Lift": createLucideIcon("LetterTile", [
    [
      "rect",
      { x: "2", y: "2", width: "20", height: "20", rx: "4", key: "tile" },
    ],
    ["path", { d: "M7.5 17 12 7l4.5 10M9 14h6", key: "letter" }],
  ]),
} satisfies Record<Game, typeof Flag>;

function GameIcon({ game }: { game: Game }) {
  const Icon = gameIcons[game];
  return <Icon size={18} color={c.lime} />;
}

type Page =
  | (typeof tabs)[number]
  | "Settings"
  | "Reset"
  | "Day"
  | "Exercises"
  | "AddMove"
  | "Setup"
  | "Workout"
  | "Review"
  | "Summary"
  | "History"
  | "Chart"
  | "Copy";
const date = (n: number) =>
  new Date(n).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
const muted = { color: c.muted, size: 20 };
function Step({
  title,
  value,
  min,
  max,
  on,
  clock = false,
}: {
  title: string;
  value: number;
  min: number;
  max: number;
  on: (v: number) => void;
  clock?: boolean;
}) {
  return (
    <Row>
      <T style={st.flex}>{title}</T>
      <B
        label={"Decrease " + title}
        disabled={value <= min}
        icon={<Minus {...muted} />}
        on={() => on(value - 1)}
      />
      <T z={18}>{clock ? time(value) : value}</T>
      <B
        label={"Increase " + title}
        disabled={value >= max}
        icon={<Plus {...muted} />}
        on={() => on(value + 1)}
      />
    </Row>
  );
}
function Choice({
  items,
  value,
  on,
}: {
  items: string[];
  value: string;
  on: (x: string) => void;
}) {
  return (
    <View style={st.wrap}>
      {items.map((i) => (
        <B
          key={i}
          title={i}
          selected={i === value}
          kind={i === value ? "lime" : "dim"}
          on={() => on(i)}
        />
      ))}
    </View>
  );
}
function Streak({
  value,
  training,
}: {
  value: ReturnType<typeof workoutStreak>;
  training: boolean;
}) {
  const { days: length, savedToday: saved, nextTraining, missedDay } = value;
  const message = saved
    ? nextTraining === undefined
      ? "Rest days don’t break your streak."
      : "Your next training day is " + days[nextTraining] + "."
    : length && !training
      ? "Rest day. Your streak is safe."
      : length
        ? "Finish a workout today to keep it going."
        : missedDay !== undefined
          ? "You missed " + days[missedDay] + ". Save a workout to start again."
          : "Save a workout to start. Rest days don’t break your streak.";
  return (
    <View
      style={[st.card, { padding: 15, gap: 7 }]}
      accessibilityLiveRegion="polite"
    >
      <Row>
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: 13,
            backgroundColor: length ? "#432a20" : c.tile,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Flame
            size={22}
            color={length ? c.orange : c.muted}
            fill={length ? "#dc5419" : "transparent"}
          />
        </View>
        <T z={16} style={st.flex}>
          Workout streak
        </T>
        <T z={21} color={length ? c.orange : c.muted}>
          {length} {length === 1 ? "day" : "days"}
        </T>
      </Row>
      <Hint>{message}</Hint>
    </View>
  );
}
export default function App() {
  const [generation, setGeneration] = useState(0);
  const restart = useCallback(() => setGeneration((n) => n + 1), []);
  useEffect(() => watchReset(restart), [restart]);
  return <Dashboard key={generation} restart={restart} />;
}
function Dashboard({ restart }: { restart: () => void }) {
  const [s] = useState(() => {
      const state = read();
      restoreGames(state);
      const stack = state.games["Tower Stack"];
      if (stack) stack.stack = upgradeTower(stack.stack);
      const hoops = state.games["Basketball Flick"];
      if (hoops) hoops.court = upgradeCourt(hoops.court);
      recordSchedule(state, Date.now());
      return state;
    }),
    [, render] = useState(0),
    [error, setError] = useState("");
  const today = weekdayIndex(Date.now());
  const [warning, setWarning] = useState<{
    day: number;
    date: number;
    streak: number;
  }>();
  const [draft, adjust] = useState({ weight: "", reps: "", done: true });
  const [day, pick] = useState(today),
    [page, setPage] = useState<Page>(
      s.active ? "Workout" : needsSetup(s) ? "Setup" : "Today",
    ),
    [building, setBuilding] = useState(false),
    [open, expand] = useState(false),
    [index, focus] = useState(() =>
      s.active ? Math.max(0, next(s.active)[0]) : 0,
    ),
    [detail, select] = useState(0),
    [metric, chart] = useState(""),
    [edit, correct] = useState(-1),
    [awake, wake] = useState(true),
    [reduced, reduce] = useState(false),
    [opaque, solid] = useState(false);
  const [dragging, setDragging] = useState(false);
  const scroll = useRef<ScrollView>(null),
    [clock, tick] = useState(Date.now);
  const save = useCallback(() => {
    try {
      recordSchedule(s, Date.now());
      write(s);
      render((v) => v + 1);
    } catch {
      setError(
        "Storage full or unavailable. Keep this screen open and free space.",
      );
    }
  }, [s]);
  const top = () => {
    Keyboard.dismiss();
    scroll.current?.scrollTo({ y: 0, animated: false });
  };
  const go = (to: Page) => {
    top();
    setPage(to);
    expand(false);
    correct(-1);
  };
  function resetEverything() {
    try {
      // Persist first. A failed write must leave the current session usable.
      reset();
    } catch {
      setError(
        "Reset failed. Your data is still here. Check storage and try again.",
      );
      return;
    }
    restart();
  }
  const a = s.active,
    r = s.rest,
    cfg = s.settings,
    d = s.plan[day],
    h = s.history[detail];
  const live = running(r, clock),
    left = live ? Math.max(0, live.end - clock) : undefined,
    offer = allowance(r, clock);
  const inLog = page === "Workout",
    onRest = !!live && live.mode !== "log" && inLog,
    countdown = onRest && left !== undefined && left <= countdownMs,
    countdownTick = countdown ? clock : undefined;
  const { fontScale, width, zoom } = useViewport();
  const reconcileNow = useCallback(() => {
    const now = Date.now(),
      res = reconcile(s, now);
    if (res) {
      if (
        s.settings.haptics &&
        AppState.currentState !== "background" &&
        now - (s.rest?.end ?? 0) < 2000
      )
        buzz(res === "end");
      if (res === "end" && s.active) {
        Keyboard.dismiss();
        setPage("Workout");
        focus(Math.max(0, next(s.active)[0]));
        correct(-1);
        expand(false);
        scroll.current?.scrollTo({ y: 0, animated: false });
      }
      save();
    }
    tick(now);
  }, [s, save]);
  useEffect(() => {
    reconcileNow();
    const sub = AppState.addEventListener("change", (x) => {
      if (x === "active") {
        reconcileNow();
        wake(true);
      } else {
        wake(false);
        save();
      }
    });
    void AccessibilityInfo.isReduceMotionEnabled().then(reduce);
    const m = AccessibilityInfo.addEventListener("reduceMotionChanged", reduce);
    if (Platform.OS === "ios")
      void AccessibilityInfo.isReduceTransparencyEnabled().then(solid);
    const o =
      Platform.OS === "ios"
        ? AccessibilityInfo.addEventListener("reduceTransparencyChanged", solid)
        : undefined;
    return () => {
      sub.remove();
      m.remove();
      o?.remove();
    };
  }, [save, reconcileNow]);
  useEffect(() => {
    if (!a || !awake) return;
    if (r && countdownTick !== undefined) {
      // The ring draws independently. Wake the log only when a digit changes.
      const seconds = Math.ceil((r.end - countdownTick) / 1000);
      const boundary = r.end - (seconds - 1) * 1000;
      const id = setTimeout(reconcileNow, Math.max(0, boundary - Date.now()));
      return () => clearTimeout(id);
    }
    const id = setInterval(reconcileNow, r && !r.expired ? 160 : 1000);
    const pause =
      r && !r.expired && r.end - countdownMs > Date.now()
        ? setTimeout(reconcileNow, r.end - countdownMs - Date.now())
        : undefined;
    const alarm =
      r && !r.expired
        ? setTimeout(reconcileNow, Math.max(0, r.end - Date.now()))
        : undefined;
    return () => {
      clearInterval(id);
      clearTimeout(pause);
      clearTimeout(alarm);
    };
  }, [a, r, r?.end, r?.expired, awake, reconcileNow, countdownTick]);
  const currentDay = calendarDay(clock);
  useEffect(() => {
    if (!awake) return;
    const midnight = new Date(Date.now());
    midnight.setHours(24, 0, 0, 0);
    const alarm = setTimeout(
      () => tick(Date.now()),
      Math.max(0, midnight.getTime() - Date.now()),
    );
    return () => clearTimeout(alarm);
  }, [awake, currentDay]);
  const previousDay = useRef(currentDay);
  useEffect(() => {
    if (previousDay.current !== currentDay) {
      previousDay.current = currentDay;
      setWarning(undefined);
      if (page !== "Day" && page !== "Exercises" && page !== "Copy")
        pick(today);
    }
  }, [currentDay, page, today]);
  const reminder = cfg.alerts ? live?.end : undefined;
  useEffect(() => schedule(reminder), [reminder]);
  const [mi, ri] = a ? next(a) : [-1, -1],
    m = a?.moves[index],
    restMode = live?.mode;
  useEffect(() => {
    setDragging(false);
    if (onRest) {
      Keyboard.dismiss();
      scroll.current?.scrollTo({ y: 0, animated: false });
    }
    if (countdown) {
      expand(false);
      save();
    }
  }, [onRest, restMode, countdown, save]);
  const showTabs = tabs.some((t) => page === t);
  function modify(fn: () => void) {
    fn();
    save();
  }
  function changeDay(i: number) {
    pick(i);
    go("Day");
  }
  function add(name: string, remember: boolean) {
    const active = page === "AddMove";
    const existing = matchName(s, name);
    const lift = makeLift(existing ?? name);
    if (!lift.id) return;
    if (active) {
      if (!a || !addMove(s, lift, remember)) return;
      focus(a.moves.length - 1);
    } else {
      if (d.lifts.some((x) => x.id === lift.id)) return;
      d.training = true;
      d.lifts.push(lift);
    }
    if (!existing) s.custom.push(lift.name);
    save();
    go(active ? "Workout" : "Day");
  }
  function run(confirmed = false) {
    const now = Date.now();
    if (confirmed) {
      setWarning(undefined);
      if (warning?.day !== day || warning.date !== calendarDay(now)) return;
    }
    if (!s.active && start(s, d, now, confirmed) === "wrong-day") {
      setWarning({
        day,
        date: calendarDay(now),
        streak: workoutStreak(s, now).days,
      });
      return;
    }
    if (!s.active) return;
    focus(Math.max(0, next(s.active)[0]));
    save();
    go("Workout");
  }
  function endRest() {
    s.rest = undefined;
    save();
    focus(Math.max(mi, 0));
    go("Workout");
  }
  function play(g: Game) {
    if (
      !r ||
      !running(r, Date.now()) ||
      r.end - Date.now() <= countdownMs ||
      !cfg.games
    )
      return;
    launch(s, r, g);
    save();
    expand(false);
  }
  function log(i: number) {
    if (!a || !m) return;
    if (complete(s, index, i, Date.now())) {
      if (s.rest?.game) launch(s, s.rest, s.rest.game);
      focus(next(a)[0] < 0 ? index : next(a)[0]);
      go("Workout");
      save();
      reconcileNow();
    }
  }
  function editPlan(l: Lift, j: number) {
    const swap = (k: number) =>
      modify(() => {
        d.lifts.splice(j, 1);
        d.lifts.splice(j + k, 0, l);
      });
    return (
      <View key={l.id} style={st.card}>
        <Row>
          <T z={17} style={st.flex}>
            {l.name}
          </T>
          <B
            label="Move up"
            disabled={!j}
            icon={<ArrowUp {...muted} />}
            on={() => swap(-1)}
          />
          <B
            label="Move down"
            disabled={j === d.lifts.length - 1}
            icon={<ArrowDown {...muted} />}
            on={() => swap(1)}
          />
          <B
            label={"Remove " + l.name}
            icon={<Trash2 {...muted} />}
            on={() => modify(() => d.lifts.splice(j, 1))}
          />
        </Row>
        <Step
          title="Sets"
          value={l.sets}
          min={1}
          max={30}
          on={(n) => modify(() => (l.sets = n))}
        />
        <Row>
          <T style={st.flex}>Target reps</T>
          <Field
            accessibilityLabel="Target reps"
            style={{ minWidth: 120 }}
            value={l.target}
            onChangeText={(v) => modify(() => (l.target = v))}
            onBlur={() => {
              if (!/^\d+([–-]\d+)?$/.test(l.target))
                modify(() => (l.target = "8–10"));
            }}
          />
        </Row>
        <Step
          title="Rest"
          value={l.rest ?? cfg.duration}
          min={120}
          max={180}
          clock
          on={(n) => modify(() => (l.rest = n))}
        />
        {!!l.rest && (
          <B
            title="Use default rest"
            kind="plain"
            on={() => modify(() => delete l.rest)}
          />
        )}
      </View>
    );
  }
  function history(x: Session) {
    return (
      <>
        <Tag>{date(x.start)}</Tag>
        <T z={30}>{x.title}</T>
        <View style={st.card}>
          <T z={24}>{time(((x.end ?? clock) - x.start) / 1000)}</T>
          <Hint>
            {x.moves.filter((l) => l.rows.some((v) => v.done)).length}{" "}
            {x.moves.filter((l) => l.rows.some((v) => v.done)).length === 1
              ? "exercise"
              : "exercises"}{" "}
            · {count(x)} completed {count(x) === 1 ? "set" : "sets"}
          </Hint>
        </View>
        {x.moves.map((l) => (
          <View style={st.card} key={l.id}>
            <T z={19}>{l.name}</T>
            <Hint>
              {l.sets} sets planned · {l.target} reps
            </Hint>
            {l.rows.map((e, i) => (
              <T key={i}>
                Set {i + 1}{" "}
                {e.done
                  ? convert(e.weight, x.unit, cfg.unit) +
                    (e.weight === "BW" ? "" : " " + cfg.unit) +
                    " × " +
                    e.reps
                  : "—"}
              </T>
            ))}
          </View>
        ))}
      </>
    );
  }
  function renderRest() {
    if (!r || !live) return null;
    if (countdown && a && mi >= 0) {
      const seconds = Math.ceil((left ?? 0) / 1000);
      return (
        <View style={{ alignItems: "center", gap: 18, paddingTop: 36 }}>
          <Tag>{r.mode === "game" ? "GAME PAUSED" : "REST ENDING"}</Tag>
          <RestCountdown end={live.end} seconds={seconds} />
          <View style={{ gap: 4, alignItems: "center" }}>
            <Tag>UP NEXT · SET {ri + 1}</Tag>
            <T z={26} style={st.center}>
              {a.moves[mi].name}
            </T>
          </View>
          <B kind="dim" title="End rest" on={endRest} />
        </View>
      );
    }
    const g = r.game,
      remain = (left ?? 0) / 1000,
      mode = r.mode,
      gameHasHeader = mode === "game" && awake && g && !!s.games[g],
      origin = r.origin.split("-").map(Number),
      lastMove = a?.moves[origin[0]],
      entry = lastMove?.rows[origin[1]];
    const diff =
      entry && lastMove
        ? delta(entry, previous(s, lastMove.id, origin[1]), cfg.unit)
        : "";
    return (
      <>
        {!gameHasHeader && (
          <Row style={st.between}>
            <T z={26}>{mode === "game" ? g : "Rest break"}</T>
            <B kind="dim" title="End rest" on={endRest} />
          </Row>
        )}
        {mode === "game" && g && awake && s.games[g] ? (
          <Playfield
            key={g + r.end}
            s={s}
            save={save}
            dragging={setDragging}
            endRest={endRest}
            g={g}
          />
        ) : mode === "timer" ? (
          <View
            style={[st.card, { alignItems: "center", paddingVertical: 48 }]}
          >
            <Tag>{r.extended ? "EXTENDED REST" : "NEXT UP"}</Tag>
            <T z={18}>
              {a?.moves[mi]?.name} · Set {ri + 1}
            </T>
            <T z={64} color={remain <= 5 ? c.orange : c.white}>
              {time(remain)}
            </T>
          </View>
        ) : (
          <>
            <Tag>
              SET {origin[1] + 1} SAVED {diff}
            </Tag>
            <Row>
              <B
                flex
                title="Timer only"
                icon={<Timer {...muted} />}
                on={() => modify(() => (r.mode = "timer"))}
              />
              <B
                flex
                title="Shuffle"
                disabled={!cfg.favorites.length}
                icon={<Shuffle {...muted} />}
                on={() =>
                  play(
                    cfg.favorites[
                      Math.floor(Math.random() * cfg.favorites.length)
                    ],
                  )
                }
              />
            </Row>
            {s.last && (
              <B
                title={"Resume " + s.last}
                kind="lime"
                on={() => play(s.last!)}
              />
            )}
            {games.map((x) => (
              <Row
                key={x}
                style={{
                  backgroundColor: c.card,
                  padding: 5,
                  borderRadius: 18,
                }}
              >
                <Pressable
                  accessibilityRole="button"
                  onPress={() => play(x)}
                  style={[st.row, st.flex, { minHeight: 50, paddingLeft: 10 }]}
                >
                  <GameIcon game={x} />
                  <View style={st.flex}>
                    <T z={17}>{x}</T>
                    {x === "Mini Golf" ? (
                      <Hint>
                        {scorecard(s.games[x]?.golf.card).count} of{" "}
                        {holes.length} holes this workout
                      </Hint>
                    ) : x === "Fitness Trivia" ? (
                      <Hint>
                        {s.games[x]?.trivia
                          ? "Question " +
                            (s.games[x].trivia.at + 1) +
                            " of " +
                            totalQuestions
                          : totalQuestions + " questions · 6 topics"}
                      </Hint>
                    ) : x === "Repdoku" ? (
                      <Hint>
                        {s.games[x]?.rep
                          ? "Puzzle " +
                            (repBoards.length -
                              s.games[x].rep.upcoming.length) +
                            " of " +
                            repBoards.length
                          : repBoards.length + " kettlebell puzzles"}
                      </Hint>
                    ) : (
                      !!s.best[x] && <Hint>Best {s.best[x]}</Hint>
                    )}
                  </View>
                </Pressable>
                <B
                  kind="plain"
                  label={"Favorite " + x}
                  icon={
                    <Star
                      size={20}
                      color={c.lime}
                      fill={cfg.favorites.includes(x) ? c.lime : "transparent"}
                    />
                  }
                  on={() =>
                    modify(
                      () =>
                        (cfg.favorites = cfg.favorites.includes(x)
                          ? cfg.favorites.filter((f) => f !== x)
                          : [...cfg.favorites, x]),
                    )
                  }
                />
              </Row>
            ))}
          </>
        )}
        <Row>
          {cfg.games && mode !== "picker" && (
            <B
              title="Games"
              flex
              on={() => modify(() => (r.mode = "picker"))}
            />
          )}
          <B
            title="Workout log"
            flex
            on={() => modify(() => (r.mode = "log"))}
          />
        </Row>
      </>
    );
  }
  function workout() {
    if (!a) return null;
    if (onRest) return renderRest();
    const addButton = (
      <B
        kind={m ? "card" : "lime"}
        title="Add exercise"
        icon={<Plus size={18} color={m ? c.lime : c.ink} />}
        on={() => go("AddMove")}
      />
    );
    if (!m)
      return (
        <>
          <Row style={st.between}>
            <B
              label="Minimize workout"
              icon={<ChevronLeft {...muted} />}
              on={() => go("Today")}
            />
            <B title="Finish" on={() => go("Review")} />
          </Row>
          <Tag>FIRST EXERCISE</Tag>
          <T z={30}>{a.title}</T>
          <Hint>
            Add exercises as you train. You can save them to this day for next
            week.
          </Hint>
          {addButton}
        </>
      );
    const compact = fontScale > 1.23 || width < 355;
    const target = mi === index ? ri : m.rows.findIndex((e) => !e.done);
    const visibleRows = m.rows.map((e, i) => ({ e, i }));
    if (target >= 3 && edit < 0)
      visibleRows.unshift(...visibleRows.splice(target, 1));
    const old = r?.origin.split("-").map(Number),
      prevMove = old && a.moves[old[0]];
    return (
      <>
        <Row>
          <B
            label="Minimize workout"
            icon={<ChevronLeft {...muted} />}
            on={() => go("Today")}
          />
          <View style={st.flex}>
            <Tag>{a.title.toUpperCase()}</Tag>
            <Hint>
              {time((clock - a.start) / 1000)} · {count(a)}{" "}
              {count(a) === 1 ? "set" : "sets"}
            </Hint>
          </View>
          <B title="Finish" on={() => go("Review")} />
        </Row>
        {live && (
          <B
            title="Back to rest"
            on={() =>
              modify(
                () =>
                  (live.mode = live.game
                    ? "game"
                    : cfg.games
                      ? "picker"
                      : "timer"),
              )
            }
          />
        )}
        {r?.expired && mi >= 0 && (
          <View style={st.card}>
            <T accessibilityLiveRegion="polite" z={21}>
              Ready for set {ri + 1}
            </T>
            <Hint>{a.moves[mi].name}</Hint>
            {old && prevMove && (
              <Tag>
                {delta(
                  prevMove.rows[old[1]],
                  previous(s, prevMove.id, old[1]),
                  a.unit,
                )}
              </Tag>
            )}
            <Row>
              <B
                flex
                title={"Start set " + (ri + 1)}
                kind="lime"
                on={endRest}
              />
              {offer > 0 && (
                <B
                  flex
                  title={"+30s · " + Math.ceil(offer / 1000) + "s left"}
                  on={() => {
                    if (extend(s, r.id, Date.now())) {
                      save();
                      reconcileNow();
                    }
                  }}
                />
              )}
            </Row>
          </View>
        )}
        <Row style={st.between}>
          <T style={st.flex} z={width < 360 ? 19 : 23}>
            {m.name}
          </T>
          {addButton}
        </Row>
        <Hint>
          {index + 1} of {a.moves.length} / {m.target} reps /{" "}
          {time(m.rest ?? cfg.duration)} rest
        </Hint>
        {!compact && (
          <Row style={{ gap: 6, paddingHorizontal: 7 }}>
            {["SET", "PREVIOUS", a.unit.toUpperCase(), "REPS", "DONE"].map(
              (v, i) => (
                <T
                  key={v}
                  z={11}
                  color={c.muted}
                  style={[
                    st.center,
                    i === 0
                      ? { width: 25 }
                      : i === 4
                        ? { width: 44 }
                        : { flex: i === 1 ? 1.25 : 1 },
                  ]}
                >
                  {v}
                </T>
              ),
            )}
          </Row>
        )}
        {visibleRows.map(({ e, i }) => {
          const last = previous(s, m.id, i),
            editing = !e.done || edit === i;
          const value = edit === i ? draft : e;
          const field = (k: "weight" | "reps") => (
            <Field
              style={{
                width: 0,
                minWidth: 0,
                flex: 1,
                paddingHorizontal: 2,
                textAlign: "center",
                fontSize: 17,
              }}
              accessibilityLabel={"Set " + (i + 1) + " " + k}
              placeholder={k === "weight" ? a.unit : "reps"}
              keyboardType={k === "weight" ? "decimal-pad" : "number-pad"}
              value={value[k]}
              editable={editing}
              selectTextOnFocus
              onFocus={() => {
                if (s.rest?.expired) modify(() => (s.rest = undefined));
              }}
              onChangeText={(v) =>
                edit === i
                  ? adjust({ ...draft, [k]: v.replace(",", ".") })
                  : modify(() => (e[k] = v.replace(",", ".")))
              }
            />
          );
          const prior = (
            <Pressable
              disabled={!last || !editing}
              accessibilityLabel={"Reuse previous set " + (i + 1)}
              accessibilityRole="button"
              style={{ flex: 1.25, justifyContent: "center", minHeight: 44 }}
              onPress={() => {
                if (last) {
                  if (edit === i)
                    adjust({ ...draft, weight: last.weight, reps: last.reps });
                  else
                    modify(() =>
                      Object.assign(e, {
                        weight: last.weight,
                        reps: last.reps,
                      }),
                    );
                }
              }}
            >
              <T z={13} color={c.muted} style={st.center}>
                {last ? last.weight + " × " + last.reps : "—"}
              </T>
            </Pressable>
          );
          return (
            <View
              key={m.id + i}
              style={[
                st.card,
                {
                  padding: 7,
                  borderRadius: 16,
                  borderWidth: 1,
                  borderColor: target === i ? "#566843" : c.card,
                },
              ]}
            >
              {compact && (
                <Row>
                  <Hint>Set {i + 1} · Previous</Hint>
                  {prior}
                </Row>
              )}
              <Row style={{ gap: 6 }}>
                {!compact && (
                  <>
                    <T style={[st.center, { width: 24 }]} color={c.lime}>
                      {i + 1}
                    </T>
                    {prior}
                  </>
                )}
                {field("weight")}
                {field("reps")}
                <B
                  label={e.done ? "Edit set " + (i + 1) : "Log set " + (i + 1)}
                  kind={e.done ? "lime" : "dim"}
                  disabled={!e.done && (!valid(e) || !!live)}
                  icon={<Check size={19} color={e.done ? c.ink : c.muted} />}
                  on={() => {
                    if (e.done) {
                      adjust({ ...e });
                      correct(i);
                    } else log(i);
                  }}
                />
              </Row>
              {e.done && edit !== i && !!last && (
                <Tag>{delta(e, last, a.unit)}</Tag>
              )}
              {edit === i && (
                <Row>
                  <B
                    title="Undo"
                    icon={<Undo2 {...muted} />}
                    on={() => {
                      undo(s, index, i);
                      correct(-1);
                      save();
                    }}
                  />
                  <B
                    disabled={!valid(draft)}
                    title="Save edit"
                    flex
                    on={() => {
                      Object.assign(e, draft);
                      correct(-1);
                      save();
                    }}
                  />
                </Row>
              )}
            </View>
          );
        })}
        {target >= 0 && !live && edit < 0 && (
          <B
            kind="lime"
            title={"Complete set " + (target + 1)}
            disabled={!valid(m.rows[target])}
            on={() => log(target)}
          />
        )}
        {mi < 0 && (
          <B title="Finish workout" kind="lime" on={() => go("Review")} />
        )}
        <Row>
          {target >= 0 && (
            <B
              flex
              title="Bodyweight"
              on={() => modify(() => (m.rows[target].weight = "BW"))}
            />
          )}
          <B
            flex
            title="Add set"
            icon={<Plus {...muted} />}
            on={() =>
              modify(() => m.rows.push(newRow(m.rows[m.rows.length - 1])))
            }
          />
        </Row>
        <T z={18}>Exercises</T>
        {a.moves.map((l, j) => (
          <B
            key={l.id}
            title={
              l.name +
              "   " +
              l.rows.filter((x) => x.done).length +
              "/" +
              l.rows.length
            }
            kind={index === j ? "dim" : "card"}
            on={() => {
              a.currentMove = j;
              save();
              focus(j);
              go("Workout");
            }}
          />
        ))}
      </>
    );
  }
  function body() {
    switch (page) {
      case "Setup": {
        const replace = s.plan.some(
          (d) => d.training || d.title || d.lifts.length,
        );
        return (
          <SplitSetup
            today={today}
            replace={replace}
            top={top}
            onCancel={() => {
              if (!replace) {
                s.setupDone = true;
                save();
              }
              go(replace ? "Split" : "Today");
            }}
            onDone={(plan, build) => {
              if (s.active) return;
              s.plan = plan;
              s.setupDone = true;
              save();
              pick(today);
              setBuilding(build);
              go(build ? "Split" : "Today");
            }}
          />
        );
      }
      case "Today": {
        const now = Date.now();
        const streak = workoutStreak(s, now);
        return (
          <>
            <Row style={st.between}>
              <T z={36}>Today</T>
              <B
                label="Settings"
                icon={<Settings2 color={c.white} />}
                on={() => go("Settings")}
              />
            </Row>
            <Row style={{ gap: 4 }}>
              {days.map((name, i) => {
                const active = day === i,
                  current = today === i,
                  highlighted = active || current,
                  dt = new Date(now),
                  done = streak.completed.has(streak.today + i - today);
                dt.setDate(dt.getDate() + i - today);
                return (
                  <Pressable
                    key={name}
                    accessibilityRole="button"
                    testID={"weekday-" + i}
                    accessibilityHint={current ? "Today" : undefined}
                    accessibilityLabel={
                      done ? name + ", workout complete" : name
                    }
                    accessibilityState={{ selected: active }}
                    onPress={() => pick(i)}
                    style={{
                      flex: 1,
                      alignItems: "center",
                      gap: 5,
                      backgroundColor: current
                        ? c.lime
                        : active
                          ? c.orange
                          : c.card,
                      borderRadius: 21,
                      paddingVertical: 12,
                    }}
                  >
                    <T
                      color={highlighted ? c.ink : c.muted}
                      z={current && width < 375 ? 10 : 12}
                      numberOfLines={1}
                      adjustsFontSizeToFit
                    >
                      {current ? "Today" : name.slice(0, 3)}
                    </T>
                    <T color={highlighted ? c.ink : c.white} z={18}>
                      {dt.getDate()}
                    </T>
                    {done ? (
                      <Check
                        size={13}
                        color={highlighted ? c.ink : c.lime}
                        strokeWidth={3}
                        style={{ marginVertical: -4 }}
                      />
                    ) : (
                      <View
                        style={{
                          backgroundColor: s.plan[i].training
                            ? highlighted
                              ? c.ink
                              : c.lime
                            : "transparent",
                          height: 5,
                          width: 5,
                          borderRadius: 4,
                        }}
                      />
                    )}
                  </Pressable>
                );
              })}
            </Row>
            <View
              style={[
                st.card,
                {
                  overflow: "hidden",
                  minHeight: 154,
                  justifyContent: "center",
                  paddingRight: 128,
                },
              ]}
            >
              <Plate />
              <T
                z={12}
                color={day === today ? c.lime : c.orange}
                style={{ letterSpacing: 1.1 }}
              >
                {date(
                  new Date(now).setDate(new Date(now).getDate() + day - today),
                ).toUpperCase()}
              </T>
              <T z={28}>
                {d.training
                  ? d.title || days[day]
                  : d.title ||
                    (s.plan.some((x) => x.training)
                      ? "Rest day"
                      : "No plan yet")}
              </T>
              <Hint>
                {d.training
                  ? !d.lifts.length
                    ? "Add exercises as you train"
                    : d.lifts.length +
                      (d.lifts.length === 1
                        ? " exercise  ·  "
                        : " exercises  ·  ") +
                      d.lifts.reduce((n, l) => n + l.sets, 0) +
                      " sets"
                  : "Weekly split"}
              </Hint>
            </View>
            {a ? (
              <B title={"Resume " + a.title} kind="lime" on={() => run()} />
            ) : d.training ? (
              <B title="Start workout" kind="lime" on={() => run()} />
            ) : (
              <B
                title="Plan workout"
                kind="lime"
                on={() => {
                  d.training = true;
                  changeDay(day);
                  save();
                }}
              />
            )}
            <Streak value={streak} training={s.plan[today].training} />
            {d.training ? (
              <>
                <Row style={st.between}>
                  <T z={20}>Exercises</T>
                  <B title="Edit day" kind="plain" on={() => changeDay(day)} />
                </Row>
                {d.lifts.map((l, i) => (
                  <Row key={l.id} style={{ paddingVertical: 6, gap: 14 }}>
                    <View style={[st.pill, { backgroundColor: c.card }]}>
                      <Tag>{String(i + 1).padStart(2, "0")}</Tag>
                    </View>
                    <T style={st.flex} z={16}>
                      {l.name}
                    </T>
                    <Hint>
                      {l.sets} × {l.target}
                    </Hint>
                  </Row>
                ))}
              </>
            ) : (
              <Hint>
                Tap any day above to train its routine. Your weekly plan stays
                in place.
              </Hint>
            )}
          </>
        );
      }
      case "Split":
        return (
          <>
            <T z={34}>Weekly split</T>
            <Hint>
              {building
                ? "Open a day to choose exercises. Leave it empty to add them while training."
                : "Repeats every week"}
            </Hint>
            {building && (
              <B
                title="Done planning"
                kind="lime"
                on={() => {
                  setBuilding(false);
                  go("Today");
                }}
              />
            )}
            {!a && (
              <B
                title="Choose a split"
                icon={<Layers color={c.lime} size={18} />}
                on={() => go("Setup")}
              />
            )}

            {s.plan.map((x, i) => (
              <Pressable
                key={i}
                accessibilityRole="button"
                onPress={() => changeDay(i)}
                style={[st.card, st.row]}
              >
                <View style={st.flex}>
                  <T z={18} color={i === today ? c.lime : c.white}>
                    {days[i]}
                  </T>
                  <Hint>
                    {x.training
                      ? (x.title || "Training") +
                        " · " +
                        x.lifts.length +
                        " exercises"
                      : x.title || "Rest day"}
                  </Hint>
                </View>
                <ChevronRight {...muted} />
              </Pressable>
            ))}
          </>
        );
      case "Day":
        return (
          <>
            <T z={30}>{days[day]}</T>
            <Field
              placeholder="Workout name"
              accessibilityLabel="Workout name"
              value={d.title}
              onChangeText={(v) => modify(() => (d.title = v))}
            />
            <Choice
              items={["Training", "Rest"]}
              value={d.training ? "Training" : "Rest"}
              on={(x) => modify(() => (d.training = x === "Training"))}
            />
            {d.training && (
              <>
                <B
                  title="Add exercise"
                  kind="lime"
                  on={() => go("Exercises")}
                />
                {!d.lifts.length && !!recommended(d.title).length && (
                  <B
                    title="Use suggested exercises"
                    on={() =>
                      modify(() => {
                        d.lifts = recommended(d.title);
                      })
                    }
                  />
                )}
                {d.lifts.map(editPlan)}
              </>
            )}
            <B
              title="Done"
              kind="lime"
              on={() => go(building ? "Split" : "Today")}
            />
            <B title="Copy to another day" on={() => go("Copy")} />
          </>
        );
      case "Copy":
        return (
          <>
            <T z={28}>Copy {days[day]}</T>
            <Hint>Choose a day to replace its routine.</Hint>
            {days.map(
              (x, i) =>
                i !== day && (
                  <B
                    key={x}
                    title={x}
                    on={() => {
                      s.plan[i] = JSON.parse(JSON.stringify(d));
                      save();
                      changeDay(i);
                    }}
                  />
                ),
            )}
          </>
        );
      case "Exercises":
      case "AddMove": {
        const active = page === "AddMove" && !!a;
        return (
          <ExercisePicker
            top={top}
            s={s}
            title={active ? a.title : d.title}
            lifts={active ? a.moves : d.lifts}
            active={active}
            add={add}
          />
        );
      }
      case "Workout":
        return workout();
      case "Review":
        return (
          a && (
            <>
              <T z={26}>Finish workout?</T>
              <B
                title={count(a) ? "Save workout" : "Discard empty workout"}
                kind="lime"
                disabled={a.moves.some((l) =>
                  l.rows.some((e) => e.done && !valid(e)),
                )}
                on={() => {
                  const n = count(a);
                  finish(s, Date.now());
                  save();
                  select(0);
                  go(n ? "Summary" : "Today");
                }}
              />
              <B title="Keep lifting" on={() => go("Workout")} />
              {history(a)}
            </>
          )
        );
      case "History":
      case "Summary":
        return (
          h && (
            <>
              {page === "Summary" && (
                <>
                  <T z={25}>Workout saved</T>
                  <Streak
                    value={workoutStreak(s, Date.now())}
                    training={s.plan[today].training}
                  />
                </>
              )}
              {history(h)}
              <B title="Done" kind="lime" on={() => go("Today")} />
            </>
          )
        );
      case "Progress":
        return (
          <>
            <T z={34}>Progress</T>
            {!s.history.length && (
              <Hint>
                Your saved workouts and lifting trends will appear here.
              </Hint>
            )}
            <View style={st.wrap}>
              {Array.from(
                new Set(
                  s.history.flatMap((x) =>
                    x.moves
                      .filter((l) => l.rows.some((e) => e.done))
                      .map((l) => l.name),
                  ),
                ),
              ).map((x) => (
                <B
                  title={x}
                  key={x}
                  on={() => {
                    chart(x);
                    go("Chart");
                  }}
                />
              ))}
            </View>
            <T z={22}>History</T>
            {s.history.map((x, i) => (
              <Pressable
                key={x.start}
                accessibilityRole="button"
                style={st.card}
                onPress={() => {
                  select(i);
                  go("History");
                }}
              >
                <Tag>{date(x.start)}</Tag>
                <T z={20}>{x.title}</T>
                <Hint>
                  {count(x)} sets · {time((x.end! - x.start) / 1000)}
                </Hint>
              </Pressable>
            ))}
          </>
        );
      case "Chart": {
        const points = s.history
          .slice()
          .reverse()
          .flatMap((x) =>
            x.moves
              .filter((l) => l.id === metric.toLowerCase())
              .flatMap((l) =>
                l.rows.flatMap((e, i) =>
                  e.done
                    ? [
                        {
                          when: x.start,
                          i,
                          w: convert(e.weight, x.unit, cfg.unit),
                          reps: e.reps,
                        },
                      ]
                    : [],
                ),
              ),
          );
        const weights = points.map((v) => Number(v.w) || 0),
          top = Math.max(...weights),
          low = Math.min(...weights),
          center = (top + low) / 2,
          span = Math.max(top - low, 1);
        const coords = points.map((v, i) => [
          10 + (i * 282) / Math.max(1, points.length - 1),
          74 - ((weights[i] - center) / span) * 100,
        ]);
        const maxReps = Math.max(...points.map((pt) => +pt.reps)),
          reps = points.map((v, i) => [
            coords[i][0],
            134 - (Number(v.reps) / maxReps) * 100,
          ]);
        return (
          <>
            <T z={30}>{metric}</T>
            <Tag>LOAD / {cfg.unit.toUpperCase()} · ALL SETS</Tag>
            <View style={st.card}>
              <Row>
                <T color={c.lime}>Load ({cfg.unit})</T>
                <T color={c.orange}>Reps</T>
              </Row>
              <Svg width="100%" height={148} viewBox="0 0 304 148">
                <Polyline
                  points={reps.map((v) => v.join(",")).join(" ")}
                  stroke={c.orange}
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  fill="none"
                />
                {reps.map(([x, y], i) => (
                  <Circle key={i} cx={x} cy={y} r={3} fill={c.orange} />
                ))}
                <Polyline
                  points={coords.map((v) => v.join(",")).join(" ")}
                  stroke={c.green}
                  strokeWidth={3}
                  fill="none"
                />
                {coords.map(([x, y], i) => (
                  <Circle key={i} cx={x} cy={y} r={4} fill={c.lime} />
                ))}
              </Svg>
            </View>
            {points.map((v, i) => (
              <Row key={i} style={st.between}>
                <T color={c.muted} style={st.flex} z={13}>
                  {i + 1} · {date(v.when)} · Set {v.i + 1}
                </T>
                <T>
                  {v.w} {v.w === "BW" ? "" : cfg.unit} × {v.reps}
                </T>
              </Row>
            ))}
          </>
        );
      }
      case "Reset":
        return (
          <>
            <T z={29}>Reset everything?</T>
            <View style={st.card}>
              <T z={17}>
                {isDemo
                  ? "Only this demo will be cleared."
                  : Platform.OS === "web"
                    ? "This clears Setbreak in this browser."
                    : "This clears Setbreak on this device."}
              </T>
              <Hint>
                Your weekly split, custom exercises, workout history, streak,
                game scores and settings will be erased.
              </Hint>
              {a && (
                <T color={c.orange}>
                  Your active workout and its timer will also be removed.
                </T>
              )}
              <T>This can’t be undone.</T>
            </View>
            <B title="Cancel" on={() => go("Settings")} />
            <B
              title="Erase all data"
              kind="hot"
              icon={<Trash2 color={c.ink} size={19} />}
              on={resetEverything}
            />
          </>
        );
      case "Settings":
        return (
          <>
            <T z={32}>Settings</T>
            <Tag>WEIGHT</Tag>
            {a ? (
              <Hint>Finish your workout to change units.</Hint>
            ) : (
              <Choice
                items={["lb", "kg"]}
                value={cfg.unit}
                on={(v) => modify(() => (cfg.unit = v === "lb" ? "lb" : "kg"))}
              />
            )}
            <Step
              title="Rest"
              value={cfg.duration}
              min={120}
              max={180}
              clock
              on={(n) => modify(() => (cfg.duration = n))}
            />
            <Choice
              items={["2:00", "2:30", "3:00"]}
              value={time(cfg.duration).slice(1)}
              on={(v) =>
                modify(
                  () =>
                    (cfg.duration =
                      v === "2:00" ? 120 : v === "2:30" ? 150 : 180),
                )
              }
            />
            {(
              [
                ["games", "Rest games"],
                ["haptics", "Haptics"],
                ["alerts", "Rest reminders"],
                ["solid", "Reduce transparency"],
                ["quiet", "Reduce motion"],
              ] as const
            ).map(([k, t]) => (
              <Row key={k}>
                <T style={st.flex}>{t}</T>
                <B
                  title={cfg[k] ? "On" : "Off"}
                  label={t + " " + (cfg[k] ? "On" : "Off")}
                  selected={cfg[k]}
                  on={async () => {
                    if (k === "alerts" && !cfg.alerts && !(await optIn())) {
                      setError(
                        "Reminders unavailable. The foreground timer still works.",
                      );
                      return;
                    }
                    cfg[k] = !cfg[k];
                    if (!cfg.games && s.rest) {
                      s.rest.mode = "timer";
                      delete s.rest.game;
                    }
                    save();
                  }}
                />
              </Row>
            ))}
            {cfg.games && (
              <>
                <Tag>WHEN REST STARTS</Tag>
                <Choice
                  items={["picker", "timer", "shuffle", ...games]}
                  value={cfg.auto}
                  on={(v) => modify(() => (cfg.auto = v as typeof cfg.auto))}
                />
                <Hint>
                  Star games in the picker to include them in shuffle.
                </Hint>
              </>
            )}
            <B title="Done" on={() => go("Today")} />
            <B
              title="Reset everything"
              kind="plain"
              icon={<Trash2 size={18} color={c.orange} />}
              on={() => go("Reset")}
            />
          </>
        );
    }
  }
  const back: Partial<Record<Page, Page>> = {
    Day: "Split",
    Exercises: "Day",
    AddMove: "Workout",
    Copy: "Day",
    Settings: "Today",
    Reset: "Settings",
    Chart: "Progress",
    History: "Progress",
    Review: "Workout",
    Summary: "Today",
  };
  return (
    <motion.Provider value={!reduced && !cfg.quiet}>
      <SafeAreaView style={{ flex: 1, backgroundColor: c.ink }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{
            flex: 1,
            width: "100%",
            maxWidth: 560,
            alignSelf: "center",
            paddingHorizontal: 18,
          }}
        >
          {!!a && (
            <Island
              solid={opaque || cfg.solid}
              context={
                !a.moves.length
                  ? "Add your first exercise"
                  : mi < 0
                    ? "All sets logged"
                    : a.moves[mi].name + " · " + (ri + 1)
              }
              left={left}
              total={
                live
                  ? live.end - (live.extended ? live.original : live.start)
                  : 1
              }
              open={open}
              toggle={() => expand((value) => !value)}
            />
          )}
          {!!error && <B title={error} kind="hot" on={() => setError("")} />}
          {!!back[page] && (
            <Row>
              <B
                title={back[page]}
                icon={<ChevronLeft {...muted} />}
                kind="plain"
                on={() => go(back[page]!)}
              />
            </Row>
          )}
          <ScrollView
            scrollEnabled={!dragging || !onRest}
            ref={scroll}
            keyboardShouldPersistTaps="handled"
            // WebKit scrolls focused inputs into view. RN Web treats that as
            // a drag and can dismiss the keyboard in the middle of a number.
            keyboardDismissMode={Platform.OS === "web" ? "none" : "on-drag"}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingTop: inLog ? 7 : 14,
              paddingBottom: 28,
            }}
          >
            <Rise
              key={
                page +
                (countdown ? "countdown" : onRest ? (restMode ?? "") : "")
              }
              style={{ gap: 14 }}
            >
              {body()}
            </Rise>
          </ScrollView>
          {showTabs && (
            <Row
              style={{
                backgroundColor: cfg.solid || opaque ? c.card : "#1a1f28f5",
                borderRadius: 26,
                padding: 7,
                marginBottom: 8,
                borderWidth: 1,
                borderColor: c.line,
              }}
            >
              {tabs.map((t, i) => {
                const Icon = [CalendarDays, Layers, ChartNoAxesCombined][i],
                  color = page === t ? c.lime : c.muted;
                return (
                  <Pressable
                    key={t}
                    onPress={() => go(t)}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: page === t }}
                    style={{
                      flex: 1,
                      minHeight: 50,
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 3,
                    }}
                  >
                    <Icon color={color} size={19} />
                    <T z={13} color={color}>
                      {t}
                    </T>
                  </Pressable>
                );
              })}
            </Row>
          )}
        </KeyboardAvoidingView>
        {warning && (
          <Modal
            transparent
            visible
            onRequestClose={() => setWarning(undefined)}
          >
            <View
              style={{
                flex: 1,
                backgroundColor: "#030509ba",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ScrollView
                style={{
                  flexGrow: 0,
                  maxHeight: "90%",
                  width: Math.min(width - 36, 364),
                  transform: [{ scale: Math.min(zoom, 1) }],
                }}
              >
                <Rise
                  style={[st.card, { padding: 21, gap: 16 }]}
                  accessibilityViewIsModal
                >
                  <Row>
                    <CalendarDays color={c.orange} size={22} />
                    <T z={13} color={c.orange}>
                      TODAY · {days[today].toUpperCase()}
                    </T>
                  </Row>
                  <T accessibilityRole="header" z={width < 360 ? 21 : 24}>
                    Wrong workout day
                  </T>
                  <T z={16} numberOfLines={3}>
                    You picked {days[day]}’s workout
                    {d.title ? " (" + d.title + ")" : ""}.
                  </T>
                  <T color={c.muted}>
                    Starting now resets your{" "}
                    {warning.streak ? warning.streak + "-day " : ""}streak to
                    zero, even if you discard this workout. Save it to start a
                    new streak at 1.
                  </T>
                  <B title="Cancel" on={() => setWarning(undefined)} />
                  <B
                    title="Start and reset streak"
                    kind="hot"
                    on={() => run(true)}
                  />
                </Rise>
              </ScrollView>
            </View>
          </Modal>
        )}
      </SafeAreaView>
    </motion.Provider>
  );
}
