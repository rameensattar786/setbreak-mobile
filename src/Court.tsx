import React, { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { useViewport } from "./viewport";
import Svg, { Path, Circle, Rect } from "react-native-svg";
import { flick, flight } from "./arcade";
import { canPlay } from "./games";
import type { State } from "./workout";
import { Hint, Tag, c } from "./ui";
export function Court({
  s,
  g,
  save,
  dragging,
}: {
  s: State;
  g: "Basketball Flick";
  save: () => void;
  dragging: (v: boolean) => void;
}) {
  const { id, end } = s.rest!,
    p = s.games[g]!,
    b = p.court;
  const [, draw] = useState(0),
    origin = useRef([0, 0, 0]),
    { width, height, zoom } = useViewport();
  const scale = Math.min(
    1.1,
    (width - 44) / 300,
    Math.max(0.52, (height - 350) / 390),
  );
  const active = !!(b.vx || b.vy);
  const saveScore = () => {
    p.score = b.points;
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
      flight(b, dt);
      draw((v) => v + 1);
      if (p.score !== b.points || now - saved > 750 || (!b.vx && !b.vy)) {
        p.score = b.points;
        s.best[g] = Math.max(s.best[g] ?? 0, p.score);
        save();
        saved = now;
      }
      if (b.vx || b.vy) idFrame = requestAnimationFrame(frame);
    }
    idFrame = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(idFrame);
  }, [active, s, id, end, g, b, p, save]);
  const area = {
    width: scale * 300,
    height: 390 * scale,
    borderRadius: 25,
    overflow: "hidden" as const,
    alignSelf: "center" as const,
    backgroundColor: c.card,
    ...{ touchAction: "none" },
  };
  return (
    <View style={{ gap: 10 }}>
      <Tag>
        {p.score} PTS / STREAK {b.streak} {b.last.toUpperCase()}
      </Tag>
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
          <Rect x={b.hoop + 30} y={120} width={20} height={4} fill={c.muted} />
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
      <Hint>Flick up toward the hoop. Speed sets power.</Hint>
    </View>
  );
}
