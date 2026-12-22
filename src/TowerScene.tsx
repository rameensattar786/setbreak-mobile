import React, { memo } from "react";
import Svg, {
  Defs,
  G,
  Path,
  Circle,
  Text,
  Ellipse,
  LinearGradient,
  Stop,
  type EllipseProps,
} from "react-native-svg";
import { rubber, PlateFinish, WeightPlate } from "./WeightPlate";
import { plateWeight } from "./plates";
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
const thickness = 15;
type V = [number, number];
function screen(x: number, z: number, y = 0): V {
  return [(x - z) * 0.92, (x + z) * 0.42 - y];
}
function center(p: Slab) {
  return screen(p.x + p.w / 2, p.z + p.d / 2);
}
function zoom(p: Slab) {
  return Math.min(1.94, 256 / (p.w + p.d));
}

// Project the circular rim through the same X and Z axes as the slide.
// A trimmed plate can be narrower on either diagonal.
function disc(p: Slab) {
  const [x, y] = center(p);
  const span = Math.hypot(p.w, p.d);
  const rx = 0.46 * span,
    ry = (0.42 * p.w * p.d) / span;
  const lean = (0.21 * (p.w * p.w - p.d * p.d)) / span / rx;
  return {
    rx,
    ry,
    transform: "matrix(1 " + lean + " 0 1 " + x + " " + y + ")",
  };
}
function Rim({ slab, ...props }: { slab: Slab } & EllipseProps) {
  return <Ellipse {...disc(slab)} {...props} />;
}
const Plate = memo(function Plate({
  slab,
  level,
  exposed = false,
  active = false,
  target = false,
}: {
  slab: Slab;
  level: number;
  exposed?: boolean;
  active?: boolean;
  target?: boolean;
}) {
  const lb = plateWeight((slab.w * slab.d) / (base.w * base.d));
  const { rx, ry, transform } = disc(slab);
  // Set each stamp on the tangent of its rim so it follows the curved side.
  const angle = rx < 24 ? 0 : Math.sin(level * 2.37) * 0.39;
  const stampX = rx * Math.sin(angle),
    stampY = ry * Math.cos(angle);
  const tilt =
    (-Math.atan2(ry * Math.sin(angle), rx * Math.cos(angle)) * 180) / Math.PI;
  const front = "M" + -rx + " 0a" + rx + " " + ry + " 0 0 0 " + 2 * rx + " 0";
  const wall =
    front + "v" + thickness + "a" + rx + " " + ry + " 0 0 1 " + -2 * rx + " 0Z";
  return (
    <G transform={transform}>
      <Path d={wall} fill="url(#rubberGloss)" />
      <Path
        d={front}
        transform={"translate(0 " + (thickness - 1) + ")"}
        stroke={rubber.deep}
        strokeWidth={2.5}
        fill="none"
      />
      <Path
        d={front}
        transform={"translate(0 " + (thickness - 3.3) + ")"}
        stroke={rubber.light}
        strokeOpacity={0.35}
        strokeWidth={0.9}
        fill="none"
      />
      <Path
        d={front}
        transform="translate(0 3.5)"
        stroke={rubber.deep}
        strokeOpacity={0.4}
        strokeWidth={1}
        fill="none"
      />
      <Ellipse
        rx={rx}
        ry={ry}
        fill={rubber.face}
        stroke={rubber.deep}
        strokeWidth={1.5}
      />
      {rx >= 8 && (
        <G
          transform={
            "translate(" +
            stampX +
            " " +
            (stampY + 7.7) +
            ") rotate(" +
            tilt +
            ")"
          }
        >
          <Text
            y={2.8}
            fill="white"
            fillOpacity={active ? 1 : 0.79}
            fontSize={8}
            fontWeight="900"
            textAnchor="middle"
          >
            {rx < 24 ? String(lb) : lb + " LB"}
          </Text>
        </G>
      )}
      {exposed && (
        <G
          testID={active ? "moving-plate" : target ? "target-plate" : undefined}
          transform={"scale(" + rx / 50 + " " + ry / 50 + ")"}
        >
          <WeightPlate lb={lb} />
        </G>
      )}
      <Ellipse
        rx={rx}
        ry={ry}
        fill="none"
        stroke={active ? "#f6f8ff" : rubber.light}
        strokeOpacity={active ? 0.78 : 0.5}
        strokeWidth={active ? 1.1 : 0.65}
      />
    </G>
  );
});

// The overhang is a circular segment. Rotate its cut face and curved
// edge together about the cut's midpoint as it falls.
function Offcut({
  cut,
  previous,
  landing,
  t,
}: {
  cut: Slab;
  previous: Slab;
  landing: Landing;
  t: number;
}) {
  const alongX = landing.axis === "x",
    side = landing.side;
  const wide = alongX ? previous.w : previous.d,
    depth = alongX ? previous.d : previous.w;
  const width = alongX ? cut.w : cut.d;
  const sweep = Math.acos(Math.max(-1, 1 - (2 * width) / wide));
  const turn = side * t * 4.6,
    cos = Math.cos(turn),
    sin = Math.sin(turn);
  const [cx, cy] = center(cut);
  const ring = (h: number) =>
    Array.from({ length: 25 }, (_, i) => {
      const angle = (i / 12 - 1) * sweep;
      const a = (side * ((Math.cos(angle) - 1) * wide + width)) / 2;
      const b = (Math.sin(angle) * depth) / 2;
      const out = a * cos + h * sin;
      const height = h * cos - a * sin - thickness / 2;
      return alongX ? screen(out, b, height) : screen(b, out, height);
    });
  const top = ring(thickness / 2),
    bottom = ring(-thickness / 2);
  const sides = top.map((a, i) => {
    const j = (i + 1) % top.length,
      b = top[j],
      c = bottom[j];
    const visible =
      ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) *
        (alongX ? side : -side) <
      0;
    return visible ? "M" + [a, b, c, bottom[i]].join("L") + "Z" : "";
  });
  const up = cos * 0.84 + sin > 0;
  return (
    <G x={cx} y={cy}>
      <Path
        d={"M" + (up ? top : bottom).join("L") + "Z"}
        fill={up ? rubber.face : rubber.deep}
        stroke={rubber.light}
        strokeWidth={0.8}
      />
      <Path
        d={sides.slice(0, -1).join("")}
        fill={rubber.edge}
        stroke={rubber.edge}
        strokeWidth={0.75}
      />
      {!!sides.at(-1) && <Path d={sides.at(-1)} fill={rubber.deep} />}
    </G>
  );
}
const Brushes = memo(function Brushes() {
  return (
    <Defs>
      <PlateFinish />
      <LinearGradient id="rubberGloss" x1="0%" y1="0%" x2="100%" y2="0%">
        <Stop offset="0%" stopColor="#14151a" />
        <Stop offset="6%" stopColor="#3b3d42" />
        <Stop offset="16%" stopColor="#282a30" />
        <Stop offset="36%" stopColor="#17181c" />
        <Stop offset="69%" stopColor="#111216" />
        <Stop offset="89%" stopColor="#07070a" />
        <Stop offset="98%" stopColor="#28292f" />
        <Stop offset="100%" stopColor="#0b0b0e" />
      </LinearGradient>
    </Defs>
  );
});

// Only the moving plate and transient effects change between presses.
const Body = memo(function Body({
  blocks,
  level,
}: {
  blocks: Slab[];
  level: number;
}) {
  const count = Math.min(level + 6, 20);
  return (
    <G>
      {Array.from({ length: count }, (_, i) => {
        const below = count - 1 - i;
        const slab = blocks[blocks.length - 1 - below] ?? base;
        const above = blocks[blocks.length - below] ?? base;
        return (
          <G key={level - below} y={thickness * below}>
            <Plate
              slab={slab}
              level={level - below}
              target={!below}
              exposed={!below || slab.w > above.w || slab.d > above.d}
            />
          </G>
        );
      })}
    </G>
  );
});
function Sparks({ slab, t, bonus }: { slab: Slab; t: number; bonus: boolean }) {
  const [x, y] = center(slab);

  const life = Math.min(1, t / 0.6);
  const scale = 1 + (0.16 + (bonus ? 0.25 : 0.08)) * (1 - (1 - life) ** 3);
  return (
    <G opacity={1 - life * life}>
      <Rim slab={slab} fill="#fff" fillOpacity={0.58 * (1 - life)} />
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
        <Rim
          slab={slab}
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
        <Offcut
          cut={cut}
          previous={landing.missed ? p : prev}
          landing={landing}
          t={elapsed}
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
              <Rim slab={shadow} fill="#12245f" opacity={0.24 * reveal} />
            )}
            <Rim
              slab={p}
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
              <Plate slab={p} level={s.level + 1} exposed active />
              {centered && (
                <Rim
                  slab={p}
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
