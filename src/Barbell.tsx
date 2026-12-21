import React, { memo } from "react";
import Svg, {
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  Rect,
  Stop,
  Text as Label,
} from "react-native-svg";
import type { Plate } from "./plates";

const ink = "#0c1c28";
const rubber = {
  45: ["#FF6559", "#CF3543", "#8C203B", 92],
  35: ["#FFBD50", "#ED8126", "#A13C22", 83],
  25: ["#5CA8FF", "#3067DA", "#213889", 75],
  10: ["#57E7BA", "#19A98B", "#0F5D56", 62],
  5: ["#CC9AFE", "#8D61D4", "#543581", 54],
  2.5: ["#FFF2CC", "#D0BF93", "#927B62", 46],
} as const;

function Disc({ value, x, width }: { value: Plate; x: number; width: number }) {
  const [light, mid, dark, r] = rubber[value];
  const depth = r * 0.4,
    front = x + width;
  // Draw from the collar out. Each incoming face covers part of the last one,
  // but the weight on the tread stays centered in the visible strip.
  const edge = (at: number) =>
    `C${at - (depth * 4) / 3} ${r} ${at - (depth * 4) / 3} ${-r} ${at} ${-r}`;
  const wall = `M${x} ${-r}h${width}v${2 * r}h${-width}${edge(x)}Z`;
  return (
    <G>
      <Path d={wall} fill={light} stroke={ink} strokeWidth={2.8} />
      <Path d={wall} fill="url(#plate-shade)" />
      <Path
        d={`M${x + 3} ${r}${edge(x + 3)}`}
        fill="none"
        stroke={dark}
        strokeOpacity={0.52}
        strokeWidth={1.5}
      />
      <Path
        d={`M${x - 5} ${5 - r}h${width - 18}`}
        stroke="white"
        strokeOpacity={0.43}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      <G x={front}>
        <Ellipse rx={depth} ry={r} fill={mid} stroke={ink} strokeWidth={2.5} />
        <Ellipse
          rx={depth - 2}
          ry={r - 4}
          fill="none"
          stroke={light}
          strokeWidth={2}
        />
        <Ellipse rx={depth * 0.82} ry={r * 0.82} fill={dark} />
        <Ellipse
          cx={1}
          rx={depth * 0.74}
          ry={r * 0.76}
          fill={mid}
          stroke={light}
          strokeWidth={1.2}
        />
        <Ellipse rx={12} ry={24} fill={dark} stroke={ink} strokeWidth={1.6} />
        <Ellipse cx={1} rx={10} ry={22} fill="url(#bar-steel)" />
      </G>
      <Label
        x={x + width / 2 - depth}
        y={8}
        fill={ink}
        textAnchor="middle"
        fontWeight="900"
        fontSize={width > 50 ? 27 : 22}
      >
        {String(value)}
      </Label>
    </G>
  );
}

function Rack() {
  return (
    <>
      <Defs>
        <LinearGradient id="bar-steel" x2="0%" y2="100%">
          <Stop offset="0%" stopColor="#54617c" />
          <Stop offset="22%" stopColor="#eef8ff" />
          <Stop offset="40%" stopColor="#aec7de" />
          <Stop offset="44%" stopColor="#718da6" />
          <Stop offset="82%" stopColor="#435674" />
          <Stop offset="100%" stopColor="#acbcd0" />
        </LinearGradient>
        <LinearGradient id="plate-shade" x2="0%" y2="100%">
          <Stop offset="0%" stopColor="white" stopOpacity={0.3} />
          <Stop offset="18%" stopColor="white" stopOpacity={0.04} />
          <Stop offset="50%" stopColor="black" stopOpacity={0.03} />
          <Stop offset="88%" stopColor="black" stopOpacity={0.32} />
          <Stop offset="100%" stopColor="white" stopOpacity={0.06} />
        </LinearGradient>
      </Defs>
      <Rect width={360} height={212} fill="#205663" />
      <Path d="M0 0H360V16H0ZM0 146H360V172H0Z" fill="#163f4d" />
      <Rect y={27} width={360} height={62} fill="#347f8a" />
      <Path d="M0 83H360V88H0ZM0 98H360V101H0Z" fill="#418f94" />
      <Path
        d="M12 27H87L26 89H0V40ZM115 27H134L74 89H55ZM272 27H356L295 89H211Z"
        fill="#43919a"
      />
      <Path
        d="M22 25v65m65 0V25m65 0v65m65 0V25m65 0v65m65 0V25"
        stroke="#205663"
        strokeWidth={5}
      />
      <Rect y={169} width={360} height={43} fill="#316073" />
      <Path
        d="M0 18H360V25H0ZM0 159H360V171H0ZM0 185H360V187H0ZM0 207H360V209H0ZM21 212L95 170H102L29 212ZM275 170L347 212H338L269 170Z"
        fill="#143d4f"
      />
      {[22, 307].map((x) => (
        <G x={x} key={x}>
          <Rect width={23} height={176} fill="#0f2a3a" />
          <Rect width={6} height={175} fill="#31596b" />
          <Rect x={-9} y={172} width={46} height={9} rx={3} fill="#102d3e" />
          <Path
            d="M14 9V171"
            strokeWidth={6.8}
            strokeLinecap="round"
            strokeDasharray={[0.1, 15.9]}
            stroke="#071e2d"
          />
        </G>
      ))}
    </>
  );
}

export const Barbell = memo(function Barbell({
  plates,
  height,
}: {
  plates: Plate[];
  height: number;
}) {
  const count = plates.length,
    step = count <= 2 ? 54 : count <= 4 ? 47 : 40;
  const start = 177 - (count * step) / 2,
    edge = start + count * step;
  const steel = { fill: "url(#bar-steel)", stroke: ink, strokeWidth: 2, rx: 2 };
  const grip = Array.from(
    { length: Math.max(0, Math.floor((start - 40) / 5)) },
    (_, i) => `M${i * 5 - 5} -8l8 16m-8 0l8 -16`,
  ).join("");
  return (
    <Svg
      width="100%"
      height={height}
      viewBox="0 0 360 212"
      preserveAspectRatio="none"
    >
      <Rack />
      <Ellipse cx={177} cy={200} rx={count * 15 + 49} ry={7} fill="#0c2939" />
      <G transform="translate(0,104) rotate(-5 180 0)">
        <Rect x={-15} y={-9} width={start + 25} height={18} {...steel} />
        <Path d={grip} fill="none" stroke="#42536a" strokeWidth={0.7} />
        <Rect x={start - 44} y={-12} width={36} height={24} {...steel} />
        <Rect x={start - 40} y={-22} width={35} height={44} {...steel} />
        {plates.map((plate, i) => (
          <Disc key={i} value={plate} x={start + step * i} width={step} />
        ))}
        <Rect x={edge + 2} y={-15} width={338 - edge} height={30} {...steel} />
        <Path
          d={`M${edge + 14} 0H327`}
          stroke="#6c88a8"
          strokeDasharray={[0.9, 3.1]}
          strokeWidth={28}
        />
        <Ellipse
          cx={340}
          rx={7}
          ry={15}
          fill="#899fb3"
          stroke={ink}
          strokeWidth={2}
        />
        <Ellipse cx={340} rx={5} ry={12} fill={ink} />
        <Ellipse cx={341} rx={1.8} ry={5} fill="#ceff63" />
      </G>
    </Svg>
  );
});
