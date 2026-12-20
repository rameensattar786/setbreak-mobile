import React, { useEffect, useRef, useState } from "react";
import { View, Pressable } from "react-native";
import { useViewport } from "./viewport";
import Svg, { Path, Circle, Rect } from "react-native-svg";
import { drop, flick, flight, slide } from "./arcade";
import { canPlay, type Game } from "./games";
import type { State } from "./workout";
import { Hint, Tag, c } from "./ui";
export function Court({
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
  const { id, end } = s.rest!,
    p = s.games[g]!,
    b = p.court,
    t = p.stack,
    stack = g === "Tower Stack";
  const [, draw] = useState(0),
    origin = useRef([0, 0, 0]),
    { width, height, zoom } = useViewport();
  const scale = Math.min(
    1.1,
    (width - 44) / 300,
    Math.max(0.52, (height - 350) / 390),
  );
  const active = stack ? !t.over : !!(b.vx || b.vy);
  const saveScore = () => {
    p.score = stack ? t.points : b.points;
    s.best[g] = Math.max(s.best[g] ?? 0, p.score);
    save();
  };
  const live = () => canPlay(s, id, end, g, Date.now());
  useEffect(() => {
    if (!active) return;
    let idFrame = 0,
      last = performance.now(),
      saved = last;
    function frame(now: number) {
      if (!canPlay(s, id, end, g, Date.now())) return;
      const dt = Math.max(0, Math.min(0.06, (now - last) / 1000));
      last = now;
      if (stack) slide(t, dt);
      else flight(b, dt);
      draw((v) => v + 1);
      if (
        (p.score !== b.points && !stack) ||
        now - saved > 750 ||
        (!stack && !b.vx && !b.vy)
      ) {
        p.score = stack ? t.points : b.points;
        s.best[g] = Math.max(s.best[g] ?? 0, p.score);
        save();
        saved = now;
      }
      if (stack || b.vx || b.vy) idFrame = requestAnimationFrame(frame);
    }
    idFrame = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(idFrame);
  }, [active, s, id, end, g, t, b, p, stack, save]);
  const area = {
    width: scale * 300,
    height: 390 * scale,
    borderRadius: 25,
    overflow: "hidden" as const,
    alignSelf: "center" as const,
    backgroundColor: c.card,
    ...{ touchAction: "none" },
  };
  const recent = t.blocks.slice(-10);
  return (
    <View style={{ gap: 10 }}>
      <Tag>
        {p.score} PTS /{" "}
        {stack
          ? t.over
            ? "MISSED"
            : t.perfect
              ? "PERFECT +2"
              : "LEVEL " + t.blocks.length
          : "STREAK " + b.streak + "    " + b.last.toUpperCase()}
      </Tag>
      {stack ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Drop block"
          style={area}
          onPress={() => {
            if (live()) {
              drop(t);
              saveScore();
            }
          }}
        >
          <Svg
            pointerEvents="none"
            width="100%"
            height="100%"
            viewBox="0 0 300 390"
          >
            {recent.map((v, i) => (
              <Rect
                key={i}
                x={v.x}
                width={v.w}
                y={350 - i * 28}
                height={26}
                rx={4}
                fill={i % 2 ? c.green : "#53ad8c"}
              />
            ))}
            {!t.over && (
              <Rect
                x={t.x}
                width={recent[recent.length - 1].w}
                height={26}
                y={350 - recent.length * 28 - 20}
                rx={4}
                fill={c.lime}
              />
            )}
          </Svg>
        </Pressable>
      ) : (
        <View
          style={area}
          onTouchStart={() => dragging(true)}
          onTouchEnd={() => dragging(false)}
          onTouchCancel={() => dragging(false)}
          onResponderTerminationRequest={() => false}
          onStartShouldSetResponder={live}
          onResponderGrant={(e) => {
            origin.current = [
              e.nativeEvent.pageX,
              e.nativeEvent.pageY,
              Date.now(),
            ];
          }}
          onResponderRelease={(e) => {
            if (live()) {
              const [x, y, start] = origin.current;
              flick(
                b,
                (e.nativeEvent.pageX - x) / (scale * zoom),
                (e.nativeEvent.pageY - y) / (scale * zoom),
                Date.now() - start,
              );
              saveScore();
            }
          }}
        >
          <Svg
            width="100%"
            height="100%"
            viewBox="0 0 300 390"
            pointerEvents="none"
          >
            <Path
              d="M0 238H300 M28 390A122 122 0 0 1 272 390"
              stroke="#333a47"
              strokeWidth={3}
              fill="none"
            />
            <Rect
              x={b.hoop + 47}
              y={29}
              width={7}
              height={100}
              fill={c.white}
              rx={3}
            />
            {[-24, -12, 0, 12, 24].map((i) => (
              <Path
                key={i}
                d={"M" + (b.hoop + i) + " 122l" + -i * 0.45 + " 35"}
                stroke={c.muted}
                strokeWidth={2}
              />
            ))}
            <Rect
              x={b.hoop + 30}
              y={120}
              width={20}
              height={4}
              fill={c.muted}
            />
            <Rect
              x={b.hoop - 32}
              y={119}
              width={64}
              height={6}
              rx={3}
              fill={c.orange}
            />
            <Circle cx={b.x} cy={b.y} r={13} fill={c.orange} />
            <Path
              d={
                "M" +
                (b.x - 13) +
                " " +
                b.y +
                "h26 M" +
                b.x +
                " " +
                (b.y - 13) +
                "q-9 13 0 26"
              }
              stroke={c.ink}
              fill="none"
              strokeWidth={1.6}
            />
          </Svg>
        </View>
      )}
      <Hint>
        {stack
          ? t.over
            ? "Run over. Retry to start a new tower."
            : "Tap to drop. Align edges for a bonus."
          : "Flick up toward the hoop. Speed sets power."}
      </Hint>
    </View>
  );
}
