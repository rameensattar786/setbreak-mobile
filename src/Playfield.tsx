import React, { useEffect, useRef, useState } from "react";
import {
  View,
  useWindowDimensions,
  type GestureResponderEvent,
} from "react-native";
import Svg, { Rect, Circle, Path, Line } from "react-native-svg";
import { B, T, Tag, Row, Hint, c, styles } from "./ui";
import { holes, moving, relative, roll, putt } from "./golf";
import { Court } from "./Court";
import { Challenges } from "./Challenges";
import { canPlay, retry, type Game } from "./games";
import type { State } from "./workout";
export function Playfield({
  s,
  g,
  save,
  dragging,
}: {
  s: State;
  g: Game;
  save: () => void;
  dragging: (v: boolean) => void;
}) {
  const { width, height } = useWindowDimensions(),
    scale = Math.min(
      1.16,
      (width - 44) / 300,
      Math.max(0.52, (height - 342) / 390),
    );
  const r = s.rest!,
    { id, end } = r,
    p = s.games[g]!,
    b = p.golf,
    course = g === "Tournament",
    hole = holes[b.index % 18];
  const [, draw] = useState(0),
    [card, show] = useState(false);
  const origin = useRef<{ x: number; y: number; t: number } | null>(null);
  const [aim, setAim] = useState([0, 0]);
  const live = () => canPlay(s, id, end, g, Date.now());
  function changed() {
    s.best[g] = Math.max(s.best[g] ?? 0, p.score);
    draw((x) => x + 1);
    save();
  }
  const stopped = !moving(b);
  useEffect(() => {
    if (!moving(b)) return;
    let frame = 0,
      last = performance.now(),
      saved = last;
    function tick(now: number) {
      if (!canPlay(s, id, end, g, Date.now())) return;
      const dt = Math.min(0.06, Math.max(0, (now - last) / 1000));
      last = now;
      if (roll(b, dt, course)) p.score++;
      draw((x) => x + 1);
      if (!moving(b) || now - saved > 500) {
        s.best[g] = Math.max(s.best[g] ?? 0, p.score);
        save();
        saved = now;
      }
      if (moving(b)) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [b, card, course, end, g, id, p, s, save, stopped]);
  function drag(e: GestureResponderEvent, fire: boolean) {
    const o = origin.current;
    if (!o || !live()) return;
    const dx = (o.x - e.nativeEvent.pageX) / scale,
      dy = (o.y - e.nativeEvent.pageY) / scale;
    if (fire) {
      origin.current = null;
      setAim([0, 0]);
      putt(b, dx, dy);
      changed();
    } else setAim([dx, dy]);
  }
  if (!course && g !== "Mini Golf")
    return (
      <View style={{ gap: 10 }}>
        {g === "Tower Stack" || g === "Basketball Flick" ? (
          <Court s={s} save={save} dragging={dragging} g={g} />
        ) : (
          <Challenges
            g={g}
            p={p}
            act={(fn) => {
              if (live()) {
                fn();
                changed();
              }
            }}
          />
        )}
        <B
          kind="plain"
          title="Retry"
          on={() => {
            if (live()) {
              retry(p, g);
              changed();
            }
          }}
        />
      </View>
    );
  const level = b.index % 18,
    done = course && b.index === 18,
    power = Math.min(1, Math.hypot(...aim) / 134);
  return (
    <View style={{ gap: 10 }}>
      <Row style={styles.between}>
        <Tag>
          {done
            ? "18 HOLES COMPLETE"
            : "HOLE " +
              (level + 1) +
              "   /   PAR " +
              hole.par +
              "   /   " +
              b.strokes +
              " STROKES"}
        </Tag>
        {course && (
          <B
            title={
              card
                ? "Course"
                : "Card  " + (relative(b) > 0 ? "+" : "") + relative(b)
            }
            on={() => show(!card)}
          />
        )}
      </Row>
      {card || done ? (
        <View style={styles.card}>
          <T z={24}>Scorecard</T>
          <Hint>Hole / par / strokes</Hint>
          <View style={styles.wrap}>
            {holes.map((h, i) => (
              <T key={i} style={{ width: "46%" }}>
                {i + 1} / {h.par} / {b.card[i] ?? "—"}
              </T>
            ))}
          </View>
        </View>
      ) : (
        <View
          style={{
            alignSelf: "center",
            width: 300 * scale,
            height: 390 * scale,
            borderRadius: 24,
            overflow: "hidden",
            ...{ touchAction: "none" },
          }}
          onTouchStart={() => dragging(true)}
          onTouchEnd={() => dragging(false)}
          onTouchCancel={() => dragging(false)}
          onResponderTerminationRequest={() => false}
          onStartShouldSetResponder={() => live()}
          onResponderGrant={(e) => {
            origin.current = {
              x: e.nativeEvent.pageX,
              y: e.nativeEvent.pageY,
              t: Date.now(),
            };
          }}
          onResponderMove={(e) => drag(e, false)}
          onResponderRelease={(e) => drag(e, true)}
          onResponderTerminate={() => {
            origin.current = null;
            setAim([0, 0]);
          }}
        >
          <Svg
            pointerEvents="none"
            width="100%"
            height="100%"
            viewBox="-10 -10 320 410"
          >
            <Rect x={-10} y={-10} width={320} height={410} fill={c.deep} />
            <Rect width={300} height={390} rx={16} fill={c.green} />
            {Array.from({ length: 7 }, (_, i) => (
              <Rect
                key={i}
                x={1}
                y={14 + i * 54}
                width={298}
                height={27}
                fill="#38906b"
                rx={6}
              />
            ))}
            {hole.walls.map((w, i) => (
              <Rect key={i} {...w} rx={4} fill={c.deep} />
            ))}
            <Circle cx={hole.x} cy={hole.y} r={10} fill={c.ink} />
            <Path
              d={"M" + hole.x + " " + hole.y + "v-44"}
              stroke="white"
              strokeWidth={2}
            />
            <Path
              d={"M" + hole.x + " " + (hole.y - 45) + "l25 8 -25 8Z"}
              fill={c.orange}
            />
            {power > 0 && (
              <Line
                x1={b.x}
                y1={b.y}
                x2={b.x + aim[0] * 1.7}
                y2={b.y + aim[1] * 1.7}
                strokeDasharray="3 6"
                stroke={c.lime}
                strokeWidth={3}
              />
            )}
            <Circle cx={b.x} cy={b.y + 2} r={8} fill={c.deep} />
            <Circle cx={b.x} cy={b.y} r={7} fill="white" />
          </Svg>
        </View>
      )}
      <View style={{ height: 4, backgroundColor: c.tile, borderRadius: 4 }}>
        <View
          style={{
            height: 4,
            width: `${power * 100}%`,
            backgroundColor: c.lime,
          }}
        />
      </View>
      <Hint>Pull back anywhere to aim. Release to putt.</Hint>
      {!course && (
        <B
          title="Retry hole"
          kind="plain"
          on={() => {
            if (live()) {
              Object.assign(b, {
                x: hole.start,
                y: 327,
                vx: 0,
                vy: 0,
                strokes: 0,
              });
              changed();
            }
          }}
        />
      )}
    </View>
  );
}
