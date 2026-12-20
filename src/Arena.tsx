import React, { memo } from "react";
import Svg, {
  Path,
  Circle,
  Ellipse,
  G,
  Rect,
  Defs,
  Stop,
  LinearGradient,
  RadialGradient,
  Pattern,
} from "react-native-svg";
import {
  hoopY,
  pixels,
  rim,
  project,
  inFlight,
  type Court,
  type Point,
} from "./arcade";

const rng = (i: number) => {
  const n = Math.sin(i * 91.47) * 43758.55;
  return n - Math.floor(n);
};
const blue = "#63dfff";
const seats = [
  "#4c7cc1",
  "#c2dffa",
  "#6694ce",
  "#387ec1",
  "#e38c71",
  "#829dcd",
];
// Small crowd silhouettes are batched by colour, not one component per seat.
const crowd = seats.map((_, k) => {
  let d = "";
  for (let r = 0; r < 10; r++)
    for (let c = 0; c < 58; c++) {
      const i = r * 58 + c;
      if (Math.floor(rng(i) * seats.length) !== k) continue;
      const x = Math.round(c * 6 + rng(i + 3) * 3),
        y = Math.round(
          172 + r * 8 + rng(i + 13) * 3 - ((x - 170) / 170) ** 2 * 34,
        );
      d += "M" + x + " " + y + "h2v3h-2zm-1 3h4l1 4h-6z";
    }
  return d;
});

const Stands = memo(function Stands() {
  return (
    <G>
      <Path d="M0 78Q170 166 340 78V282H0Z" fill="#112952" />
      {Array.from({ length: 9 }, (_, i) => (
        <Path
          key={i}
          d={"M0 " + (86 + i * 6) + "q170 80 340 0"}
          stroke="#1d4277"
          strokeWidth={2}
          fill="none"
        />
      ))}
      <Path d="M0 124Q170 200 340 124V265H0Z" fill="#0b2041" />
      {crowd.map((d, i) => (
        <Path key={i} d={d} fill={seats[i]} opacity={i === 1 ? 0.56 : 0.41} />
      ))}
      <Path d="M0 120Q170 199 340 120L340 138Q170 214 0 138Z" fill="#061533" />
      <Path
        d="M0 125Q170 203 340 125"
        stroke="#2861b3"
        strokeWidth={6}
        fill="none"
      />
      <Path
        d="M0 124Q170 202 340 124"
        stroke={blue}
        strokeWidth={2}
        fill="none"
      />
      <Path
        d="M0 130Q170 209 340 130"
        stroke="#a8e8ff"
        strokeWidth={1.3}
        strokeDasharray="15 4"
        fill="none"
      />
      <Path
        d="M0 148L70 180L36 267H0Z M340 148L270 180L304 267H340Z"
        fill="#000a2a"
        opacity={0.3}
      />
      <Path d="M0 218Q170 275 340 218V294H0Z" fill="#091a39" />
      <Path
        d="M0 222Q170 277 340 222"
        fill="none"
        stroke={blue}
        strokeOpacity={0.4}
        strokeWidth={2}
      />
      {[0, 1].map((i) => (
        <G key={i} transform={i ? "translate(340 0) scale(-1 1)" : undefined}>
          <Path
            d="M0 88L157 39M0 57L120 14M70 0L144 100M116 0L156 71M12 37L107 129"
            stroke="#285089"
            strokeWidth={3}
            fill="none"
            opacity={0.45}
          />
          <Path
            d="M0 68L167 9M0 66L167 7"
            stroke="#64bcfa"
            strokeWidth={1.4}
            opacity={0.4}
          />
          <Path
            d="M0 88L86 58L241 300L96 248Z"
            fill="url(#lightShaft)"
            opacity={0.32}
          />
          <G transform="translate(3 79) rotate(-18)">
            <Rect x={-4} y={-4} width={87} height={17} fill="#234a84" rx={2} />
            <Ellipse cx={38} cy={4} rx={110} ry={50} fill="url(#lampGlow)" />
            {Array.from({ length: 10 }, (_, n) => (
              <G key={n} x={n * 8}>
                <Rect width={5.8} height={4.2} fill="#fff" rx={1} />
                <Rect y={5.5} width={5.8} height={4.2} fill="#caf5ff" rx={1} />
              </G>
            ))}
          </G>
          <Path d="M0 250H85L112 278H0Z" fill="#0d387c" />
          <Path d="M0 251H84L107 276H0Z" fill="url(#sideLed)" />
          <Path
            d="M6 257L16 264L6 271M18 257L28 264L18 271 M30 257L40 264L30 271"
            stroke="#b8f5ff"
            strokeWidth={3}
            fill="none"
          />
          <Path d="M0 277H130" stroke="#78dafc" strokeWidth={2} />
        </G>
      ))}
      <Rect y={280} width={340} height={8} fill="#060f27" />
    </G>
  );
});

const hardwood = Array.from({ length: 29 }, (_, i) => {
  const x = i * 14 - 33;
  const m = (x - 170) * 1.25;
  return (
    <G key={i}>
      <Path
        d={"M" + x + " 286h14L" + (x + m + 31.5) + " 500H" + (x + m) + "Z"}
        fill={i % 3 ? "#fff3bc" : "#9c4627"}
        fillOpacity={0.04 + 0.16 * rng(i)}
        stroke="#81432e"
        strokeOpacity={0.2}
        strokeWidth={0.65}
      />
      {[rng(i) * 0.25, 0.27 + rng(i + 9) * 0.42, 0.75 + rng(i * 73) * 0.4].map(
        (a, j) => (
          <Path
            key={j}
            d={
              "M" + (x + m * a) + " " + (286 + a * 214) + "h" + (14 + 17.5 * a)
            }
            stroke="#7c4233"
            strokeWidth={0.7}
            opacity={0.32}
          />
        ),
      )}
    </G>
  );
});
const Floor = memo(function Floor() {
  return (
    <G>
      <Rect y={286} width={340} height={214} fill="url(#maple)" />
      {hardwood}
      <Path d="M0 286H340V307H0Z" fill="#132d61" />
      <Path
        d="M101 306L239 306L296 398H44Z"
        fill="url(#paint)"
        stroke="#fbf5db"
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      <Ellipse
        cx={170}
        cy={398}
        rx={126}
        ry={42}
        fill="#255ca9"
        fillOpacity={0.89}
      />
      <Path
        d="M44 398A126 42 0 0 0 296 398M0 306H340M44 398H296"
        stroke="#fffae9"
        strokeWidth={2.4}
        fill="none"
      />
      <Path
        d="M44 398A126 42 0 0 1 296 398"
        fill="none"
        stroke="#dfebff"
        strokeWidth={1.65}
        strokeDasharray="14 10"
      />
      <Path
        d="M112 319A58 17 0 0 0 228 319 M0 448Q170 505 340 448"
        stroke="#fffae7"
        strokeWidth={2.5}
        fill="none"
      />
      <Path
        d="M90 322H81M79 341H68M62 368H49M250 322H259M261 341H272M278 368H291"
        stroke="#fff4d1"
        strokeWidth={2.6}
      />
      <Path
        d="M74 287H108L36 500H0V439ZM245 287H263L340 465V500H317Z"
        fill="url(#shine)"
      />
      <Path d="M147 291H192L219 500H118Z" fill="#fff" opacity={0.09} />
      <Path d="M0 287H340" stroke="#a9ebff" strokeWidth={2.1} />
      <Rect y={286} width={340} height={214} fill="url(#floorShade)" />
      <Ellipse cx={170} cy={295} rx={63} ry={7} fill="#130e2c" opacity={0.48} />
    </G>
  );
});

export const Arena = memo(function Arena({ height }: { height: number }) {
  const y = hoopY(height),
    top = Math.max(47, y - 101),
    w = 200;
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox={"0 0 340 " + height}
      pointerEvents="none"
    >
      <Defs>
        <LinearGradient id="scoreShade" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0" stopColor="#060d21" stopOpacity=".88" />
          <Stop offset=".57" stopColor="#060d21" stopOpacity=".6" />
          <Stop offset="1" stopColor="#060d21" stopOpacity="0" />
        </LinearGradient>
        <LinearGradient id="roof" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0" stopColor="#050c20" />
          <Stop offset=".54" stopColor="#183667" />
          <Stop offset="1" stopColor="#437dc5" />
        </LinearGradient>
        <LinearGradient id="lightShaft" x1="0%" y1="0%" x2="30%" y2="100%">
          <Stop offset="0" stopColor="#a1eaff" />
          <Stop offset="1" stopColor="#69baff" stopOpacity={0} />
        </LinearGradient>
        <RadialGradient id="lampGlow">
          <Stop offset="0" stopColor="#fcfeff" stopOpacity={0.98} />
          <Stop offset=".4" stopColor="#6fdcff" stopOpacity={0.68} />
          <Stop offset="1" stopColor="#4899eb" stopOpacity={0} />
        </RadialGradient>
        <LinearGradient id="sideLed" x1="0%" y1="0%" x2="100%" y2="0%">
          <Stop offset="0" stopColor="#0b326e" />
          <Stop offset="1" stopColor="#207dde" />
        </LinearGradient>
        <LinearGradient id="maple" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0" stopColor="#cd7543" />
          <Stop offset=".48" stopColor="#f9be7b" />
          <Stop offset="1" stopColor="#ca7645" />
        </LinearGradient>
        <LinearGradient id="paint" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0" stopColor="#12345f" />
          <Stop offset="1" stopColor="#3681d0" />
        </LinearGradient>
        <LinearGradient id="shine" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0" stopColor="#fff" stopOpacity={0.07} />
          <Stop offset=".32" stopColor="#fff8d3" stopOpacity={0.39} />
          <Stop offset="1" stopColor="#fff" stopOpacity={0} />
        </LinearGradient>
        <LinearGradient id="floorShade" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0" stopColor="#051735" stopOpacity={0.18} />
          <Stop offset=".47" stopColor="#04142c" stopOpacity={0} />
          <Stop offset="1" stopColor="#391426" stopOpacity={0.49} />
        </LinearGradient>
        <LinearGradient id="glassBoard" x1="0%" y1="0%" x2="70%" y2="100%">
          <Stop offset="0" stopColor="#a9dcff" stopOpacity={0.8} />
          <Stop offset=".52" stopColor="#487fb9" stopOpacity={0.67} />
          <Stop offset="1" stopColor="#193969" stopOpacity={0.9} />
        </LinearGradient>
      </Defs>
      <Rect width={340} height={height} fill="url(#roof)" />
      <G transform={"scale(1 " + height / 500 + ")"}>
        <Stands />
        <Floor />
      </G>
      <Rect
        width={340}
        height={height < 400 ? 55 : 65}
        fill="url(#scoreShade)"
      />
      <G>
        <Path
          d={"M160 " + y + "h20l7 " + (0.59 * height - y) + "h-34Z"}
          fill="#081736"
        />
        <Rect
          x={151}
          y={height * 0.448}
          width={38}
          height={height * 0.144}
          fill="#0c1c3c"
          rx={4}
        />
        <Rect
          x={154}
          y={height * 0.452}
          width={32}
          height={height * 0.134}
          fill="#224e94"
          rx={3}
        />
        <Rect
          x={158}
          y={height * 0.452}
          width={24}
          height={height * 0.134}
          fill="#16376b"
        />
        <Path
          d={"M162 " + height * 0.532 + "l8 -6 8 6m-16 7l8 -6 8 6"}
          stroke="#72bcf4"
          strokeWidth={2.5}
          fill="none"
        />
        <Rect
          x={67}
          y={top - 3}
          width={206}
          height={y - top + 12}
          rx={6}
          fill="#0d2043"
          fillOpacity={0.46}
          stroke="#12203b"
          strokeWidth={4}
        />
        <Rect
          x={70}
          y={top}
          width={w}
          height={y - top + 6}
          rx={3}
          stroke="#93caff"
          strokeWidth={3}
          fill="url(#glassBoard)"
        />
        <Path
          d={
            "M74 " +
            (top + 2) +
            "h61l-51 " +
            (y - top) +
            "H74Z M163 " +
            (top + 2) +
            "h19l-60 " +
            (y - top) +
            "h-19Z"
          }
          fill="white"
          opacity={0.12}
        />
        <Rect
          x={77}
          y={top + 7}
          width={186}
          height={y - top - 9}
          stroke="#f7fcff"
          strokeWidth={3}
          fill="none"
        />
        <Rect
          x={133}
          y={y - 53}
          width={74}
          height={48}
          stroke="#fff"
          strokeWidth={4}
          fill="#142a59"
          fillOpacity={0.26}
        />
        {[84, 256].map((x) => (
          <G key={x}>
            <Circle cx={x} cy={top + 14} r={2.1} fill="#abccef" />
            <Circle cx={x} cy={y - 10} r={2.1} fill="#abccef" />
          </G>
        ))}
        <Rect x={68} y={y + 2} width={204} height={9} rx={2} fill="#0d2052" />
        <Rect x={68} y={y + 2} width={204} height={5} rx={2} fill="#2363b9" />
        <Path
          d={"M68 " + (y + 2) + "H272"}
          stroke="#6ebcff"
          strokeWidth={1.4}
        />
        <Rect x={155} y={y - 12} width={30} height={16} rx={2} fill="#8d2920" />
        <Rect x={158} y={y - 10} width={24} height={10} rx={1} fill="#fc6322" />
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
const Leather = memo(function Leather() {
  return (
    <Defs>
      <RadialGradient id="leather" cx="34%" cy="26%" r="76%">
        <Stop offset="0" stopColor="#ffbc60" />
        <Stop offset=".32" stopColor="#ff8b2d" />
        <Stop offset=".65" stopColor="#ed5212" />
        <Stop offset=".87" stopColor="#a82e12" />
        <Stop offset="1" stopColor="#5d1a13" />
      </RadialGradient>
      <RadialGradient id="shadow">
        <Stop offset="0" stopColor="#120815" stopOpacity={0.85} />
        <Stop offset="1" stopColor="#120815" stopOpacity={0} />
      </RadialGradient>
      <Pattern
        id="grip"
        x={0}
        y={0}
        width={4.6}
        height={4}
        patternUnits="userSpaceOnUse"
      >
        <Circle cx={1.2} cy={1} r={0.85} fill="#610f09" />
        <Circle cx={3.5} cy={3} r={0.85} fill="#610f09" />
      </Pattern>
    </Defs>
  );
});
const Basketball = memo(function Basketball({ angle }: { angle: number }) {
  const lines = seams(angle + 0.27);
  return (
    <G rotation={-23}>
      <Circle r={50} fill="url(#leather)" stroke="#602019" strokeWidth={1.25} />
      <Circle r={49} fill="url(#grip)" opacity={0.25} />
      <Path
        d={lines}
        stroke="#ffb647"
        opacity={0.57}
        y={1}
        strokeWidth={4.1}
        fill="none"
      />
      <Path
        d={lines}
        stroke="#301815"
        strokeWidth={3.4}
        fill="none"
        strokeLinecap="round"
      />
      <Path d={lines} stroke="#130f14" strokeWidth={1.4} fill="none" />
      <Path
        d="M-46 -17A49 49 0 0 1 43 -24"
        fill="none"
        stroke="#fff3c6"
        strokeWidth={1.8}
        opacity={0.8}
      />
      <Path
        d="M-42 25A49 49 0 0 0 45 19"
        fill="none"
        stroke="#ff7927"
        strokeWidth={1.8}
        opacity={0.55}
      />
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
  const width = 16 + pull * 4;
  const length = 41 + pull * 13;
  let mesh = "";
  for (let j = 0; j <= 10; j++) {
    const x = rimSize * Math.cos((Math.PI * j) / 10),
      y = side * 7 * Math.sin((Math.PI * j) / 10);
    for (const dir of [-1, 1]) {
      const k = ((j + dir * 3) * Math.PI) / 10;
      const dx = width * Math.cos(k);
      mesh +=
        "M" +
        x +
        " " +
        y +
        "Q" +
        (0.28 * x + 0.65 * dx) +
        " " +
        length * 0.53 +
        " " +
        dx +
        " " +
        (length + side * 3 * Math.sin(k));
    }
  }
  const arc =
    "M" +
    -rimSize +
    " 0C" +
    -rimSize +
    " " +
    side * 9.5 +
    " " +
    rimSize +
    " " +
    side * 9.5 +
    " " +
    rimSize +
    " 0";
  return (
    <G>
      <Path
        d={mesh}
        stroke={front ? "#fff" : "#aacbe6"}
        opacity={front ? 0.96 : 0.69}
        strokeWidth={front ? 1.25 : 1}
        fill="none"
      />
      <Path d={arc} stroke="#671d1b" strokeWidth={6.6} fill="none" />
      <Path d={arc} stroke="#ff4c0d" strokeWidth={4.9} fill="none" />
      <Path d={arc} stroke="#ffb24b" strokeWidth={1.55} y={-1.35} fill="none" />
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
      <Leather />
      <Ellipse
        cx={p.x}
        cy={height - 36 - Math.min(1, b.z / rim.z) * (height * 0.36 - 36)}
        rx={1.6 * p.r}
        ry={0.37 * p.r}
        fill="url(#shadow)"
        opacity={active ? 0.46 : 1}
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
              r={a.r * 0.66}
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
                stroke="#102854"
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
