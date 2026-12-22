import React, { memo } from "react";
import { Circle, G, Path, Text } from "react-native-svg";

// Shared rubber, rim and inset colors for the arcade's weight plates.
export const plates = [
  {
    lb: 45,
    face: "#369fff",
    edge: "#1665d3",
    deep: "#0a357b",
    light: "#94e7ff",
  },
  {
    lb: 55,
    face: "#ff5751",
    edge: "#d63240",
    deep: "#841e3c",
    light: "#ffb492",
  },
  {
    lb: 25,
    face: "#28dc9a",
    edge: "#00a579",
    deep: "#075659",
    light: "#b0ffb9",
  },
  {
    lb: 35,
    face: "#ffca3c",
    edge: "#ed8b25",
    deep: "#9c4c19",
    light: "#fff699",
  },
  {
    lb: 10,
    face: "#ac83ff",
    edge: "#7452e4",
    deep: "#3b2791",
    light: "#f5caff",
  },
] as const;
export type Rubber = (typeof plates)[number];

// Draw in a 100-unit circle so the golf bumpers and projected stack share a mold.
export const WeightPlate = memo(function WeightPlate({
  rubber: p,
}: {
  rubber: Rubber;
}) {
  return (
    <G>
      <Circle r={50} fill={p.deep} />
      <Circle r={48} fill={p.face} />
      <Circle r={44} fill="none" stroke={p.edge} strokeWidth={3} />
      <Path
        d="M-44 -12A46 46 0 0 1 39 -24"
        stroke={p.light}
        strokeWidth={3}
        strokeLinecap="round"
        fill="none"
      />
      <Circle r={38} fill={p.edge} />
      <Circle cy={2} r={36} fill={p.face} />
      <Path
        d="M-22 33Q0 47 22 33"
        fill="none"
        stroke={p.light}
        strokeWidth={2}
      />
      {[-1, 1].map((sign) => (
        <G key={sign} transform={"scale(" + sign + " 1)"}>
          <Path
            d="M26 -15Q33 0 26 15"
            stroke={p.light}
            strokeWidth={11}
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M26 -16Q33 -1 26 13"
            stroke={p.deep}
            strokeWidth={11}
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M26 -13Q31 -2 27 7"
            stroke="#101831"
            strokeWidth={6}
            strokeOpacity={0.57}
            strokeLinecap="round"
            fill="none"
          />
        </G>
      ))}
      <Circle r={16} fill={p.deep} />
      <Circle r={13} fill="#91a4c1" />
      <Path d="M-13 0a13 13 0 0 1 26 0l-13 4Z" fill="#f7fbff" />
      <Circle r={8.4} fill="#11162b" />
      <Path d="M-6 3q6 4 12 0a7 7 0 0 1-12 0" fill="#5c6d89" />
      <G
        fontWeight="900"
        textAnchor="middle"
        fill={p.lb === 35 ? "#71321a" : "white"}
      >
        <Text y={-17} fontSize={21}>
          {p.lb}
        </Text>
        <Text y={34} fontSize={17}>
          LB
        </Text>
      </G>
    </G>
  );
});
