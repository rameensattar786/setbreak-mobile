import React, { useContext, useEffect, useRef, useState } from "react";
import { View, Pressable, type GestureResponderEvent } from "react-native";
import Svg, { Circle, Line, Path, G } from "react-native-svg";
import {
  Map as MapIcon,
  RotateCcw,
  Flag,
  ClipboardList,
} from "lucide-react-native";
import { B, T, Row, Tag, styles, c, motion, Rise } from "./ui";
import { blade, holes, H, W, worlds, type Spinner } from "./courses";
import {
  guide,
  idleSpin,
  putt,
  moving,
  roll,
  relative,
  tee,
  maxPull,
  type Golf,
  type Impact,
} from "./golf";
import { Landscape, GolfBall } from "./GolfScene";
import { canPlay, recordHole } from "./games";
import { buzz } from "./feedback";
import { useViewport } from "./viewport";
import type { State } from "./workout";

type Point = { x: number; y: number };
type Flash = Point & { kind: Impact; start: number };
const zero = { x: 0, y: 0 };
const color = {
  spring: "#ff6656",
  bank: "#ffffff",
  water: "#9ffaff",
  boost: "#fff345",
  warp: "#efaaff",
  cup: "#fffa61",
  fast: "#fd9d5c",
};
const icons = { size: 17, color: c.lime, strokeWidth: 2.1 };
const numbered = (n: number) => String(n + 1).padStart(2, "0");

function Windmill({ spinner, angle }: { spinner: Spinner; angle: number }) {
  const { x1, y1, x2, y2, r } = blade(spinner, angle);
  const edge = { x1, y1, x2, y2, strokeLinecap: "round" as const };
  return (
    <G>
      <Line
        {...edge}
        y1={y1 + 4}
        y2={y2 + 4}
        stroke="#0a294b"
        strokeWidth={r * 2 + 2}
        opacity={0.3}
      />
      <Line {...edge} testID="windmill" stroke="#51364d" strokeWidth={r * 2} />
      <Line {...edge} stroke="#ff5946" strokeWidth={r * 2 - 3} />
      <Line
        {...edge}
        strokeLinecap="butt"
        stroke="#fff5c7"
        strokeWidth={r * 2 - 4}
        strokeDasharray="9 9"
      />
      <Circle
        cx={spinner.x}
        cy={spinner.y}
        r={r}
        fill="#27334b"
        stroke="#fff3ae"
        strokeWidth={2}
      />
      <Circle cx={spinner.x} cy={spinner.y} r={4} fill="#ffce45" />
    </G>
  );
}

function Effect({ flash, t }: { flash: Flash; t: number }) {
  const win = flash.kind === "cup",
    size = win ? 63 : flash.kind === "bank" ? 13 : 30;
  const ease = 1 - (1 - t) ** 2;
  return (
    <G
      transform={"translate(" + flash.x + "," + flash.y + ")"}
      opacity={1 - t * t}
    >
      {win && t < 0.34 && (
        <Circle cy={t * 9} r={7 * (1 - t / 0.34)} fill="white" />
      )}
      <Circle
        r={ease * size}
        stroke={color[flash.kind]}
        strokeWidth={3 * (1 - t)}
        fill="none"
      />
      {Array.from({ length: win ? 21 : 6 }, (_, i) => {
        const theta = (i * (win ? 137 : 60) * Math.PI) / 180;
        const distance = (0.3 + ease) * size * (0.66 + (i % 4) * 0.18);
        const x = distance * Math.cos(theta),
          y = distance * Math.sin(theta) + (win ? 42 * t * t : 0);
        return (
          <Line
            key={i}
            x1={x}
            y1={y}
            x2={x + Math.cos(theta * 2) * (win ? 7 : 3)}
            y2={y + Math.sin(theta * 2) * (win ? 7 : 3)}
            stroke={
              win
                ? ["#fff", "#ff6b55", "#fff145", "#80fcff"][i % 4]
                : color[flash.kind]
            }
            strokeWidth={win ? 4 : 2}
            strokeLinecap="round"
          />
        );
      })}
    </G>
  );
}

function Directions({ ball, aim }: { ball: Golf; aim: Point }) {
  const length = Math.hypot(aim.x, aim.y);
  if (length < 5) return null;
  const dots = guide(ball, aim.x, aim.y);
  const angle = (Math.atan2(aim.y, aim.x) * 180) / Math.PI;
  return (
    <>
      {dots.map(({ x, y }, i) => (
        <Circle
          key={i}
          cx={x}
          cy={y}
          r={i === dots.length - 1 ? 4 : 2.6}
          stroke="#1c563f"
          strokeWidth={1.3}
          fill="#fff"
          opacity={1 - i * 0.024}
        />
      ))}
      <G
        transform={
          "translate(" + ball.x + "," + ball.y + ") rotate(" + angle + ")"
        }
      >
        <Circle r={14} stroke="#fff" strokeWidth={1.5} fill="none" />
        <Path
          d="M17 -6L25 0L17 6"
          fill="none"
          stroke="#114a3c"
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M17 -6L25 0L17 6"
          fill="none"
          stroke="#fff"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <G x={-17 - Math.min(length, maxPull) * 0.21}>
          <Path d="M-36 0H0" stroke="#344351" strokeWidth={4} />
          <Path
            d="M-36 0H-23"
            stroke="#faae3f"
            strokeWidth={5}
            strokeLinecap="round"
          />
          <Path
            d="M0 -10V10"
            stroke="#142435"
            strokeWidth={8}
            strokeLinecap="round"
          />
          <Path
            d="M1 -9V9"
            stroke="#d7e3ec"
            strokeWidth={4}
            strokeLinecap="round"
          />
        </G>
      </G>
    </>
  );
}

function CourseList({
  ball,
  bests = [],
  tournament,
  select,
}: {
  ball: Golf;
  bests?: number[];
  tournament: boolean;
  select: (n: number) => void;
}) {
  const compact = useViewport().width < 350;
  return (
    <Rise style={{ gap: 13 }}>
      {worlds.map((name, w) => (
        <View key={name} style={[styles.card, { padding: 12, gap: 7 }]}>
          <Row style={styles.between}>
            <Row>
              <Flag
                size={16}
                color={["#9ae679", "#5ee8eb", "#b8abff"][w]}
                fill={["#9ae679", "#5ee8eb", "#b8abff"][w]}
              />
              <T z={17}>{name}</T>
            </Row>
            <T z={13} color={c.muted}>
              Par {holes[w * 6].par} each
            </T>
          </Row>
          <View style={{ flexDirection: "row", gap: 5, flexWrap: "wrap" }}>
            {holes.slice(w * 6, w * 6 + 6).map((h, i) => {
              const n = w * 6 + i,
                current =
                  n === ball.index % holes.length &&
                  (!tournament || ball.index < holes.length);
              return tournament ? (
                <View
                  key={n}
                  style={{
                    flex: 1,
                    alignItems: "center",
                    paddingVertical: 6,
                    gap: 2,
                    borderRadius: 11,
                    backgroundColor: current ? c.tile : c.ink,
                  }}
                >
                  <T z={12} color={current ? c.lime : c.muted}>
                    {numbered(n)}
                  </T>
                  <T
                    z={17}
                    color={(ball.card[n] ?? h.par) < h.par ? c.lime : c.white}
                  >
                    {ball.card[n] ?? (current ? ball.strokes : "–")}
                  </T>
                </View>
              ) : (
                <Pressable
                  key={n}
                  accessibilityRole="button"
                  accessibilityLabel={
                    "Play hole " +
                    (n + 1) +
                    ", " +
                    h.name +
                    (bests[n] ? ", best " + bests[n] : "")
                  }
                  accessibilityState={{ selected: current }}
                  style={({ pressed }) => ({
                    flex: 1,
                    minWidth: compact ? "29%" : 44,
                    minHeight: compact ? 46 : 56,
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: 13,
                    opacity: pressed ? 0.7 : 1,
                    backgroundColor: current ? c.lime : c.tile,
                  })}
                  onPress={() => select(n)}
                >
                  <T z={16} color={current ? c.ink : c.white}>
                    {numbered(n)}
                  </T>
                  <T
                    z={12}
                    color={current ? c.ink : bests[n] ? c.lime : c.muted}
                  >
                    {bests[n] ?? "–"}
                  </T>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
      <T z={13} color={c.muted} style={styles.center}>
        {tournament
          ? "Hole number above · strokes below"
          : "Tap a hole to play. Your best score is below its number."}
      </T>
    </Rise>
  );
}

export function GolfCourse({
  s,
  g,
  save,
  dragging,
  endRest,
}: {
  s: State;
  g: "Tournament" | "Mini Golf";
  save: () => void;
  dragging: (v: boolean) => void;
  endRest: () => void;
}) {
  const { width, height, zoom } = useViewport();
  const scale = Math.min(
    1.27,
    (width - 36) / W,
    Math.max(0.62, (height - 310) / H),
  );
  const animate = useContext(motion);
  const { id, end } = s.rest!,
    play = s.games[g]!,
    ball = play.golf,
    tournament = g === "Tournament";
  const done = tournament && ball.index === holes.length;
  const [menu, setMenu] = useState(false);
  const [aim, setAim] = useState(zero);
  const [notice, setNotice] = useState("");
  const [rolling, setRolling] = useState(() => moving(ball));
  const [celebrate, setCelebrate] = useState<{
    level: number;
    strokes: number;
    spin: number;
  } | null>(null);
  const [now, draw] = useState(0);
  const flashes = useRef<Flash[]>([]),
    trail = useRef<Point[]>([]),
    origin = useRef<Point | null>(null);
  const level = celebrate?.level ?? ball.index % holes.length,
    hole = holes[level];
  const shownStrokes = celebrate?.strokes ?? ball.strokes;
  const open = menu || (done && celebrate === null);
  const distance = Math.hypot(aim.x, aim.y);
  const power = distance < 5 ? 0 : Math.min(1, distance / maxPull);
  const live = () => canPlay(s, id, end, g, Date.now());
  useEffect(() => () => dragging(false), [dragging]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 2200);
    return () => clearTimeout(timer);
  }, [notice]);

  // A finger on the board locks the launch angle of the moving obstacle.
  // Idle animation stays off for reduced motion, menus and resting balls in range.
  useEffect(() => {
    if (!animate || rolling || open || !hole.spinner) return;
    let frame = 0,
      last = performance.now();
    function tick(time: number) {
      if (!canPlay(s, id, end, g, Date.now())) return;
      if (time - last >= 30) {
        if (!origin.current) {
          if (!idleSpin(ball, Math.min(0.06, (time - last) / 1000))) return;
          draw(time);
        }
        last = time;
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [animate, rolling, open, hole, s, id, end, g, ball, ball.strokes]);

  useEffect(() => {
    if (!rolling) return;
    let frame = 0,
      last = performance.now(),
      saved = last;
    function tick(time: number) {
      if (!canPlay(s, id, end, g, Date.now())) return;
      const dt = Math.min(0.06, Math.max(0, (time - last) / 1000));
      last = time;
      const wasMoving = moving(ball);
      if (wasMoving) {
        const old = ball.index % holes.length,
          strokes = ball.strokes;
        if (animate) {
          trail.current = [
            ...trail.current.slice(-8),
            { x: ball.x, y: ball.y },
          ];
        }
        const sank = roll(ball, dt, tournament, (kind, x, y) => {
          if (kind === "cup" && animate)
            setCelebrate({ level: old, strokes, spin: ball.spin });
          if (animate) flashes.current.push({ kind, x, y, start: time });
          if (kind === "warp" || kind === "water") trail.current = [];
          if (kind === "water") setNotice("Splash! Back to your last spot.");
          if (kind === "fast")
            setNotice("Too fast for the cup. Try a softer putt.");
        });
        if (sank) {
          play.score++;
          if (!tournament) recordHole(play, old, strokes);
          s.best[g] = Math.max(s.best[g] ?? 0, play.score);
          setNotice(
            strokes === 1
              ? "Hole in one!"
              : strokes === holes[old].par
                ? "Par!"
                : strokes < holes[old].par
                  ? "Birdie!"
                  : "In the cup · " + strokes + " strokes",
          );
        }
        if (!moving(ball) || time - saved >= 500) {
          save();
          saved = time;
        }
      }
      if (!moving(ball)) trail.current = [];
      flashes.current = flashes.current
        .filter((f) => time - f.start < (f.kind === "cup" ? 540 : 260))
        .slice(-5);
      draw(time);
      if (moving(ball) || flashes.current.length)
        frame = requestAnimationFrame(tick);
      else {
        setRolling(false);
        setCelebrate(null);
      }
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [rolling, animate, s, id, end, g, ball, tournament, play, save]);

  function cancel() {
    origin.current = null;
    dragging(false);
    setAim(zero);
  }
  function drag(e: GestureResponderEvent, fire: boolean) {
    const start = origin.current;
    if (!start || !live() || rolling) {
      cancel();
      return;
    }
    const dx = (start.x - e.nativeEvent.pageX) / (scale * zoom),
      dy = (start.y - e.nativeEvent.pageY) / (scale * zoom);
    if (!fire) {
      setAim({ x: dx, y: dy });
      return;
    }
    cancel();
    putt(ball, dx, dy);
    if (moving(ball)) {
      if (s.settings.haptics) buzz(false);
      setNotice("");
      setRolling(true);
      save();
    }
  }
  function choose(n: number) {
    if (!live() || tournament || rolling) return;
    cancel();
    Object.assign(ball, tee(n));
    setNotice("");
    setMenu(false);
    save();
  }
  const score = relative(ball),
    net = (score > 0 ? "+" : "") + score;
  return (
    <View style={{ gap: 10 }}>
      <Row style={styles.between}>
        <View style={{ flex: 1 }}>
          <Tag>
            {open
              ? tournament
                ? ball.card.length + " / 18   ·   " + net + " VS PAR"
                : "MINI GOLF   ·   18 HOLES"
              : (tournament && width >= 390 ? "TOUR · " : "") +
                "HOLE " +
                numbered(level) +
                " · PAR " +
                hole.par +
                " · " +
                shownStrokes +
                (shownStrokes === 1 ? " STROKE" : " STROKES")}
          </Tag>
          <T z={26} numberOfLines={1} adjustsFontSizeToFit>
            {open
              ? tournament
                ? done
                  ? "Tour complete"
                  : "Scorecard"
                : "Choose a hole"
              : hole.name}
          </T>
        </View>
        <B title="End rest" on={endRest} />
      </Row>
      {open ? (
        <CourseList
          ball={ball}
          bests={play.golfBests}
          tournament={tournament}
          select={choose}
        />
      ) : (
        <>
          <View
            testID="golf-board"
            accessibilityLabel={
              hole.name + ". " + hole.tip + " Pull back and release to putt."
            }
            style={{
              alignSelf: "center",
              width: W * scale,
              height: H * scale,
              borderRadius: 23,
              overflow: "hidden",
              backgroundColor: "#0d5265",
              ...{ touchAction: "none" },
            }}
            onTouchStart={() => dragging(true)}
            onTouchEnd={() => dragging(false)}
            onTouchCancel={cancel}
            onStartShouldSetResponder={() => live() && !rolling}
            onResponderTerminationRequest={() => false}
            onResponderGrant={(e) => {
              origin.current = {
                x: e.nativeEvent.pageX,
                y: e.nativeEvent.pageY,
              };
            }}
            onResponderMove={(e) => drag(e, false)}
            onResponderRelease={(e) => drag(e, true)}
            onResponderTerminate={cancel}
          >
            <Rise key={level} style={{ flex: 1 }} pointerEvents="none">
              <Landscape level={level} />
              <Svg
                pointerEvents="none"
                style={{ position: "absolute", left: 0, top: 0 }}
                width="100%"
                height="100%"
                viewBox={"0 0 " + W + " " + H}
              >
                {hole.spinner && (
                  <Windmill
                    spinner={hole.spinner}
                    angle={celebrate?.spin ?? ball.spin}
                  />
                )}
                {trail.current.map(({ x, y }, i) => (
                  <Circle
                    key={i}
                    cx={x}
                    cy={y}
                    r={2 + i * 0.5}
                    fill="#fff"
                    opacity={i * 0.065}
                  />
                ))}
                {flashes.current.map((f, i) => (
                  <Effect
                    key={i}
                    flash={f}
                    t={(now - f.start) / (f.kind === "cup" ? 540 : 260)}
                  />
                ))}
                {celebrate === null && (
                  <>
                    <Directions ball={ball} aim={aim} />
                    <GolfBall x={ball.x} y={ball.y} />
                  </>
                )}
              </Svg>
            </Rise>
          </View>
          <Row style={{ minHeight: 22, justifyContent: "center" }}>
            {power > 0 ? (
              <>
                <T z={13} color={c.muted}>
                  POWER
                </T>
                <View
                  style={{
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: c.tile,
                    flex: 1,
                  }}
                >
                  <View
                    style={{
                      width: (power * 100 + "%") as `${number}%`,
                      height: 8,
                      borderRadius: 4,
                      backgroundColor: power > 0.85 ? c.orange : c.lime,
                    }}
                  />
                </View>
                <T z={15} style={{ width: 48, textAlign: "right" }}>
                  {Math.round(power * 100)}%
                </T>
              </>
            ) : (
              <T
                z={13}
                accessibilityLiveRegion="polite"
                color={notice ? c.lime : c.muted}
                style={styles.center}
              >
                {notice || hole.tip}
              </T>
            )}
          </Row>
        </>
      )}
      {!done && (
        <Row>
          <B
            flex
            kind="card"
            disabled={rolling}
            title={
              open
                ? "Back to hole"
                : tournament
                  ? "Card  " + net
                  : "Choose hole"
            }
            icon={
              open ? (
                <Flag {...icons} />
              ) : tournament ? (
                <ClipboardList {...icons} />
              ) : (
                <MapIcon {...icons} />
              )
            }
            on={() => {
              if (live()) {
                cancel();
                setMenu(!menu);
              }
            }}
          />
          {!tournament && !open && (
            <B
              flex
              kind="card"
              title="Retry hole"
              icon={<RotateCcw {...icons} />}
              disabled={rolling}
              on={() => choose(level)}
            />
          )}
        </Row>
      )}
    </View>
  );
}
