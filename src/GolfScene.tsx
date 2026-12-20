import React, { memo } from "react";
import Svg, {
  G,
  Path,
  Line,
  Circle,
  Ellipse,
  Rect,
  Defs,
  ClipPath,
  LinearGradient,
  RadialGradient,
  Stop,
} from "react-native-svg";
import { W, H, holes, type Rail } from "./courses";
import { radius } from "./golf";

const palettes = [
  {
    deep: "#075e83",
    sea: "#15b6c3",
    foam: "#76ebe3",
    grass: "#56bf62",
    light: "#9bdc69",
    bank: "#9a5125",
    wood: "#ffcf7b",
    tree: "#188564",
    top: "#50d58a",
    stone: "#72949e",
  },
  {
    deep: "#1260a1",
    sea: "#00c7d0",
    foam: "#9cfff0",
    grass: "#57c974",
    light: "#bade63",
    bank: "#a84f3d",
    wood: "#ffbd76",
    tree: "#129468",
    top: "#b3ea59",
    stone: "#f1af68",
  },
  {
    deep: "#252468",
    sea: "#3664b3",
    foam: "#7ddfff",
    grass: "#218f85",
    light: "#58cfa8",
    bank: "#5864a0",
    wood: "#c6e1ff",
    tree: "#3e77a0",
    top: "#b3ecff",
    stone: "#819ee7",
  },
];
type Palette = (typeof palettes)[number];
const fairwayChecks = () => {
  let path = "";
  for (let y = -1; y < 15; y++)
    for (let x = -1; x < 9; x++) {
      path +=
        "M" + (x * 52 + (y % 2) * 26) + " " + y * 32 + "l26 16 -26 16 -26 -16Z";
    }
  return path;
};
const checks = fairwayChecks();
const ripples = Array.from(
  { length: 150 },
  (_, i) =>
    "M" +
    ((i * 67) % W) +
    " " +
    ((i * i * 7) % H) +
    "q3 2 7 0t" +
    (3 + (i % 9)) +
    " 0",
).join("");
const grass = Array.from(
  { length: 88 },
  (_, i) => "M" + ((i * 137) % W) + " " + ((i * 73) % H) + "l1 2 2 -3",
).join("");

function Pine({ p, ice }: { p: Palette; ice: boolean }) {
  return (
    <>
      <Path d="M-2 0v-13h5V0Z" fill="#6c432d" />
      <Path
        d="M0 -42L-10 -22L-6 -23L-15 -8Q0 1 15 -8L6 -23L10 -22Z"
        fill="#10475a"
      />
      <Path d="M0 -42L-10 -22L-6 -23L-15 -8L0 -6Z" fill={p.tree} />
      <Path
        d="M0 -43L-11 -21L-6 -22L-15 -9L-6 -10L0 -17L7 -13L3 -23L10 -21Z"
        fill={p.top}
      />
      <Path d="M0 -42L0 -20L9 -21Z" fill={p.tree} />
      <Path
        d="M-7 -26L0 -43L6 -30L0 -32L-3 -27Z"
        fill={ice ? "white" : "#a3ea74"}
      />
    </>
  );
}
function Palm({ p }: { p: Palette }) {
  return (
    <>
      <Path
        d="M0 0Q-9 -16 0 -27"
        stroke="#934728"
        strokeWidth={5}
        fill="none"
      />
      <Path
        d="M-2 0Q-11 -16 -1 -27"
        stroke="#ffb65b"
        strokeWidth={2}
        fill="none"
      />
      {[-47, 27, 91, 153, 208, 262].map((a, i) => (
        <G key={a} transform={"translate(0,-26) rotate(" + a + ")"}>
          <Path
            d="M0 0Q11 -15 23 1L16 -1L16 -4L14 -1L9 -2L8 -5L6 -1Z"
            fill={i % 2 ? p.top : p.tree}
          />
          <Path d="M0 0Q11 -9 23 1L16 1L14 -1L12 1Z" fill="#14745f" />
        </G>
      ))}
      <Circle cy={-24} r={4} fill="#975032" />
    </>
  );
}
function Islet({
  x,
  y,
  size,
  world,
  p,
}: {
  x: number;
  y: number;
  size: number;
  world: number;
  p: Palette;
}) {
  return (
    <G transform={"translate(" + x + "," + y + ") scale(" + size + ")"}>
      <Ellipse cy={5} cx={4} rx={35} ry={14} fill={p.deep} opacity={0.7} />
      <Ellipse cy={2} rx={33} ry={13} fill={p.foam} opacity={0.9} />
      <Path
        d="M-29 1L-24 -8L-9 -14L17 -13L30 -4L26 6L11 12L-16 10Z"
        fill={world === 1 ? "#be7557" : "#3f627c"}
      />
      <Path d="M-29 1L-24 -10L-6 -15L17 -13L30 -4L14 6L-12 6Z" fill={p.stone} />
      <Path
        d="M-27 -2L-19 -11L0 -17L18 -12L27 -4L9 3L-14 3Z"
        fill={["#99ce59", "#ffe19d", "#f3fdff"][world]}
      />
      <Ellipse cx={6} cy={-5} rx={14} ry={4} fill="#19334e" opacity={0.3} />
      <G y={-5}>
        {world === 1 ? <Palm p={p} /> : <Pine p={p} ice={world === 2} />}
      </G>
      <G transform="translate(-15,-2) scale(.65)">
        {world === 1 ? <Palm p={p} /> : <Pine p={p} ice={world === 2} />}
      </G>
      <Path d="M12 1L17 -8L24 -5L23 1Z" fill={p.stone} />
      <Path d="M12 1L17 -8L18 -2Z" fill="#fff" opacity={0.62} />
    </G>
  );
}

// Trees only appear offshore. The fairway is painted last so scenery
// can never cover a rail, tee or ball.
const islands = [
  [
    [60, 101, 1.32],
    [19, 147, 0.67],
    [318, 309, 0.95],
    [281, 369, 0.65],
    [37, 37, 0.75],
  ],
  [
    [31, 58, 0.68],
    [313, 47, 0.83],
    [304, 402, 0.69],
    [28, 397, 0.8],
  ],
  [
    [25, 52, 0.76],
    [315, 47, 0.82],
    [28, 401, 0.95],
    [317, 398, 0.87],
  ],
  [
    [251, 79, 1.28],
    [313, 120, 0.9],
    [40, 361, 0.83],
    [85, 403, 0.67],
  ],
  [
    [27, 52, 0.7],
    [320, 49, 0.72],
    [23, 396, 0.7],
    [313, 401, 0.85],
  ],
  [
    [170, 249, 0.83],
    [162, 357, 0.64],
    [308, 40, 0.75],
  ],
  [
    [54, 234, 1.34],
    [93, 222, 0.65],
    [296, 229, 1.12],
    [332, 207, 0.79],
    [25, 39, 0.74],
  ],
  [
    [27, 34, 0.7],
    [310, 40, 0.74],
    [27, 406, 0.63],
    [312, 400, 0.74],
  ],
  [
    [55, 95, 1.19],
    [17, 145, 0.8],
    [293, 355, 1.25],
    [257, 394, 0.9],
  ],
  [
    [26, 49, 0.8],
    [312, 50, 0.9],
    [24, 393, 0.75],
    [313, 399, 0.88],
  ],
  [
    [34, 66, 1.05],
    [305, 62, 0.9],
    [38, 390, 1.12],
    [304, 378, 0.84],
  ],
  [
    [170, 228, 0.84],
    [169, 363, 0.87],
    [312, 38, 0.71],
  ],
] as const;

function Board({ rail, p, id }: { rail: Rail; p: Palette; id: string }) {
  const { x1, y1, x2, y2, r } = rail;
  const length = Math.hypot(x2 - x1, y2 - y1);
  const edge = { x1, y1, x2, y2, strokeLinecap: "round" as const };
  return (
    <G>
      <Line
        {...edge}
        y1={y1 + 5}
        y2={y2 + 5}
        stroke="#083d3b"
        opacity={0.32}
        strokeWidth={r * 2 + 3}
      />
      <Line {...edge} testID={id} stroke="#653829" strokeWidth={r * 2} />
      <Line {...edge} stroke={p.bank} strokeWidth={r * 2 - 2} />
      <Line
        {...edge}
        y1={y1 - 2}
        y2={y2 - 2}
        stroke={p.wood}
        strokeWidth={r * 2 - 5}
      />
      <Line
        {...edge}
        y1={y1 - 6}
        y2={y2 - 6}
        stroke="#fff3bc"
        strokeWidth={1.5}
      />
      <G
        transform={
          "translate(" +
          x1 +
          "," +
          (y1 - 2) +
          ") rotate(" +
          (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI +
          ")"
        }
      >
        {Array.from({ length: Math.floor(length / 32) }, (_, k) => (
          <Path
            key={k}
            d={
              "M" +
              (length * (k + 1)) / (Math.floor(length / 32) + 1) +
              " -5v10"
            }
            stroke={p.bank}
            strokeWidth={1.4}
            opacity={0.7}
          />
        ))}
        {[0, length].map((x) => (
          <Circle key={x} cx={x} r={2} fill={p.bank} />
        ))}
      </G>
    </G>
  );
}
function Bumper({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <G transform={"translate(" + x + "," + y + ")"}>
      <Ellipse cx={2} cy={5} rx={r + 2} ry={r} fill="#09374a" opacity={0.34} />
      <Circle r={r} fill="#782645" />
      <Circle cy={-2} r={r - 2} fill="url(#red)" />
      <Circle
        cy={-2}
        r={r - 5}
        fill="none"
        stroke="#fff4cf"
        strokeWidth={3}
        strokeDasharray={[((r - 5) * Math.PI) / 6, ((r - 5) * Math.PI) / 6]}
      />
      <Circle cy={-2} r={r - 9} fill="#b21f3d" />
      <Circle cy={-4} r={r - 9} fill="#ff6263" />
      <Ellipse cx={-3} cy={-7} rx={4} ry={2} fill="#ffe1b6" opacity={0.8} />
    </G>
  );
}

export const Landscape = memo(function Landscape({ level }: { level: number }) {
  const hole = holes[level],
    world = Math.floor(level / 6),
    p = palettes[world];
  const coast = "M" + hole.shape.map((a) => a.join(" ")).join("L") + "Z";
  const [x, y] = hole.cup;
  const [sx, sy] = hole.start;
  const decor = islands[level] ?? islands[[1, 6, 4, 2, 5, 1][level - 12]];
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox={"0 0 " + W + " " + H}
      pointerEvents="none"
    >
      <Defs>
        <LinearGradient id="sea" x1="0%" x2="100%" y1="0%" y2="100%">
          <Stop offset="0%" stopColor={p.sea} />
          <Stop offset="100%" stopColor={p.deep} />
        </LinearGradient>
        <LinearGradient id="grass" x1="0%" x2="30%" y1="0%" y2="100%">
          <Stop offset="0%" stopColor={p.light} />
          <Stop offset="100%" stopColor={p.grass} />
        </LinearGradient>
        <LinearGradient id="red" x1="0%" x2="30%" y1="0%" y2="100%">
          <Stop offset="0%" stopColor="#ff9264" />
          <Stop offset="100%" stopColor="#f02547" />
        </LinearGradient>
        <RadialGradient id="pool">
          <Stop offset="0%" stopColor={p.deep} />
          <Stop offset="90%" stopColor={p.sea} />
          <Stop offset="100%" stopColor={p.foam} />
        </RadialGradient>
        <ClipPath id="green">
          <Path d={coast} />
        </ClipPath>
      </Defs>
      <Rect width={W} height={H} fill="url(#sea)" />
      <Path
        d={coast}
        fill="none"
        stroke={p.foam}
        strokeWidth={53}
        opacity={0.17}
        strokeLinejoin="round"
      />
      <Path
        d={ripples}
        fill="none"
        stroke={p.foam}
        strokeWidth={1.6}
        opacity={0.53}
        strokeLinecap="round"
      />
      <Path
        d={coast}
        transform="translate(0,8)"
        stroke={p.foam}
        strokeWidth={23}
        strokeLinejoin="round"
        opacity={0.75}
      />
      {decor.map(([a, b, s], i) => (
        <Islet key={i} x={a} y={b} size={s} p={p} world={world} />
      ))}
      <Path
        d={coast}
        transform="translate(0,9)"
        fill={p.deep}
        stroke={p.deep}
        strokeLinejoin="round"
        strokeWidth={15}
      />
      <Path
        d={coast}
        transform="translate(0,6)"
        fill={p.bank}
        stroke={p.bank}
        strokeLinejoin="round"
        strokeWidth={13}
      />
      <Path d={coast} fill="url(#grass)" />
      <G clipPath="url(#green)">
        <Path d={checks} fill="#ecffca" opacity={0.106} />
        <Path
          d={grass}
          stroke="#175642"
          strokeWidth={1.2}
          fill="none"
          opacity={0.2}
        />
        <Path
          d={coast}
          transform="translate(3,5)"
          fill="none"
          stroke="#123d39"
          strokeWidth={16}
          strokeLinejoin="round"
          opacity={0.21}
        />
        {hole.sand.map(({ x, y, rx, ry }, i) => (
          <G key={i} transform={"translate(" + x + "," + y + ")"}>
            <Ellipse
              rx={rx}
              ry={ry}
              fill="#c08546"
              stroke="#579943"
              strokeWidth={3}
            />
            <Ellipse cy={2} rx={rx - 1} ry={ry - 2} fill="#ffe6a0" />
            <Ellipse cy={2} rx={rx - 5} ry={ry - 6} fill="#f4cf78" />
            <Path
              d="M-16 1l4 -1M9 7h2M0 -9h3M13 -5h5M-6 9h2M0 2h3"
              stroke="#c58950"
              strokeLinecap="round"
              strokeWidth={2}
            />
          </G>
        ))}
        {hole.pools.map(({ x, y, rx, ry }, i) => (
          <G key={i} transform={"translate(" + x + "," + y + ")"}>
            <Ellipse
              rx={rx}
              ry={ry}
              fill="url(#pool)"
              stroke="#23826b"
              strokeWidth={3}
            />
            <Path
              d="M-15 -6q3 2 6 0t6 0M1 5q4 2 8 0t8 0M-12 12q3 2 6 0"
              fill="none"
              stroke="#c1fffe"
              strokeWidth={1.8}
              opacity={0.75}
              strokeLinecap="round"
            />
          </G>
        ))}
      </G>
      <Path
        d={coast}
        fill="none"
        stroke="#604531"
        strokeWidth={11}
        strokeLinejoin="round"
      />
      <Path
        d={coast}
        fill="none"
        stroke={p.wood}
        strokeWidth={9}
        strokeLinejoin="round"
      />
      <Path
        d={coast}
        transform="translate(0,-3)"
        fill="none"
        stroke="#fff1c2"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      {hole.boundary.map(({ x1, y1, x2, y2 }, i) => {
        const len = Math.hypot(x2 - x1, y2 - y1);
        return (
          <G
            key={i}
            transform={
              "translate(" +
              x1 +
              "," +
              y1 +
              ") rotate(" +
              (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI +
              ")"
            }
          >
            {Array.from({ length: Math.floor(len / 38) }, (_, j) => (
              <Path
                key={j}
                d={
                  "M" + (len * (j + 1)) / (Math.floor(len / 38) + 1) + " -5v10"
                }
                stroke={p.bank}
                strokeWidth={1.4}
                opacity={0.65}
              />
            ))}
            <Circle r={2} fill={p.bank} />
          </G>
        );
      })}
      {hole.pads.map(({ x, y, angle }, i) => (
        <G
          key={i}
          transform={"translate(" + x + "," + y + ") rotate(" + angle + ")"}
        >
          <Circle r={18} fill="#138783" stroke="#d5ff91" strokeWidth={2} />
          <Path
            d="M-9 10l9 -6 9 6M-9 0l9 -6 9 6"
            fill="none"
            stroke="#f4ff6b"
            strokeWidth={5}
            strokeLinejoin="round"
          />
        </G>
      ))}
      {hole.portals?.map(([x, y], i) => (
        <G key={i} transform={"translate(" + x + "," + y + ")"}>
          <Circle r={21} fill="#e587ff" opacity={0.5} />
          <Circle r={16} fill="#432789" stroke="#a03aef" strokeWidth={5} />
          <Circle
            r={16}
            fill="none"
            stroke="#ffd7ff"
            strokeWidth={2.5}
            strokeDasharray="15 5"
          />
          <Path
            d="M11 2A11 11 0 1 1 -10 -3Q-6 -13 2 -8Q9 -4 4 2T0 -2"
            fill="none"
            stroke="#cf9aff"
            strokeWidth={2}
          />
        </G>
      ))}
      {hole.rails.map((rail, i) => (
        <Board key={i} rail={rail} p={p} id={"rail-" + i} />
      ))}
      {hole.posts.map((o, i) => (
        <Bumper key={i} {...o} />
      ))}
      <Circle cx={sx} cy={sy} r={17} fill="#104e46" opacity={0.2} />
      <Circle
        cx={sx}
        cy={sy}
        r={15}
        fill="none"
        stroke="white"
        strokeWidth={1.6}
        strokeDasharray="6 4"
        opacity={0.86}
      />
      <G transform={"translate(" + x + "," + y + ")"}>
        <Circle r={23} fill="#edff8b" opacity={0.19} />
        <Circle
          r={22}
          fill="none"
          stroke="#fff"
          strokeWidth={1.5}
          opacity={0.55}
        />
        <Path d="M0 0L25 12l18 -2 -8 -6 -10 6Z" fill="#174f46" opacity={0.36} />
        <Circle r={11} fill="#15323d" stroke="#fcffdd" strokeWidth={2} />
        <Circle cy={1} r={8} fill="#0c1928" />
        <Path
          d="M0 0V-46"
          stroke="#326270"
          strokeWidth={4}
          strokeLinecap="round"
        />
        <Path
          d="M-0.6 0V-46"
          stroke="white"
          strokeWidth={2.5}
          strokeLinecap="round"
        />
        <Path
          d="M1 -45Q9 -50 18 -44T32 -43L27 -36L32 -28Q25 -24 17 -29T1 -29Z"
          fill="url(#red)"
          stroke="#be2c43"
          strokeWidth={1}
        />
        <Path
          d="M2 -43Q9 -47 17 -42"
          fill="none"
          stroke="#ffb27c"
          strokeWidth={2}
        />
        <Circle cy={-47} r={2.4} fill="#fff5b7" />
      </G>
    </Svg>
  );
});

export function GolfBall({ x, y }: { x: number; y: number }) {
  return (
    <G transform={"translate(" + x + "," + y + ")"}>
      <Defs>
        <RadialGradient id="ball" cx="34%" cy="25%" r="75%">
          <Stop offset="0%" stopColor="#fff" />
          <Stop offset="65%" stopColor="#f7ffff" />
          <Stop offset="100%" stopColor="#aacbd6" />
        </RadialGradient>
      </Defs>
      <Ellipse
        cx={2}
        cy={4}
        rx={radius + 1}
        ry={radius - 1}
        fill="#07354b"
        opacity={0.5}
      />
      <Circle
        r={radius}
        stroke="#246866"
        strokeWidth={0.85}
        fill="url(#ball)"
      />
      <Path
        d="M-3 3h.1M0 4h.1M3 2h.1M-1 1h.1"
        stroke="#bcd6da"
        strokeWidth={1.4}
        strokeLinecap="round"
      />
    </G>
  );
}
