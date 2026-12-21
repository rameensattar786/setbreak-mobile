import React from "react";
import { View } from "react-native";
import Svg, { Circle, Ellipse, G, Path, Rect } from "react-native-svg";
import { useViewport } from "./viewport";
import type { Topic } from "./questions";

const ink = "#13223b",
  white = "#fffbed",
  gold = "#ffcf53";
const sets: Record<Topic, [string, string]> = {
  "Gym floor": ["#087e99", "#17bfd0"],
  Equipment: ["#5244ad", "#8970ed"],
  Muscles: ["#b73959", "#f56a69"],
  Cardio: ["#1857ab", "#4698ed"],
  Fuel: ["#037b71", "#23b48f"],
  Training: ["#93408d", "#d868ad"],
};
const line = {
  stroke: ink,
  strokeWidth: 3.6,
  strokeLinejoin: "round" as const,
  strokeLinecap: "round" as const,
};
function Spark({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <Path
      fill={white}
      transform={`translate(${x} ${y}) scale(${size})`}
      d="M0 -12 Q1 -1 10 0 Q1 1 0 12 Q-1 1 -10 0 Q-1 -1 0 -12Z"
    />
  );
}

export function TriviaScene({
  height,
  topic,
  picked,
}: {
  height: number;
  topic: Topic;
  picked?: number;
}) {
  const span = ((useViewport().width - 36) * 178) / height;
  const [dark, light] = sets[topic];
  const win = picked === 0,
    miss = picked !== undefined && !win;
  return (
    <View
      style={{ height, backgroundColor: dark }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Svg
        width="100%"
        height={height}
        viewBox={`-${span / 2} 0 ${span} 178`}
        preserveAspectRatio="none"
        accessible={false}
      >
        <Rect x={-600} y={0} width={1200} height={178} fill={light} />
        <G fill={dark} opacity={0.55}>
          {Array.from({ length: 18 }, (_, i) => (
            <Path
              key={i}
              transform={`rotate(${i * 20} 0 120)`}
              d="M0 120 L-45 -480 H45Z"
            />
          ))}
        </G>
        {[-1, 1].map((side) => (
          <G key={side} transform={`scale(${side} 1)`}>
            <Path d="M91 -8H146L60 151H-41Z" fill={white} opacity={0.14} />
            <Path d="M59 130 Q119 120 182 63 H600 V180 H59Z" fill={dark} />
            <Path
              d="M60 137 Q119 126 180 77 H600"
              stroke={ink}
              strokeWidth={15}
              fill="none"
            />
            {[0, 1, 2, 3, 4].map((i) => (
              <Circle
                key={i}
                cx={89 + i * 18}
                cy={128 - i * 6 - i * i * 1.12}
                r={4.2}
                fill={i % 2 && !win ? "#ff9b37" : "#fff597"}
              />
            ))}
          </G>
        ))}
        <Spark x={-108} y={65} size={1.05} />
        <Spark x={-84} y={92} size={0.54} />
        <Spark x={103} y={98} size={0.75} />
        <Spark x={-63} y={28} size={0.64} />
        {/* Headband, cast handle and a steel kettlebell. */}
        <G
          transform={
            miss
              ? "rotate(-7 0 119)"
              : win
                ? "translate(0 -4)"
                : "translate(0 0)"
          }
        >
          <Path
            d="M-47 79 Q-72 53 -86 69 L-76 81 -89 87 Q-68 98 -47 79Z"
            fill="#ff5947"
            {...line}
          />
          <Path
            d="M-35 68 Q-64 12 -4 12 H4 Q64 12 35 68 L17 63 Q39 30 3 30 H-3 Q-39 30 -17 63Z"
            fill="#354271"
            {...line}
          />
          <Path
            d="M-39 39 Q-40 18 -9 18 H7"
            stroke="#8fa3d8"
            strokeWidth={5}
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M-45 58 Q0 30 45 58 Q79 87 52 149 H-52 Q-79 87 -45 58Z"
            fill="#28375e"
            {...line}
          />
          <Path
            d="M-44 62 Q3 38 42 61 Q56 81 48 111 Q41 140 -33 141 Q-52 138 -57 109 Q-62 82 -44 62"
            fill="#5067a1"
          />
          <Path d="M-42 59 Q-8 42 24 53 Q-21 52 -46 72Z" fill="#93aee2" />
          <Path
            d="M-56 66 Q0 44 56 66 Q65 70 61 88 Q0 67 -61 88 Q-65 70 -56 66Z"
            fill="#ff5545"
            {...line}
          />
          <Path
            d="M-59 77 Q0 56 59 77"
            stroke={white}
            strokeWidth={5}
            fill="none"
          />
          {[-1, 1].map((side) => (
            <G key={side} transform={`scale(${side} 1)`}>
              <Ellipse cx={39} cy={111} rx={8} ry={4} fill="#fb877a" />
              {win ? (
                <Path
                  d="M16 102 Q24 87 33 102"
                  {...line}
                  strokeWidth={5}
                  fill="none"
                />
              ) : (
                <>
                  <Ellipse
                    cx={24}
                    cy={99}
                    rx={miss ? 8 : 6.8}
                    ry={miss ? 11 : 10}
                    fill="#101b31"
                  />
                  <Circle cx={22} cy={95} r={2.7} fill="white" />
                </>
              )}
            </G>
          ))}
          {miss ? (
            <Ellipse cy={114} rx={6} ry={7} fill={ink} />
          ) : (
            <G transform={win ? "translate(0 -3) scale(1 1.04)" : undefined}>
              <Path
                d="M-14 108 Q0 111 14 108 C11 130 -11 130 -14 108Z"
                fill={ink}
                {...line}
              />
              <Path d="M-7 120 Q0 113 7 120 Q0 127 -7 120" fill="#ff847c" />
            </G>
          )}
        </G>
        {/* The speech bubble doubles as the result indicator. */}
        <G transform="translate(87 44) rotate(9)">
          <Path
            d="M-24 19 Q-40 1 -24 -20 Q-12 -34 10 -28 Q32 -22 31 -2 Q30 29 -9 26 L-27 35Z"
            fill={win ? "#cdff75" : white}
            {...line}
          />
          {win ? (
            <Path
              d="M-13 0 L-4 10 14 -11"
              {...line}
              strokeWidth={8}
              fill="none"
            />
          ) : miss ? (
            <Path
              d="M-10 -11 L10 9 M10 -11 L-10 9"
              stroke="#c93e31"
              strokeLinecap="round"
              strokeWidth={8}
            />
          ) : (
            <>
              <Path
                d="M-10 -9 C-9 -23 13 -21 10 -8 C9 -2 0 -3 0 4"
                {...line}
                strokeWidth={7}
                fill="none"
              />
              <Circle cy={13} r={4} fill={ink} />
            </>
          )}
        </G>
        {/* Buzzer and podium */}
        <Rect
          x={-600}
          y={145}
          width={1200}
          height={40}
          fill="#30426a"
          {...line}
        />
        <Rect x={-600} y={145} width={1200} height={12} fill={gold} {...line} />
        <Ellipse cy={158} rx={56} ry={7} fill={ink} opacity={0.6} />
        <Rect
          x={-39}
          y={143}
          width={78}
          height={15}
          rx={6}
          fill="#99b8ce"
          {...line}
        />
        <Path
          d="M-30 145 Q-30 126 0 126 Q30 126 30 145Z"
          fill={win ? "#a5ee45" : "#ff4b38"}
          {...line}
        />
        <Path
          d="M-18 138 Q-14 133 -4 133"
          stroke={white}
          strokeWidth={4}
          strokeLinecap="round"
          fill="none"
        />
        {win &&
          [-1, 1].map((side) => (
            <G key={side} transform={`scale(${side} 1)`}>
              <Path
                d="M64 116 L86 109 M65 123 L77 127 M116 68 L122 59 M90 14 L96 2"
                stroke={gold}
                strokeLinecap="round"
                strokeWidth={6}
              />
              <Spark x={114} y={36} size={0.9} />
            </G>
          ))}
      </Svg>
    </View>
  );
}
