import React, { memo } from "react";
import { Circle, G, LinearGradient, Path, Stop, Text } from "react-native-svg";

export const rubber = {
  face: "#222429",
  edge: "#191a1e",
  deep: "#07080b",
  light: "#797e88",
};
export const weights = [45, 35, 25, 10, 55];

// Tiny rubber flecks share a single path and never change between frames.
const flecks = Array.from({ length: 240 }, (_, i) => {
  const r = Math.sqrt((i + 1) / 240) * 45;
  const a = i * 2.4;
  return (
    "M" +
    (r * Math.cos(a)).toFixed(1) +
    " " +
    (r * Math.sin(a)).toFixed(1) +
    "l.15 .1"
  );
}).join("");

// Defined once per court. The bevels catch the light from the upper left.
export function PlateFinish() {
  return (
    <>
      <LinearGradient id="plateRim" x1="15%" y1="0%" x2="80%" y2="100%">
        <Stop offset="0%" stopColor="#878c94" />
        <Stop offset="9%" stopColor="#43474f" />
        <Stop offset="38%" stopColor="#18191d" />
        <Stop offset="73%" stopColor="#101115" />
        <Stop offset="100%" stopColor="#54575d" />
      </LinearGradient>
      <LinearGradient id="plateFace" x1="7%" y1="4%" x2="76%" y2="96%">
        <Stop offset="0%" stopColor="#3c3e44" />
        <Stop offset="32%" stopColor="#27292e" />
        <Stop offset="81%" stopColor="#111216" />
        <Stop offset="100%" stopColor="#24262b" />
      </LinearGradient>
      <LinearGradient id="centerSteel" x1="5%" y1="10%" x2="100%" y2="70%">
        <Stop offset="0%" stopColor="#646c77" />
        <Stop offset="21%" stopColor="#f9fdff" />
        <Stop offset="44%" stopColor="#a4adb7" />
        <Stop offset="62%" stopColor="#66717c" />
        <Stop offset="82%" stopColor="#e9eef1" />
        <Stop offset="100%" stopColor="#89929d" />
      </LinearGradient>
    </>
  );
}

// Draw in a 100-unit circle so the golf bumpers and projected stack share a mold.
export const WeightPlate = memo(function WeightPlate({ lb }: { lb: number }) {
  return (
    <G>
      <Circle r={50} fill={rubber.deep} />
      <Circle r={48.5} fill="url(#plateRim)" />
      <Circle r={46} fill="url(#plateFace)" />
      <Circle r={42.5} fill="none" stroke="#07080b" strokeWidth={2} />
      <Circle
        cy={0.65}
        r={41.2}
        fill="none"
        stroke="#62656c"
        strokeWidth={1.1}
      />
      <Circle r={39} fill={rubber.deep} />
      <Circle cy={1.2} r={37.5} fill="url(#plateFace)" />
      <Path
        d={flecks}
        stroke="#fff"
        strokeOpacity={0.11}
        strokeWidth={0.72}
        strokeLinecap="round"
      />
      {[-1, 1].map((sign) => (
        <G key={sign} transform={"scale(" + sign + " 1)"}>
          <Path
            d="M24 -16Q33 0 24 16"
            stroke="#55585e"
            strokeWidth={12.5}
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M24 -17Q33 -1 24 15"
            stroke="#111215"
            strokeWidth={12.5}
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M24 -16Q33 0 24 16"
            stroke="#040507"
            strokeWidth={9.5}
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M25 16Q29 10 30 3"
            stroke="#373a41"
            strokeWidth={2.3}
            strokeLinecap="round"
            fill="none"
          />
        </G>
      ))}
      <Circle r={16} fill={rubber.deep} stroke="#43454a" strokeWidth={1.5} />
      <Circle r={13} fill="url(#centerSteel)" />
      <Circle r={10.7} fill="none" stroke="#666e78" strokeWidth={0.8} />
      <Circle r={8.8} fill="#050608" />
      <Path d="M-8 0A8 8 0 0 0 8 0Q0 9 -8 0Z" fill="#646b75" />
      <Text
        y={-18}
        textAnchor="middle"
        fill="#fff"
        fontSize={22}
        fontWeight="900"
      >
        {lb}
      </Text>
      <Text
        y={33}
        textAnchor="middle"
        fill="#fff"
        fontSize={16}
        fontWeight="900"
      >
        LB
      </Text>
    </G>
  );
});
