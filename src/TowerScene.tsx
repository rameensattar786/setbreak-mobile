import React, { memo } from "react";
import Svg, {
  Defs,
  G,
  Path,
  Circle,
  LinearGradient,
  Stop,
} from "react-native-svg";
import {
  aligned,
  base,
  top,
  axis,
  type Slab,
  type Landing,
  type Stack,
} from "./tower";

export const W = 340;
const thickness = 21;
type V = [number, number];
function screen(x: number, z: number, y = 0): V {
  return [(x - z) * 0.92, (x + z) * 0.42 - y];
}
function center(p: Slab) {
  return screen(p.x + p.w / 2, p.z + p.d / 2);
}
function zoom(p: Slab) {
  return Math.min(1.52, 200 / (p.w + p.d));
}
function face(p: Slab) {
  return (
    "M" +
    [
      screen(p.x, p.z),
      screen(p.x + p.w, p.z),
      screen(p.x + p.w, p.z + p.d),
      screen(p.x, p.z + p.d),
    ].join("L") +
    "Z"
  );
}
function shade(hue: number, l: number, s = 0.82) {
  const a = s * Math.min(l, 1 - l);
  const channel = (n: number) => {
    const k = (n + (hue + 3600) / 30) % 12;
    return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  return "rgb(" + channel(0) + "," + channel(8) + "," + channel(4) + ")";
}
function hueAt(level: number) {
  return (((155 - level * 16) % 360) + 360) % 360;
}

// Top, front right, front left, underside and both back faces. Winding
// determines which three surfaces are visible as the offcut turns in 3D.
const surfaces = [
  [0, 1, 2, 3],
  [2, 1, 5, 6],
  [3, 2, 6, 7],
  [7, 6, 5, 4],
  [0, 3, 7, 4],
  [1, 0, 4, 5],
];
function mesh(p: Slab, turn = 0, alongX = true) {
  const sine = Math.sin(turn),
    cosine = Math.cos(turn);
  const vertices: V[] = [];
  for (const layer of [0, 1]) {
    for (const [u, v] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ]) {
      let x = (u - 0.5) * p.w,
        z = (v - 0.5) * p.d;
      const h = (0.5 - layer) * thickness;
      const side = alongX ? x : z;
      const out = side * cosine + h * sine;
      const y = h * cosine - side * sine;
      if (alongX) x = out;
      else z = out;
      vertices.push(
        screen(p.x + p.w / 2 + x, p.z + p.d / 2 + z, y - thickness / 2),
      );
    }
  }
  return surfaces.map((indices) => {
    const points = indices.map((i) => vertices[i]);
    const [a, b, c] = points;
    if ((b[0] - a[0]) * (c[1] - a[1]) <= (b[1] - a[1]) * (c[0] - a[0]))
      return null;
    return "M" + points.join("L") + "Z";
  });
}

const Block = memo(function Block({
  slab,
  level,
  active = false,
  turn = 0,
  alongX = true,
}: {
  slab: Slab;
  level: number;
  active?: boolean;
  turn?: number;
  alongX?: boolean;
}) {
  const hue = hueAt(level);
  const faces = mesh(slab, turn, alongX);
  const rim =
    "M" +
    screen(slab.x, slab.z + slab.d) +
    "L" +
    screen(slab.x + slab.w, slab.z + slab.d) +
    "L" +
    screen(slab.x + slab.w, slab.z);
  const colors = [
    shade(hue, active ? 0.76 : 0.67),
    shade(hue + 13, 0.375, 0.76),
    shade(hue, 0.535),
    shade(hue + 15, 0.28),
    shade(hue, 0.45),
    shade(hue + 6, 0.48),
  ];
  return (
    <G>
      {faces.map(
        (d, i) =>
          d && (
            <Path
              key={i}
              d={d}
              fill={colors[i]}
              stroke={colors[i]}
              strokeWidth={0.65}
              strokeLinejoin="round"
            />
          ),
      )}
      {!turn && (
        <>
          <Path d={faces[2]!} fill="url(#stackSide)" />
          <Path d={faces[1]!} fill="url(#stackShade)" />
          <Path
            d={faces[0]!}
            fill="url(#stackShine)"
            stroke={active ? "#ffffed" : "#edffff"}
            strokeOpacity={active ? 0.95 : 0.54}
            strokeWidth={active ? 1.45 : 0.65}
            strokeLinejoin="round"
          />
          <Path
            d={rim}
            y={thickness - 1}
            stroke="#191557"
            strokeOpacity={active ? 0.24 : 0.15}
            strokeWidth={2}
            fill="none"
          />
          <Path
            d={rim}
            fill="none"
            stroke="#fff"
            strokeOpacity={0.62}
            strokeWidth={1.15}
          />
          <Path
            d={
              "M" +
              screen(slab.x + slab.w, slab.z + slab.d) +
              "v" +
              (thickness - 1)
            }
            stroke="#fff"
            strokeWidth={0.9}
            strokeOpacity={0.32}
          />
        </>
      )}
    </G>
  );
});

const Brushes = memo(function Brushes() {
  return (
    <Defs>
      <LinearGradient id="stackSide" x1="0%" x2="100%" y1="0%" y2="5%">
        <Stop offset="0%" stopColor="#fff" stopOpacity={0.22} />
        <Stop offset="54%" stopColor="#fff" stopOpacity={0.03} />
        <Stop offset="100%" stopColor="#302c8a" stopOpacity={0.09} />
      </LinearGradient>
      <LinearGradient id="stackShade" x1="0%" x2="100%" y1="0%" y2="0%">
        <Stop offset="0%" stopColor="#121454" stopOpacity={0.22} />
        <Stop offset="100%" stopColor="#6de8ff" stopOpacity={0.11} />
      </LinearGradient>
      <LinearGradient id="stackShine" x1="0%" x2="85%" y1="0%" y2="65%">
        <Stop offset="0%" stopColor="#fff" stopOpacity={0.61} />
        <Stop offset="38%" stopColor="#fff" stopOpacity={0.27} />
        <Stop offset="38.5%" stopColor="#fff" stopOpacity={0.13} />
        <Stop offset="51%" stopColor="#fff" stopOpacity={0.16} />
        <Stop offset="100%" stopColor="#fff" stopOpacity={0} />
      </LinearGradient>
    </Defs>
  );
});

// Only the moving block and transient effects change between presses.
const Body = memo(function Body({
  blocks,
  level,
}: {
  blocks: Slab[];
  level: number;
}) {
  const count = Math.min(level + 13, 20);
  return (
    <G>
      {Array.from({ length: count }, (_, i) => {
        const below = count - 1 - i;
        const slab = blocks[blocks.length - 1 - below] ?? base;
        return (
          <G key={level - below} y={thickness * below}>
            <Block slab={slab} level={level - below} />
          </G>
        );
      })}
    </G>
  );
});
function Sparks({ slab, t, bonus }: { slab: Slab; t: number; bonus: boolean }) {
  const [x, y] = center(slab);
  const path = face(slab);
  const life = Math.min(1, t / 0.6);
  const scale = 1 + (0.16 + (bonus ? 0.25 : 0.08)) * (1 - (1 - life) ** 3);
  return (
    <G opacity={1 - life * life}>
      <Path d={path} fill="#fff" fillOpacity={0.58 * (1 - life)} />
      <G
        transform={
          "translate(" +
          x +
          " " +
          y +
          ") scale(" +
          scale +
          ") translate(" +
          -x +
          " " +
          -y +
          ")"
        }
      >
        <Path
          d={path}
          stroke={bonus ? "#fff495" : "white"}
          strokeWidth={2.3 * (1 - life)}
          fill="none"
        />
      </G>
      {Array.from({ length: bonus ? 24 : 13 }, (_, i) => {
        const angle = i * 2.4;
        const vx = Math.cos(angle),
          vz = Math.sin(angle);
        const [px, py] = screen(
          vx * (slab.w / 2 + life * 32),
          vz * (slab.d / 2 + life * 32),
          life * (72 + (i % 4) * 16) - life * life * 65,
        );
        return (
          <Circle
            key={i}
            cx={px + x}
            cy={py + y}
            r={1.25 + (i % 3) * 0.7}
            fill={i % 2 === 0 ? "#fff8a6" : "white"}
          />
        );
      })}
    </G>
  );
}

type Visual = { landing: Landing; elapsed: number };
export function TowerScene({
  s,
  height,
  fx,
}: {
  s: Stack;
  height: number;
  fx: Visual | null;
}) {
  const p = top(s),
    prev = s.blocks[s.blocks.length - 2] ?? p;
  const { landing, elapsed = 0 } = fx ?? {};
  const follow =
    landing && !landing.missed ? Math.max(0, 1 - elapsed / 0.33) ** 3 : 0;
  const [cx, cy] = center(p),
    [oldX, oldY] = center(prev);
  const scale = zoom(p) + (zoom(prev) - zoom(p)) * follow;
  const x = -cx + (cx - oldX) * follow;
  const y = -cy + (cy - oldY - thickness) * follow;
  const movingX = axis(s) === "x";
  const [dx, dy] = movingX ? screen(s.offset, 0) : screen(0, s.offset);
  const centered = aligned(s);
  const reveal = landing ? Math.min(1, elapsed / 0.15) : 1;
  const shadow = { ...p };
  if (movingX) {
    shadow.x += Math.max(0, s.offset);
    shadow.w -= Math.abs(s.offset);
  } else {
    shadow.z += Math.max(0, s.offset);
    shadow.d -= Math.abs(s.offset);
  }
  const cut = landing?.offcut;
  const drift = landing ? landing.side * elapsed * 59 : 0;
  const fall = 1050 * elapsed ** 2 + 50 * elapsed;
  const [ox, oy] = landing?.axis === "x" ? screen(drift, 0) : screen(0, drift);
  const fragment =
    landing && cut && elapsed < 0.63 ? (
      <G
        testID="stack-offcut"
        x={ox}
        y={oy + fall - (landing.missed ? thickness : 0)}
        opacity={Math.min(1, (0.63 - elapsed) * 5)}
      >
        <Block
          slab={cut}
          level={landing.level}
          turn={landing.side * elapsed * 4.6}
          alongX={landing.axis === "x"}
        />
      </G>
    ) : null;
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox={"0 0 " + W + " " + height}
      pointerEvents="none"
    >
      <Brushes />
      <G
        transform={
          "translate(170 " +
          height * 0.565 +
          ") scale(" +
          scale +
          ") translate(" +
          x +
          " " +
          y +
          ")"
        }
      >
        {landing?.side === -1 && fragment}
        <Body blocks={s.blocks} level={s.level} />
        {!s.over && (
          <>
            {shadow.w > 0 && shadow.d > 0 && (
              <Path d={face(shadow)} fill="#12245f" opacity={0.24 * reveal} />
            )}
            <Path
              d={face(p)}
              fill="none"
              stroke="white"
              strokeWidth={centered ? 2 : 1.25}
              opacity={0.8}
            />
            <G
              testID="stack-moving"
              x={dx}
              y={dy - thickness - 3}
              opacity={reveal}
            >
              <Block slab={p} level={s.level + 1} active />
              {centered && (
                <Path
                  d={face(p)}
                  fill="white"
                  fillOpacity={0.26}
                  stroke="white"
                  strokeWidth={2.3}
                />
              )}
            </G>
          </>
        )}
        {landing?.side === 1 && fragment}
        {landing?.perfect && elapsed < 0.6 && (
          <Sparks slab={p} t={elapsed} bonus={landing.bonus} />
        )}
      </G>
    </Svg>
  );
}
