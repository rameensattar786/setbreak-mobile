import React, { memo } from "react";
import Svg, {
  Path,
  Circle,
  Ellipse,
  G,
  Rect,
  Defs,
  LinearGradient,
  Stop,
  Text as Label,
} from "react-native-svg";
import {
  hoopY,
  pixels,
  boardZ,
  boardHalfWidth,
  rim,
  project,
  inFlight,
  type Court,
  type Point,
} from "./arcade";

// Group the bricks by colour. The wall doesn't need a component per brick.
const bricks = ["#db6747", "#e47751", "#c65339", "#f28b5a"].map((fill, i) => {
  let d = "";
  for (let row = 0; row < 18; row++) {
    for (let col = 0; col < 9; col++) {
      const n = row * 9 + col,
        pick = (n * 37 + row * row * 11 + col * col * 3) % 23;
      if ((pick < 12 ? 0 : pick < 17 ? 1 : pick < 21 ? 2 : 3) !== i) continue;
      d +=
        "M" +
        (col * 46 - (row % 2) * 23 - 8) +
        " " +
        (row * 19 - 3) +
        "h41q2 0 2 2v14q0 1-2 1h-41q-2 0-2-2v-13q0-2 2-2Z";
    }
  }
  return <Path key={i} d={d} fill={fill} />;
});

function Ivy() {
  return (
    <G>
      <Path
        d="M0 0H83L65 16L42 21L37 36L18 34L24 55L11 77L0 80Z"
        fill="#822d27"
        opacity={0.32}
      />
      <Path d="M0 0H74L49 14L33 13L33 26L14 39L17 51L0 75Z" fill="#125649" />
      <Path d="M0 0H64L48 16L29 10L25 29L6 36L14 52L0 66Z" fill="#168865" />
      <Path
        d="M16 5L34 6L41 27L22 20Z M0 32L16 43L13 62L0 50Z M52 0L64 1L78 12L60 12Z"
        fill="#49c76c"
      />
      <Path
        d="M16 5L41 27L22 20Z M0 32L13 62L0 50Z M52 0L78 12L60 12Z"
        fill="#1a9263"
      />
      <Path
        d="M0 0H30L19 15L0 22Z M26 0H58L43 10Z M0 23L20 20L8 31L0 33Z"
        fill="#a4df64"
      />
      <Path
        d="M0 22L30 0L19 15Z M26 0H58L43 5Z M0 33L20 20L8 31Z"
        fill="#57bf63"
      />
    </G>
  );
}

const Yard = memo(function Yard() {
  return (
    <G>
      <Defs>
        <LinearGradient id="brickShade" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0" stopColor="#ffb55c" stopOpacity={0.24} />
          <Stop offset=".62" stopColor="#ba3d31" stopOpacity={0.15} />
          <Stop offset="1" stopColor="#6c2628" stopOpacity={0.36} />
        </LinearGradient>
        <LinearGradient id="courtPaint" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0" stopColor="#118d9e" />
          <Stop offset="1" stopColor="#35c0bc" />
        </LinearGradient>
      </Defs>
      <Rect width={340} height={321} fill="#ad4737" />
      {bricks}
      <Rect width={340} height={321} fill="url(#brickShade)" />
      <Path
        d="M0 0H340V56L301 54L308 42L252 63L254 48L195 76L134 44L40 89L49 67L0 100Z"
        fill="#772936"
        opacity={0.12}
      />
      <Ivy />
      <G transform="translate(340 0) scale(-.82 .76)">
        <Ivy />
      </G>
      <Rect y={304} width={340} height={17} fill="#873931" />
      <Rect y={307} width={340} height={10} fill="#ac4236" />
      <Rect y={317} width={340} height={183} fill="#f7b764" />
      <Path d="M0 317H340V333H0Z" fill="#d78948" />
      <Path
        d="M0 322H340M0 350H340M0 385H340M0 431H340M0 488H340"
        stroke="#bc682d"
        strokeWidth={1.5}
        opacity={0.38}
      />
      <Path
        d="M0 324H340M0 352H340M0 387H340M0 433H340M0 490H340"
        stroke="#ffdf92"
        strokeWidth={2}
        opacity={0.68}
      />
      <Path
        d="M47 350L36 385M293 350L304 385M23 431L0 488M317 431L340 488M124 488L122 500M218 488L220 500"
        stroke="#ce803f"
        strokeWidth={1.5}
      />
      <Path
        d="M87 318H253L363 441Q170 520 -23 441Z"
        fill="url(#courtPaint)"
        stroke="#125663"
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <Path
        d="M89 319H251L357 440Q170 513 -17 440Z"
        fill="none"
        stroke="#fff4cb"
        strokeWidth={2.5}
      />
      <Path d="M87 317H253L267 333H73Z" fill="#045a75" opacity={0.36} />
      <Path
        d="M122 332A48 14 0 0 0 218 332 M79 354H65M58 378H44M261 354H275M282 378H296"
        stroke="#fff8d6"
        strokeWidth={2.5}
        fill="none"
        opacity={0.9}
      />
      <Path
        d="M34 429A136 40 0 0 1 306 429"
        fill="none"
        stroke="#fff6d4"
        strokeDasharray="12 10"
        strokeWidth={2.5}
        opacity={0.82}
      />
      <Path d="M0 317H340" stroke="#733128" strokeWidth={3} />
      <Path
        d="M164 323L186 323L263 358L244 362Z"
        fill="#0c606f"
        opacity={0.32}
      />
      <Ellipse
        cx={170}
        cy={325}
        rx={22}
        ry={4.5}
        fill="#124f5a"
        opacity={0.62}
      />
    </G>
  );
});

function scoreboardLayout(height: number) {
  const scale = Math.min(1, (height - 60) / 365);
  const y = Math.min(20, Math.max(7, height * 0.075 - 19));
  return { scale, y, bottom: y + 55 * scale };
}
const board =
  "M-80 5V-46Q-80-55-71-62Q-55-75-33-75H-27Q-24-75-22-73L-16-67H16L22-73Q24-75 27-75H33Q55-75 71-62Q80-55 80-46V5Q80 9 76 11L42 27Q38 29 34 29H-34Q-38 29-42 27L-76 11Q-80 9-80 5Z";
const Backboard = memo(function Backboard({ height }: { height: number }) {
  const cy = hoopY(height);
  // Keep the rim fixed and leave a clear strip of wall above the shoulders.
  const sy = Math.min(1.07, (cy - scoreboardLayout(height).bottom - 12) / 75);
  const sx = (boardHalfWidth * pixels(boardZ)) / 80;
  return (
    <G transform={"translate(170 " + cy + ")"}>
      <Rect
        x={-6}
        width={12}
        height={height * 0.65 - cy}
        fill="#914139"
        stroke="#783134"
        strokeWidth={2}
      />
      <Rect x={-5} width={10} height={height * 0.65 - cy} fill="#c3d2c9" />
      <Rect x={-5} width={6} height={height * 0.65 - cy} fill="#fff6d8" />
      <Rect
        x={-8}
        y={height * 0.65 - cy - 8}
        width={16}
        height={8}
        rx={2}
        fill="#91acaa"
        stroke="#314953"
        strokeWidth={1.5}
      />
      <G transform={"scale(" + sx + " " + sy + ")"}>
        <Path
          d={board}
          transform="translate(6 11)"
          fill="#692631"
          opacity={0.35}
        />
        <Path
          d={board}
          transform="translate(0 4)"
          stroke="#762d27"
          strokeWidth={4}
          fill="#d5ceab"
        />
        <Path
          testID="backboard"
          d={board}
          fill="#fff9e8"
          stroke="#78312a"
          strokeWidth={2.6}
        />
        <Path
          d={board}
          transform="translate(0 -1.8) scale(.923 .89)"
          fill="none"
          stroke="#d84731"
          strokeWidth={3.5}
          strokeLinejoin="round"
        />
        <Path
          d="M-26 -4V-43H26V-4Z"
          fill="none"
          stroke="#ce382b"
          strokeWidth={4.5}
        />
        <Path d="M-27-2H32L24 26H-14Z" fill="#cf9e7e" opacity={0.35} />
        {[-65, 65].map((x) => (
          <G key={x}>
            <Circle cx={x} cy={-23} r={2.2} fill="#aba896" />
            <Circle cx={x} cy={-24} r={1.2} fill="#f1e8d8" />
          </G>
        ))}
      </G>
      <Rect x={-12} y={-7} width={24} height={15} rx={2} fill="#8a2924" />
      <Rect x={-10} y={-7} width={20} height={8} fill="#ef4a2e" />
    </G>
  );
});
export const Arena = memo(function Arena({ height }: { height: number }) {
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox={"0 0 340 " + height}
      pointerEvents="none"
    >
      <G transform={"scale(1 " + height / 500 + ")"}>
        <Yard />
      </G>
      <Backboard height={height} />
    </Svg>
  );
});

// Seven-segment readouts stay crisp at small sizes and don't require a font download.
const segments = [
  "M2 0H10L11 1.3 9.5 2.7H2.5L1 1.3Z",
  "M11.4 1.8L12.7 3V10L11.4 11.1 10 9.8V3.3Z",
  "M11.4 12L12.7 13.4V20.4L11.4 21.8 10 20.4V13.5Z",
  "M2.5 20.9H9.5L11 22.3 10 23.5H2L1 22.3Z",
  "M.6 12L2 13.5V20.4L.6 21.8-.7 20.4V13.4Z",
  "M.6 1.8L2 3.3V9.8L.6 11.1-.7 10V3Z",
  "M2.3 10.4H9.7L11 11.6 9.7 13H2.3L1 11.6Z",
];
const digits = [63, 6, 91, 79, 102, 109, 125, 7, 127, 111].map((mask) =>
  segments.filter((_, i) => mask & (1 << i)).join(""),
);
function Readout({
  value,
  x,
  title,
  color,
}: {
  value: number;
  x: number;
  title: string;
  color: string;
}) {
  const n = String(value).padStart(2, "0");
  return (
    <G x={x}>
      <Label
        y={15}
        x={0}
        textAnchor="middle"
        fontFamily="Manrope_800ExtraBold"
        fontSize={10}
        letterSpacing={1.4}
        fill="#fff6d9"
      >
        {title}
      </Label>
      <G
        testID={"court-" + title.toLowerCase()}
        transform={
          "translate(0 20) scale(" + Math.min(1.05, 4 / n.length) + ")"
        }
      >
        {Array.from(n, (digit, i) => (
          <G key={i} x={(i - (n.length - 1) / 2) * 17 - 6}>
            <Path d={digits[+digit]} fill={color} />
          </G>
        ))}
      </G>
    </G>
  );
}
export const Scoreboard = memo(function Scoreboard({
  height,
  points,
  streak,
}: {
  height: number;
  points: number;
  streak: number;
}) {
  const { scale, y } = scoreboardLayout(height);
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox={"0 0 340 " + height}
      pointerEvents="none"
    >
      <G
        transform={
          "translate(170 " +
          y +
          ") scale(" +
          Math.max(0.93, scale) +
          " " +
          scale +
          ")"
        }
      >
        <Rect
          x={-90}
          width={184}
          y={6}
          height={55}
          rx={8}
          fill="#7e342b"
          opacity={0.62}
        />
        <Rect
          testID="scoreboard"
          x={-92}
          width={184}
          height={55}
          rx={8}
          fill="#182935"
          stroke="#532c27"
          strokeWidth={2}
        />
        <Rect
          x={-89}
          width={178}
          y={1}
          height={50}
          rx={6}
          fill="#213a44"
          stroke="#45616b"
          strokeWidth={2}
        />
        <Rect x={-82} width={164} y={4} height={45} rx={4} fill="#10212b" />
        <Circle cx={-86} cy={27} r={1.7} fill="#769097" />
        <Circle cx={86} cy={27} r={1.7} fill="#769097" />
        <Path d="M0 10V43" stroke="#40535b" strokeWidth={1.5} />
        <Readout x={-43} value={points} title="SCORE" color="#ffcb57" />
        <Readout x={43} value={streak} title="STREAK" color="#81efcc" />
      </G>
    </Svg>
  );
});
// Project seams on the front hemisphere as the ball spins backwards.
function seams(angle: number) {
  const co = Math.cos(angle),
    si = Math.sin(angle);
  let d = "M0 -50V50";
  for (const stripe of [-1, 0, 1]) {
    let pen = false;
    for (let i = 0; i <= 72; i++) {
      const a = (i * Math.PI) / 36;
      const x = stripe
        ? stripe * (0.38 + 0.42 * Math.cos(a) ** 2)
        : Math.cos(a);
      const yz = stripe ? Math.sqrt(1 - x * x) : 1;
      const y = stripe ? yz * Math.cos(a) : 0,
        z = yz * Math.sin(a);
      if (y * si + z * co < 0) {
        pen = false;
        continue;
      }
      d +=
        (pen ? "L" : "M") +
        (50 * x).toFixed(2) +
        " " +
        (50 * (y * co - z * si)).toFixed(2);
      pen = true;
    }
  }
  return d;
}
const Basketball = memo(function Basketball({ angle }: { angle: number }) {
  const lines = seams(angle + 0.29);
  return (
    <G>
      <Circle r={50} fill="#ca421a" stroke="#542119" strokeWidth={3} />
      <Path
        d="M-49-3A49 49 0 0 1 47-14Q48 25 8 36Q-34 45-49-3Z"
        fill="#fa7020"
      />
      <Path
        d="M-45-13A47 47 0 0 1 34-32Q16-9-11-1Q-31 5-45-13Z"
        fill="#ff9930"
      />
      <G rotation={-22}>
        <Path
          d={lines}
          stroke="#ffb74a"
          transform="translate(0 1.3)"
          strokeWidth={4.7}
          fill="none"
          opacity={0.45}
        />
        <Path
          d={lines}
          stroke="#53211b"
          strokeWidth={3.8}
          fill="none"
          strokeLinecap="round"
        />
      </G>
      <Path
        d="M-44-15Q-39-32-20-41"
        fill="none"
        stroke="#ffe694"
        strokeLinecap="round"
        strokeWidth={3}
      />
      <Ellipse
        cx={-17}
        cy={-32}
        rx={6}
        ry={3.3}
        fill="#ffe08a"
        opacity={0.88}
      />
      <Circle r={49.6} stroke="#63241a" strokeWidth={2.5} fill="none" />
    </G>
  );
});
const rimSize = rim.r * pixels(rim.z);
const Net = memo(function Net({
  front,
  pull,
}: {
  front: boolean;
  pull: number;
}) {
  const side = front ? 1 : -1;
  // Each row has half a knot's offset. Stretch the centre when the ball lands.
  const rows = [
    [rimSize, 0, 7],
    [24 + pull * 4, 13 + pull * 3, 5],
    [19 + pull * 6, 25 + pull * 9, 4],
    [17 + pull * 3, 39 + pull * 15, 2.5],
  ];
  const knots = 5;
  const knot = (row: number, n: number) => {
    const [r, y, bow] = rows[row];
    const f = (2 * (n + (row % 2) * 0.5)) / knots - 1;
    return [r * f, y + side * bow * (1 - f * f)].join(" ");
  };
  let mesh = "";
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < knots; i++) {
      const mid = knot(j % 2 ? j : j + 1, i);
      const outer = j % 2 ? j + 1 : j;
      mesh += "M" + knot(outer, i) + "L" + mid + "L" + knot(outer, i + 1);
    }
  }
  const arc =
    "M" +
    -rimSize +
    " 0A" +
    rimSize +
    " 7 0 0 " +
    (front ? 0 : 1) +
    " " +
    rimSize +
    " 0";
  return (
    <G>
      {front && (
        <Path
          d={mesh}
          stroke="#5d3933"
          opacity={0.69}
          strokeWidth={3.6}
          strokeLinejoin="round"
          fill="none"
        />
      )}
      <Path
        d={mesh}
        stroke={front ? "#fffdee" : "#c6d9cc"}
        opacity={front ? 1 : 0.8}
        strokeWidth={front ? 2.1 : 1.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <Path
        d={arc}
        stroke="#74211e"
        strokeWidth={7.4}
        strokeLinecap="round"
        fill="none"
      />
      <Path
        d={arc}
        stroke={front ? "#ff4124" : "#dc301e"}
        strokeWidth={4.6}
        strokeLinecap="round"
        fill="none"
      />
      <Path
        d={arc}
        stroke="#ffaf62"
        strokeWidth={1.5}
        transform="translate(0 -1.1)"
        fill="none"
      />
    </G>
  );
});
export type Aim = { dx: number; dy: number };
export function Shot({
  b,
  height,
  aim,
  trail,
  animate,
  entry,
}: {
  b: Court;
  height: number;
  aim: Aim | null;
  trail: Point[];
  animate: boolean;
  entry: number;
}) {
  const p = project(b, height),
    cy = hoopY(height),
    active = inFlight(b);
  const inNet = b.z >= rim.z - rim.r && Math.abs(b.x) < rim.r + 0.1;
  const pull = animate ? Math.sin(Math.min(1, b.net / 0.36) * Math.PI) : 0;
  const front = (
    <G x={170} y={cy}>
      <Net front pull={pull} />
    </G>
  );
  const fade = active ? Math.max(0, Math.min(1, (b.y - 0.39) * 1.55)) : 1;
  const back = active && b.z > rim.z + rim.r;
  const backRim = (
    <G x={170} y={cy}>
      <Net front={false} pull={pull} />
    </G>
  );
  const hand = aim ? Math.min(1, Math.max(0, -aim.dy / 58)) : 0;
  const lift = (1 - entry) ** 3;
  const scale = (p.r / 50) * (1 - 0.045 * hand);
  const ring = animate && b.net > 0 && b.net < 0.45 ? b.net / 0.45 : 0;
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox={"0 0 340 " + height}
      pointerEvents="none"
    >
      <Ellipse
        cx={p.x + 6}
        cy={height - 39 - Math.min(1, b.z / rim.z) * (height * 0.35 - 39)}
        rx={1.04 * p.r}
        ry={0.27 * p.r}
        fill="#0c4251"
        opacity={active ? 0.19 : 0.42}
      />
      {!!ring && (
        <G opacity={1 - ring}>
          <Ellipse
            cx={170}
            cy={cy}
            rx={rimSize + ring * 42}
            ry={9 + ring * 14}
            stroke="#fff9ac"
            strokeWidth={3}
            fill="none"
          />
          {Array.from({ length: 15 }, (_, i) => (
            <Circle
              key={i}
              cx={170 + Math.cos(2.4 * i) * (rimSize + ring * 52)}
              cy={cy + Math.sin(2.4 * i) * ring * 54 + ring * ring * 28}
              r={(i % 3) + 1}
              fill={i % 2 ? "#ffd463" : "#fff"}
            />
          ))}
        </G>
      )}
      {!back && backRim}
      {!inNet && front}
      {active &&
        animate &&
        trail.map((point, i) => {
          const a = project(point, height);
          return (
            <Circle
              key={i}
              cx={a.x}
              cy={a.y}
              r={a.r * 0.24}
              fill={b.streak > 1 ? "#ff862e" : "#ffebba"}
              opacity={(0.22 * (i + 1)) / trail.length}
            />
          );
        })}
      {aim && aim.dy < -8 && (
        <G>
          {Array.from({ length: 7 }, (_, i) => {
            const d = (height * 0.38 * (i + 1)) / 8;
            const x = p.x + (aim.dx / -aim.dy) * d;
            return (
              <Circle
                key={i}
                cx={x}
                cy={p.y - d}
                r={4 - i * 0.28}
                stroke="#124756"
                strokeWidth={1.2}
                fill="white"
                opacity={0.9}
              />
            );
          })}
        </G>
      )}
      <G
        testID="basketball"
        transform={
          "translate(" +
          p.x +
          " " +
          (p.y - 8 * hand + lift * 104) +
          ") scale(" +
          scale +
          ")"
        }
        opacity={fade}
      >
        <Basketball angle={animate ? b.angle : 0} />
      </G>
      {back && backRim}
      {inNet && front}
    </Svg>
  );
}
