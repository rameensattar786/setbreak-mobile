import React, { memo } from "react";
import Svg, {
  G,
  Path,
  Rect,
  Circle,
  Ellipse,
  Defs,
  LinearGradient,
  RadialGradient,
  Stop,
} from "react-native-svg";

// The view from the gym changes light every eight plates.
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
function Rack({ right = false, p }: { right?: boolean; p: Sky }) {
  return (
    <G transform={right ? "translate(340 0) scale(-1 1)" : undefined}>
      <Path d="M0 65L39 91H57L0 30ZM0 111H44V126H0Z" fill="#191734" />
      <Path d="M0 61L44 95H51L0 54Z" fill={p.mid} />
      <Path d="M0 352L48 343L74 370L28 387H0Z" fill="#0d1128" />
      <Path d="M31 83H48V354H31Z" fill="#191b39" />
      <Path d="M48 83L54 87V352L48 354Z" fill="#49406b" />
      <Path d="M52 91V350" stroke={p.cloud} strokeWidth={2} opacity={0.65} />
      {Array.from({ length: 20 }, (_, i) => (
        <Circle key={i} cx={39} cy={108 + i * 12} r={2.5} fill={p.mid} />
      ))}
      <Path d="M25 336L65 372V382H50L12 344V336Z" fill="#222041" />
      <Path d="M12 336H26L65 372H50Z" fill="#665477" />
      <Path d="M42 105L76 72H85L49 116H42Z" fill="#2a2549" />
      <Path d="M42 105L76 72H81L47 105Z" fill="#49416d" />
      <G transform="translate(0 220)">
        <Path d="M36 16H64V9H57V-4H36Z" fill="#15162c" />
        <Path d="M-4 0H78" stroke="#211e40" strokeWidth={9} />
        <Path d="M-4 -2H78" stroke="#aea6c4" strokeWidth={3} />
        {[0, 1, 2].map((i) => (
          <G key={i} transform={"translate(" + (4 + i * 11) + " 0)"}>
            <Rect
              x={-5}
              y={-26 - i * 5}
              width={11}
              height={52 + i * 10}
              rx={4}
              fill="#14162e"
            />
            <Rect
              x={-2}
              y={-25 - i * 5}
              width={5}
              height={47 + i * 10}
              rx={2.5}
              fill={p.near}
            />
            <Path
              d={"M-2 " + (-22 - i * 5) + "v9"}
              stroke={p.cloud}
              strokeWidth={2.5}
              opacity={0.75}
            />
          </G>
        ))}
      </G>
    </G>
  );
}
function Gym({ p, index, height }: { p: Sky; index: number; height: number }) {
  const ratio = 500 / height;
  return (
    <G testID="stack-gym">
      <Path
        d="M0 0H340V91H0ZM0 90H10V355H0ZM330 90H340V355H330ZM0 339H340V500H0Z"
        fill="#151632"
      />
      <Path d="M0 0H340V25L286 75H54L0 25Z" fill="#252449" />
      <Path
        d="M-10 20L51 69H289L350 20M110 -4L130 69M230 -4L210 69"
        stroke="#10132d"
        strokeWidth={6}
        fill="none"
      />
      <Path d="M58 0L98 67M282 0L242 67" stroke="#483863" strokeWidth={3} />
      <Path
        d="M70 15L93 52M270 15L247 52"
        stroke={p.upper}
        strokeWidth={11}
        strokeLinecap="round"
        opacity={0.4}
      />
      <Path
        d="M70 15L93 52M270 15L247 52"
        stroke={p.cloud}
        strokeWidth={4.5}
        strokeLinecap="round"
      />
      <Path
        d="M70 15L93 52M270 15L247 52"
        stroke="#fff"
        strokeWidth={2.2}
        strokeLinecap="round"
      />
      <Path d="M0 79H340M0 346H340" stroke={p.mid} strokeWidth={3} />
      <Path
        d="M109 90V339M231 90V339M0 262H340"
        stroke="#201d40"
        strokeWidth={5}
        opacity={0.7}
      />
      <Path
        d="M113 91V339M235 91V339M0 265H340"
        stroke={p.sun}
        opacity={0.5}
        strokeWidth={1.5}
      />
      <Path
        d="M181 91H215L93 338H59ZM224 91H231L109 338H102Z"
        fill="#fff"
        opacity={0.08}
      />
      <Rect
        y={349}
        width={340}
        height={151}
        fill={"url(#gymFloor" + index + ")"}
      />
      <Path
        d="M0 371H340M0 405H340M0 458H340M68 349L-80 500M133 349L74 500M207 349L266 500M272 349L420 500"
        stroke="#12142d"
        strokeWidth={2}
        fill="none"
      />
      <Path
        d="M86 349L-42 500M254 349L382 500"
        stroke={p.haze}
        opacity={0.5}
        strokeWidth={3}
      />
      <Rack p={p} />
      <Rack right p={p} />
      <Path d="M76 220H264" stroke="#292343" strokeWidth={6} />
      <Path d="M76 218.5H264" stroke="#a39ab8" strokeWidth={2} />
      <Path
        d="M93 220H131M209 220H247"
        stroke="#554c70"
        strokeWidth={5}
        strokeDasharray="2 1"
      />
      <Path d="M40 91H300" stroke="#0f1328" strokeWidth={8} />
      <Path d="M41 89H299" stroke="#6b688f" strokeWidth={1.8} />
      {[68, 94].map((x, i) => (
        <G key={x} x={x}>
          <Path d="M0 89V143" stroke="#1b1834" strokeWidth={5} />
          <Path d="M0 92V103M0 129V138" stroke="#db8f45" strokeWidth={5} />
          <G transform={"translate(0 149) scale(1 " + ratio + ")"}>
            <Circle r={9} stroke="#301e38" strokeWidth={6.5} fill="none" />
            <Circle
              r={9}
              stroke={i ? "#f9bc6a" : "#ffca7d"}
              strokeWidth={3.7}
              fill="none"
            />
            <Path
              d="M-8 -3Q-6 -9 0 -9"
              stroke="#fff4ba"
              strokeWidth={1.5}
              fill="none"
            />
          </G>
        </G>
      ))}
      <Ellipse
        cx={170}
        cy={411}
        rx={123}
        ry={38}
        fill="#0d1027"
        opacity={0.65}
      />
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
          id={"gymFloor" + index}
          x1="0%"
          x2="0%"
          y1="0%"
          y2="100%"
        >
          <Stop offset="0%" stopColor={p.near} />
          <Stop offset="100%" stopColor="#14142f" />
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
      <Gym p={p} index={index} height={height} />
    </Svg>
  );
});

function Bell({
  x,
  y,
  size,
  color,
}: {
  x: number;
  y: number;
  size: number;
  color: string;
}) {
  return (
    <G transform={"translate(" + x + " " + y + ") scale(" + size + ")"}>
      <Ellipse cy={4} rx={25} ry={6} fill="#0b0c22" opacity={0.62} />
      <Path
        d="M-10 -26C-30 -55 30 -55 10 -26"
        fill="none"
        stroke="#0d1024"
        strokeWidth={8}
      />
      <Path
        d="M-14 -32C-22 -49 19 -54 15 -34"
        fill="none"
        stroke="#8076a0"
        strokeWidth={2.5}
      />
      <Path
        d="M-11 -29C-24 -24 -22 -5 -12 2H12C23 -5 23 -24 11 -29Z"
        fill="#101329"
        stroke="#0a1025"
        strokeWidth={1.5}
      />
      <Path d="M-14 -7Q-24 -28 0 -29Q-16 -24 -14 -7Z" fill="#605783" />
      <Path d="M11 -27Q24 -18 13 -5Q17 -18 11 -27Z" fill="#39355d" />
      <Path d="M-14 -31L-11 -26M14 -31L11 -26" stroke={color} strokeWidth={6} />
      <Circle cy={-13} r={9} fill="#2e2d51" />
      <Path d="M0 -20L-5 -12H-1L-3 -6L5 -15H1L4 -20Z" fill={color} />
    </G>
  );
}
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
          id={"gymShade" + index}
          x1="0%"
          x2="0%"
          y1="0%"
          y2="100%"
        >
          <Stop offset="0%" stopColor="#11132b" stopOpacity={0} />
          <Stop offset="100%" stopColor="#11132b" stopOpacity={0.89} />
        </LinearGradient>
      </Defs>
      <Rect
        y={379}
        width={340}
        height={121}
        fill={"url(#gymShade" + index + ")"}
      />
      <Bell x={23} y={435} size={1.32} color={p.cloud} />
      <Bell x={55} y={447} size={0.93} color="#ffbe53" />
      <G transform="translate(303 418) rotate(-13)">
        <Ellipse cx={0} cy={27} rx={49} ry={8} fill="#0c0f22" opacity={0.7} />
        <Rect x={-41} y={-4} width={82} height={9} fill="#8b8cab" />
        <Path d="M-41 -2H41" stroke={p.cloud} strokeWidth={2} />
        {[-1, 1].map((i) => (
          <G key={i} transform={"scale(" + i + " 1)"}>
            <Rect x={16} y={-23} width={20} height={48} rx={6} fill="#101228" />
            <Rect x={17} y={-23} width={17} height={40} rx={5} fill="#343259" />
            <Rect x={18} y={-22} width={15} height={10} rx={4} fill="#67628a" />
            <Rect x={23} y={-4} width={6} height={9} rx={2} fill={p.haze} />
          </G>
        ))}
      </G>
    </Svg>
  );
});
