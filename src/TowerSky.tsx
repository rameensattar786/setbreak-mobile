import React, { memo } from "react";
import Svg, {
  G,
  Path,
  Rect,
  Circle,
  Defs,
  LinearGradient,
  RadialGradient,
  Stop,
} from "react-native-svg";

// Each eight-floor climb moves the same mountain range into a different light.
export const skies = [
  {
    name: "Sunset",
    zenith: "#302773",
    upper: "#8863cd",
    haze: "#fb9ab4",
    horizon: "#ffd394",
    sun: "#fff9cc",
    far: "#d783a8",
    mid: "#985893",
    near: "#503671",
    cloud: "#ffc1ca",
    shade: "#de8bbc",
    mist: "#b998df",
  },
  {
    name: "Midnight",
    zenith: "#101344",
    upper: "#3d4299",
    haze: "#5288dd",
    horizon: "#69eedc",
    sun: "#d5faff",
    far: "#5191cf",
    mid: "#3157a0",
    near: "#192657",
    cloud: "#91c4fb",
    shade: "#607dd0",
    mist: "#6c99d9",
  },
  {
    name: "Daybreak",
    zenith: "#215d9a",
    upper: "#4db7d7",
    haze: "#ffb4a3",
    horizon: "#ffe2a7",
    sun: "#fffbd0",
    far: "#ea9f94",
    mid: "#ba7799",
    near: "#584780",
    cloud: "#ffddbc",
    shade: "#ffab98",
    mist: "#dfaacf",
  },
] as const;
type Sky = (typeof skies)[number];
export const skyIndex = (level: number) => Math.floor(level / 8) % skies.length;

const stars = Array.from({ length: 72 }, (_, i) => {
  const x = (i * 149 + 29) % 340,
    y = (i * i * 19 + 17 * i + 5) % 201;
  const r = i % 9 === 0 ? 2 : 0.8;
  return (
    "M" +
    x +
    " " +
    y +
    "l" +
    r * 0.32 +
    " " +
    r +
    " " +
    r +
    " " +
    r * 0.32 +
    " " +
    -r +
    " " +
    r * 0.32 +
    " " +
    -r * 0.32 +
    " " +
    r +
    " " +
    -r * 0.32 +
    " " +
    -r +
    " " +
    -r +
    " " +
    -r * 0.32 +
    " " +
    r +
    " " +
    -r * 0.32 +
    "Z"
  );
}).join("");

function Wisp({
  x,
  y,
  size,
  p,
}: {
  x: number;
  y: number;
  size: number;
  p: Sky;
}) {
  return (
    <G transform={"translate(" + x + " " + y + ") scale(" + size + ")"}>
      <Path
        fill={p.cloud}
        d="M-66 0L-51 -6L-32 -7L-17 -16L1 -18L16 -14L23 -9L40 -8L47 -3L75 0L38 4L-32 5Z"
      />
      <Path
        fill={p.shade}
        d="M-65 0L-33 -7L-16 -16L-3 -12L-10 -8L12 -8L24 -3L39 -3L49 1L14 4L-32 5Z"
      />
      <Path
        fill={p.sun}
        opacity={0.8}
        d="M-15 -16L2 -19L15 -15L24 -9L41 -8L46 -4L38 -6L22 -7L10 -14Z"
      />
      <Path fill={p.cloud} d="M-34 9L7 7L25 8L-2 11Z" />
    </G>
  );
}
function Balloon({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <G transform={"translate(" + x + " " + y + ") scale(" + size + ")"}>
      <Path
        d="M-5 13L-3 22H3L5 13"
        stroke="#603854"
        strokeWidth={1}
        fill="none"
      />
      <Path d="M-4 21H4L3 26H-3Z" fill="#512e52" />
      <Path d="M-4 21H4V23H-4Z" fill="#ffb96b" />
      <Path
        d="M-5 16C-9 9 -17 6 -17 -6A17 17 0 0 1 17 -6C17 4 9 9 5 16Z"
        fill="#d84365"
      />
      <Path d="M-5 16Q-26 -15 -3 -23Q-11 -14 -2 16Z" fill="#ffb975" />
      <Path d="M-1 -23Q19 -20 4 15H-1Q-9 -15 -1 -23Z" fill="#ff685c" />
      <Path d="M0 -23Q19 -17 4 15H1Q8 -13 0 -23Z" fill="#fff2ad" />
      <Path
        d="M-16 -11Q-7 -26 6 -21Q15 -18 16 -9Q7 -17 -5 -15Z"
        fill="#fffbd9"
        opacity={0.33}
      />
      <Path d="M-16 0Q-8 11 11 7L5 16H-5Z" fill="#97325b" opacity={0.46} />
      <Path d="M-5 15H5V17H-5Z" fill="#60234e" />
    </G>
  );
}

export const TowerSky = memo(function TowerSky({
  index,
  height,
}: {
  index: number;
  height: number;
}) {
  const p = skies[index],
    night = index === 1;
  // Keep round objects circular even when the scenery fills a short screen.
  const horizon =
    "translate(0 184) scale(1 " + 500 / height + ") translate(0 -184)";
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 340 500"
      preserveAspectRatio="none"
      pointerEvents="none"
    >
      <Defs>
        <LinearGradient
          id={"summitSky" + index}
          x1="0%"
          y1="0%"
          x2="15%"
          y2="100%"
        >
          <Stop offset="0%" stopColor={p.zenith} />
          <Stop offset="29%" stopColor={p.upper} />
          <Stop offset="49%" stopColor={p.haze} />
          <Stop offset="61%" stopColor={p.horizon} />
          <Stop offset="100%" stopColor={p.near} />
        </LinearGradient>
        <RadialGradient id={"summitGlow" + index}>
          <Stop offset="0%" stopColor={p.sun} stopOpacity={0.98} />
          <Stop offset="32%" stopColor={p.horizon} stopOpacity={0.64} />
          <Stop offset="100%" stopColor={p.haze} stopOpacity={0} />
        </RadialGradient>
        <LinearGradient
          id={"summitHills" + index}
          x1="0%"
          x2="0%"
          y1="0%"
          y2="100%"
        >
          <Stop offset="5%" stopColor={p.mid} />
          <Stop offset="100%" stopColor={p.mist} />
        </LinearGradient>
        <LinearGradient
          id={"summitMist" + index}
          x1="0%"
          x2="0%"
          y1="0%"
          y2="100%"
        >
          <Stop offset="0%" stopColor={p.mist} stopOpacity={0} />
          <Stop offset="100%" stopColor={p.mist} />
        </LinearGradient>
      </Defs>
      <Rect width={340} height={500} fill={"url(#summitSky" + index + ")"} />
      <Path d={stars} fill="#fff" opacity={night ? 0.95 : 0.7} />
      <Path
        d="M41 106l43 -23 -40 23zM253 118l47 -28 -43 28z"
        fill="#ffe4ff"
        opacity={0.55}
      />
      <Circle cx={43} cy={106} r={1.6} fill="white" />
      <Circle cx={255} cy={118} r={1.1} fill="white" />
      <G transform={horizon}>
        <Circle
          cx={269}
          cy={184}
          r={126}
          fill={"url(#summitGlow" + index + ")"}
        />
        <Circle
          cx={269}
          cy={184}
          r={46}
          fill="none"
          stroke={p.sun}
          strokeOpacity={0.26}
        />
        {night ? (
          <Path
            d="M270 151 A33 33 0 1 0 301 192 A27 27 0 0 1 270 151Z"
            fill={p.sun}
          />
        ) : (
          <Circle cx={269} cy={184} r={33} fill={p.sun} />
        )}
      </G>
      <G opacity={0.62}>
        <Wisp x={327} y={200} size={1.08} p={p} />
        <Wisp x={20} y={143} size={0.57} p={p} />
        <Wisp x={94} y={238} size={0.6} p={p} />
        <Path
          d="M170 195l69 -2 24 1 -59 2Z M224 209l105 -3 -53 4Z M0 226l69 -2 57 2 -93 1Z"
          fill={p.sun}
        />
      </G>
      <G
        stroke={p.near}
        opacity={0.84}
        fill="none"
        strokeWidth={1.35}
        strokeLinecap="round"
      >
        <Path d="M100 162q5 0 7 4q1 -4 7 -5 M114 151q3 -1 5 2q1 -3 5 -3 M87 166q3 0 4 2q1 -3 5 -3" />
      </G>
      <G transform={horizon}>
        <Balloon x={46} y={186} size={0.86} />
        <Balloon x={76} y={213} size={0.37} />
      </G>
      <Path
        d="M0 287L57 231L73 244L90 236L148 282L202 240L222 251L266 224L279 238L340 205V500H0Z"
        fill={p.far}
      />
      <Path
        d="M0 258L29 218L47 240L55 244L73 266L81 263L155 314L229 268L245 282L305 231L340 273V500H0Z"
        fill={"url(#summitHills" + index + ")"}
      />
      <Path
        d="M0 258L29 218L18 250L38 274L44 298L57 304L62 348L0 330Z M219 310L305 231L285 266L294 260L259 301L244 309L237 322Z"
        fill={p.near}
        opacity={0.49}
      />
      <Path
        d="M7 248L29 218L47 240L54 244L65 260L36 238L40 248L26 231L21 239L22 233Z M272 258L305 231L329 260L310 247L311 254L298 244L284 257L288 250Z"
        fill={p.cloud}
      />
      <G opacity={0.8}>
        <Wisp x={292} y={301} size={0.87} p={p} />
        <Wisp x={19} y={289} size={1.1} p={p} />
      </G>
      <Path
        d="M0 303L29 312L44 333L60 337L78 359L120 369L225 360L260 336L283 330L324 273L340 268V500H0Z"
        fill={p.near}
      />
      <Path
        d="M0 303L29 312L44 333L60 337L78 359L19 334L30 331Z M324 273L309 316L318 310L300 334L275 348L284 330Z"
        fill={p.mid}
      />
      <Rect
        y={270}
        width={340}
        height={230}
        fill={"url(#summitMist" + index + ")"}
      />
      <Wisp x={33} y={390} size={1.6} p={p} />
      <Wisp x={345} y={359} size={1.46} p={p} />
      <Path
        d="M0 381L57 397L92 394L211 396L300 361L340 363V500H0Z"
        fill={p.shade}
      />
      <Rect
        y={372}
        width={340}
        height={128}
        fill={"url(#summitMist" + index + ")"}
      />
    </Svg>
  );
});

export const Foreground = memo(function Foreground({
  index,
}: {
  index: number;
}) {
  const p = skies[index];
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 340 500"
      preserveAspectRatio="none"
      pointerEvents="none"
    >
      <Defs>
        <LinearGradient
          id={"cloudFade" + index}
          x1="0%"
          x2="0%"
          y1="0%"
          y2="100%"
        >
          <Stop offset="0%" stopColor={p.mist} stopOpacity={0} />
          <Stop offset="75%" stopColor={p.mist} stopOpacity={0.72} />
          <Stop offset="100%" stopColor={p.mist} />
        </LinearGradient>
      </Defs>
      <Rect
        y={359}
        width={340}
        height={141}
        fill={"url(#cloudFade" + index + ")"}
      />
      <Wisp x={12} y={441} size={1.55} p={p} />
      <Wisp x={293} y={427} size={1.7} p={p} />
      <Path
        d="M0 430Q32 411 73 446L97 446L129 473L183 469L202 453L224 455Q256 405 287 419L340 399V500H0Z"
        fill={p.cloud}
      />
      <Path
        d="M0 440L18 422L59 440L31 438L72 462L108 457L138 469L165 472L203 451L224 462L258 429L290 417L272 440L340 419V500H0Z"
        fill={p.shade}
      />
      <Path
        d="M0 453L35 457L89 482L144 476L212 483L271 458L293 460L340 437V500H0Z"
        fill={p.mist}
      />
    </Svg>
  );
});
