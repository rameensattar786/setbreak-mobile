import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Circle, Ellipse, G, Path, Rect } from "react-native-svg";

const ink = "#392825",
  cream = "#fff3cd",
  gold = "#ffbe42",
  toast = "#dd7937",
  red = "#f14d3b";
// Each bowl has its own base, pieces and garnish.
const bowls = {
  melon: ["#98cc50", "#d3f681", "#8ab836"],
  orange: ["#ff974e", "#ffbe64", "#ec7636"],
  rice: ["#e5cfa4", "#fffae5", "#fff5cd"],
  oats: ["#deb475", "#ffe6aa", "#bc7748"],
  berries: ["#ca2636", "#ff5652", "#ffd87a"],
  tofu: ["#f1cc95", "#fff8d3", "#edc79b"],
  cream: ["#e8d7b0", "#fffef4", "#f6efdb"],
  chicken: ["#ab5228", "#e09143", "#6b371d"],
  grapes: ["#513476", "#9461c1", "#c7a4f0"],
  beans: ["#45262e", "#693e45", "#271e2c"],
  nuts: ["#a15330", "#efb56c", "#a45627"],
  noodles: ["#d88026", "#ffd065", "#ffef9c"],
  greens: ["#288459", "#69c755", "#bafa59"],
  corn: ["#eb9122", "#ffda36", "#fffa9e"],
  mac: ["#ec8a22", "#ffbe30", "#fff276"],
  yogurt: ["#ffd3cd", "#fff7dc", "#b53562"],
  peas: ["#589834", "#a1d948", "#6ca435"],
  guac: ["#64a731", "#acdf46", "#388340"],
  orangeChicken: ["#b44622", "#f58127", "#ffcd58"],
  friedRice: ["#d38730", "#ffd764", "#66a646"],
  beef: ["#782e1d", "#ae5433", "#6fbb30"],
  shrimp: ["#ea7333", "#ffae66", "#ffdf98"],
  salsa: ["#b0321c", "#fe5943", "#5aa039"],
  fruit: ["#da4437", "#ff9251", "#ae1644"],
  soup: ["#d46727", "#ffb335", "#ffe48a"],
  popcorn: ["#f8c85b", "#fff9e4", "#ffcf5f"],
} as const;
type Bowl = keyof typeof bowls;
export type FoodArt =
  | Bowl
  | "peanut"
  | "egg"
  | "poached"
  | "pizza"
  | "cheesePizza"
  | "banana"
  | "oil"
  | "chocolate"
  | "bagel"
  | "fish"
  | "milk"
  | "apple"
  | "bread"
  | "pancakes"
  | "cheese"
  | "potato"
  | "flatbread"
  | "peach"
  | "pear"
  | "cookie"
  | "citrus"
  | "double"
  | "waffles"
  | "fries"
  | "muffin"
  | "nuggets"
  | "pinkShake"
  | "chips"
  | "sandwich"
  | "hash"
  | "burger"
  | "roll"
  | "shake"
  | "minis"
  | "wrap"
  | "brownShake"
  | "dumplings"
  | "brownie"
  | "hamburger"
  | "rolls"
  | "strips";

function BowlArt({ kind }: { kind: Bowl }) {
  const [base, piece, fleck] = bowls[kind];
  const noodles = kind === "noodles" || kind === "mac";
  const cubes = ["melon", "orange", "tofu", "fruit"].includes(kind);
  return (
    <>
      <Ellipse cx="100" cy="78" rx="63" ry="18" fill="#136d71" />
      <Path
        d="M45 82 Q32 60 56 57 Q59 39 81 44 Q93 26 115 42 Q139 35 144 55 Q164 57 155 81Z"
        fill={base}
      />
      <G stroke={base} strokeWidth={2}>
        {[
          [84, 49],
          [105, 45],
          [119, 57],
          [136, 55],
          [63, 58],
          [49, 70],
          [76, 72],
          [98, 64],
          [113, 77],
          [135, 73],
          [86, 83],
        ].map(([x, y], i) => (
          <G
            key={i}
            transform={`translate(${x} ${y}) rotate(${i % 2 ? 20 : -20})`}
            fill={piece}
          >
            {noodles ? (
              <Path
                d="M-10 -4 Q-10 10 10 3"
                fill="none"
                stroke={piece}
                strokeWidth="6"
              />
            ) : cubes ? (
              <Rect x="-10" y="-10" width="22" height="21" rx="4" />
            ) : (
              <Ellipse rx={11} ry={kind === "rice" ? 6 : 10} />
            )}
            <Path d="M-4 -3h5" stroke={fleck} strokeWidth="4" />
          </G>
        ))}
      </G>
      <Path
        fill="#168593"
        d="M37 77 Q38 115 79 127 H121 Q161 115 163 77 Q100 99 37 77Z"
      />
      <Path
        fill="#3dc5be"
        stroke="none"
        d="M44 85 Q87 98 144 88 Q130 117 87 121 Q52 114 44 85Z"
      />
      <Path
        d="M39 82 Q100 104 161 82"
        stroke={cream}
        strokeWidth="7"
        fill="none"
      />
      <Path d="M61 101 l9 8" stroke="white" />
    </>
  );
}

function Bun({ kind }: { kind: FoodArt }) {
  const double = kind === "double",
    muffin = kind === "muffin",
    breaded = kind === "sandwich";
  return (
    <>
      <Rect x="36" y="95" width="128" height="31" rx="15" fill={toast} />
      <Path
        d="M42 108q4 12 28 11h70q14 0 17-11"
        stroke={gold}
        strokeWidth="7"
        fill="none"
      />
      <Rect
        x="33"
        y="78"
        width="134"
        height="30"
        rx="14"
        fill={breaded ? "#c8712a" : "#80472e"}
      />
      <Path
        d="M48 96h6m9 4h9m58-2h7m9-6h6"
        stroke={breaded ? gold : "#ad6442"}
      />
      {kind !== "hamburger" && !breaded && (
        <Path d="M34 80h132l-36 10-29-2-22 13Z" fill={gold} />
      )}
      {double && (
        <Rect x="34" y="60" width="132" height="22" rx="11" fill="#87402b" />
      )}
      <G transform={double ? "translate(0 -16)" : "translate(0 0)"}>
        {muffin ? (
          <Rect x="34" y="56" width="132" height="25" rx="12" fill={cream} />
        ) : (
          <>
            <Rect x="35" y="60" width="130" height="19" rx="9" fill={red} />
            <Path
              fill="#91d33f"
              d="M39 53H158 Q188 81 156 70 C140 58 139 84 121 73 Q103 61 89 71 C68 85 69 57 49 71 Q16 82 39 53Z"
            />
          </>
        )}
        <Path
          fill={muffin ? "#edbe77" : "#ffad37"}
          d="M35 53C42 4 154 4 165 53Q168 63 156 63H44Q32 62 35 53Z"
        />
        <Path
          fill={toast}
          stroke="none"
          d="M42 57 Q153 62 140 31 Q156 40 161 56 Q141 60 42 57"
        />
        <Path
          d="M55 44q8-12 29-15m14 12 4 2m20-7 3-1m-52 12 5-1m56 2 4 1"
          stroke={cream}
          strokeWidth="5"
        />
      </G>
    </>
  );
}

function Food({ kind: k }: { kind: FoodArt }) {
  if (k in bowls) return <BowlArt kind={k as Bowl} />;
  switch (k) {
    case "peanut":
      return (
        <>
          <Rect x="49" y="28" width="91" height="99" rx="17" fill="#bd6027" />
          <Rect
            x="54"
            y="34"
            width="73"
            height="86"
            rx="9"
            fill="#fca946"
            stroke="none"
          />
          <Path d="M50 56h89v49H50z" fill="#42c9b1" />
          <Path d="M61 43h32m-32 69h13" stroke={cream} strokeWidth="6" />
          <Rect x="46" y="14" width="96" height="22" rx="6" fill={red} />
          <Path d="M54 21h79" stroke="#ff9a71" />
          <Path
            d="M58 30v-5m12 5v-5m12 5v-5m12 5v-5m12 5v-5m12 5v-5m12 5v-5"
            stroke="#b33824"
            strokeWidth="3"
          />
          <Circle cx="93" cy="81" r="29" fill={cream} />
          <G transform="rotate(38 93 81)">
            <Path
              d="M83 82C68 49 118 49 103 82C115 110 71 110 83 82Z"
              fill={gold}
              strokeWidth="3"
            />
            <Path
              d="M88 68v8m9-8v8m-9 10v7m9-7v7"
              stroke={toast}
              strokeWidth="3"
            />
          </G>
          <Path
            d="M144 107L173 44Q179 35 184 43L155 111Q153 117 144 107"
            fill="#b7dfe2"
          />
          <Path d="M111 111Q116 92 127 93Q149 90 157 111Z" fill="#dc7732" />
          <Path d="M122 102q7-7 18-3" stroke="#ffd67e" />
          <Path d="M106 110H161Q150 141 114 123Z" fill="#d9f4ef" />
        </>
      );
    case "hamburger":
    case "burger":
    case "double":
    case "muffin":
    case "sandwich":
      return <Bun kind={k} />;
    case "minis":
      return (
        <>
          {[0, 1, 2, 3].map((i) => (
            <G
              key={i}
              transform={`translate(${8 + (i % 2) * 77} ${i < 2 ? 14 : 59}) scale(.53)`}
            >
              <Bun kind="sandwich" />
            </G>
          ))}
        </>
      );
    case "waffles":
    case "fries":
    case "chips":
      return (
        <>
          {k === "waffles"
            ? [0, 1, 2].map((i) => (
                <G
                  key={i}
                  transform={`translate(${57 + i * 40} ${i === 1 ? 49 : 58}) rotate(${i * 27 - 25})`}
                >
                  <Ellipse rx="27" ry="37" fill={gold} />
                  <Path
                    d="M-13 -26V26M0-32V32M13-26V26M-18-17H18M-21-3H21M-22 11H22"
                    stroke="#c16a28"
                  />
                </G>
              ))
            : Array.from({ length: 9 }, (_, i) => (
                <G
                  key={i}
                  transform={`translate(${49 + i * 12} ${27 + ((i * 23) % 21)}) rotate(${(i - 4) * 6} 7 49)`}
                >
                  <Path
                    d={k === "chips" ? "M-20 53L5 -4L38 51Z" : "M0 65V0H15V65Z"}
                    strokeWidth="3.5"
                    fill={gold}
                  />
                  <Path d="M6 7v30" stroke="#ffea86" />
                </G>
              ))}
          <Path
            d="M34 58 Q100 87 166 58 L150 125 Q100 135 50 125Z"
            fill={red}
          />
          <Path
            d="M48 69L60 118H76L67 74M152 69L140 118H124L133 74"
            stroke="none"
            fill="#ff8960"
          />
          <Path
            d="M100 79l6 12 14 2-10 10 2 13-12-7-12 7 2-13-10-10 14-2Z"
            fill={cream}
            strokeWidth="3"
          />
        </>
      );
    case "pinkShake":
    case "brownShake":
    case "shake":
    case "milk":
      return (
        <>
          <Path d="M99 61L124 7H138L111 65Z" fill={red} />
          <Path d="M117 22l11 3m-18 10 11 3" stroke={cream} />
          <Path
            d="M61 44H139L127 125Q99 130 73 125Z"
            fill={
              k === "pinkShake" ? "#fe8a9e" : k === "shake" ? cream : "#ad5c3c"
            }
          />
          <Path d="M72 58l6 46" stroke="#fff4d3" strokeWidth="6" />
          {k !== "milk" && (
            <>
              <Path
                d="M61 45Q51 32 72 30Q69 17 86 20Q98 6 111 25Q125 21 128 35Q147 35 139 45Z"
                fill="#fff8e0"
              />
              <Circle cx="91" cy="16" r="10" fill={red} />
            </>
          )}
          <Rect x="55" y="43" width="90" height="12" rx="5" fill="#c1f1ee" />
          <Ellipse cx="104" cy="90" rx="20" ry="22" fill="#ffca52" />
        </>
      );
    case "egg":
    case "poached":
      return (
        <>
          {(k === "egg" ? [67, 126] : [100]).map((x) => (
            <G key={x} transform={`translate(${x} 79) rotate(${x - 98})`}>
              <Path
                d="M-34 0C-28 -68 28 -68 34 0C46 66 -46 66 -34 0Z"
                fill="#eff9e9"
              />
              <Circle cy="7" r="22" fill={gold} />
              <Path d="M-12 7q1-10 11-11" stroke={cream} />
            </G>
          ))}
        </>
      );
    case "pizza":
    case "cheesePizza":
      return (
        <>
          <Path d="M51 47L155 47L88 132Z" fill={toast} />
          <Path d="M46 38L157 38L91 126Z" fill={gold} />
          {k === "pizza" &&
            [
              [77, 54],
              [119, 54],
              [95, 88],
            ].map(([x, y]) => (
              <Circle key={x} cx={x} cy={y} r={12} fill={red} strokeWidth="3" />
            ))}
          <Path
            d="M46 48C28 49 22 29 42 23Q100-3 162 24C184 31 167 55 154 48Q100 26 46 48Z"
            fill={toast}
          />
          <Path d="M45 32q30-12 64-11m-31 55 7 9m43-17 6-8" stroke={cream} />
        </>
      );
    case "oil":
      return (
        <>
          <Path
            d="M83 22H117V50Q143 61 143 78V115Q143 126 132 126H68Q57 126 57 115V78Q57 61 83 50Z"
            fill="#badd46"
          />
          <Rect x="78" y="10" width="44" height="21" rx="5" fill="#476a40" />
          <Path d="M70 83v25M92 41v7" stroke={cream} strokeWidth="7" />
          <Ellipse cx="108" cy="93" rx="18" ry="23" fill="#709d33" />
          <Path d="M111 69q3-20 20-12Z" fill="#268b49" />
        </>
      );
    case "pear":
    case "peach":
    case "citrus":
    case "apple":
      return (
        <>
          <Path
            d="M102 50Q101 19 80 18M102 41Q106 9 143 14Q135 46 102 41Z"
            fill="#89cc4a"
          />
          <Path
            d={
              k === "pear"
                ? "M73 64C76 26 120 26 126 59C135 82 162 100 131 121Q100 136 69 121C40 104 63 81 73 64Z"
                : "M100 46C30 10 37 140 100 124C158 142 177 12 100 46Z"
            }
            fill={
              k === "pear"
                ? "#afd846"
                : k === "apple"
                  ? red
                  : k === "peach"
                    ? "#ff9375"
                    : "#ffa423"
            }
          />
          <Path d="M65 76q1-17 14-18" stroke={cream} strokeWidth="8" />
        </>
      );
    case "banana":
      return (
        <>
          <Path
            d="M31 85Q125 117 136 29L132 17L149 12L154 34Q180 96 113 121Q57 139 31 85Z"
            fill="#ffdc40"
          />
          <Path
            d="M50 96Q134 127 152 50M32 85l7 10"
            stroke={toast}
            fill="none"
          />
          <Path d="M138 18l8-3" stroke="#9e602c" />
        </>
      );
    case "cookie":
    case "bagel":
    case "flatbread":
    case "pancakes":
      return (
        <>
          {(k === "pancakes" ? [92, 68] : [76]).map((y) => (
            <G key={y}>
              <Ellipse
                cx="100"
                cy={y + 10}
                rx={61}
                ry={k === "pancakes" ? 31 : 43}
                fill={toast}
              />
              <Ellipse
                cx="100"
                cy={y}
                rx={61}
                ry={k === "pancakes" ? 31 : 43}
                fill={k === "flatbread" ? cream : "#ffbc5b"}
              />
              <Path
                d={
                  k === "pancakes" ? "M55 66q12-13 37-14" : "M55 69q8-18 33-23"
                }
                stroke={cream}
                strokeWidth="7"
                fill="none"
              />
              {k === "bagel" && (
                <Ellipse cx="100" cy={y} rx="18" ry="12" fill={cream} />
              )}
              {k === "cookie" &&
                [
                  [85, 66],
                  [112, 46],
                  [137, 78],
                  [95, 100],
                  [114, 77],
                  [63, 88],
                ].map(([x, y]) => (
                  <Circle
                    key={x}
                    cx={x}
                    cy={y}
                    r="5"
                    fill="#763217"
                    strokeWidth="2"
                  />
                ))}
            </G>
          ))}
        </>
      );
    case "nuggets":
    case "hash":
    case "dumplings":
    case "strips": {
      const small = k === "hash" || k === "nuggets";
      return (
        <>
          {Array.from({ length: small ? 8 : 3 }, (_, i) => (
            <G
              key={i}
              transform={
                small
                  ? `translate(${36 + (i % 3) * 43 + (i > 5 ? 22 : 0)} ${37 + Math.floor(i / 3) * 29}) rotate(${i % 2 ? 18 : -18} 17 17)`
                  : `translate(${32 + i * 46} 42) rotate(12 20 38)`
              }
            >
              <Rect
                width={43}
                height={small ? 30 : 77}
                rx="14"
                fill={
                  k === "dumplings" ? cream : k === "hash" ? gold : "#e58c38"
                }
              />
              <Path d="M10 14q1-6 10-6m8 12 3-3" stroke="#ffe88e" />
            </G>
          ))}
        </>
      );
    }
    case "chocolate":
    case "brownie":
    case "cheese":
    case "bread":
      return (
        <G transform="rotate(-12 100 80)">
          <Rect
            x="43"
            y="41"
            width="114"
            height="81"
            rx="10"
            fill={k === "bread" || k === "cheese" ? toast : "#6e3226"}
          />
          <Rect
            x="43"
            y="28"
            width="114"
            height="78"
            rx="9"
            fill={k === "bread" ? "#edb869" : k === "cheese" ? gold : "#995335"}
          />
          {k === "cheese" ? (
            <Path
              d="M65 67h1m52-16h1m11 29h1"
              stroke={toast}
              strokeWidth="17"
            />
          ) : k === "chocolate" ? (
            <Path d="M43 67H157M81 28V106M119 28V106" />
          ) : (
            <Path
              d="M60 68V48H88"
              stroke={k === "bread" ? cream : "#ce8753"}
              fill="none"
            />
          )}
        </G>
      );
    case "fish":
    case "potato":
      return (
        <G transform="rotate(-21 100 80)">
          <Path
            d="M29 78Q41 39 92 40Q129 42 166 82Q190 117 134 112L58 108Q22 105 29 78Z"
            fill={k === "fish" ? "#ff9466" : "#b75a40"}
          />
          <Path
            d={
              k === "fish"
                ? "M80 48L56 99M109 54L87 99M133 67L120 101"
                : "M51 72Q69 48 110 57M132 78h5"
            }
            stroke={cream}
            fill="none"
            strokeWidth="6"
          />
        </G>
      );
    case "rolls":
    case "roll":
    case "wrap":
      return (
        <>
          {(k === "rolls" ? [69, 123] : [100]).map((x) => (
            <G key={x} transform={`translate(${x} 76) rotate(32)`}>
              <Rect
                x="-27"
                y="-56"
                width="54"
                height="112"
                rx="13"
                fill={k === "wrap" ? cream : gold}
              />
              <Path d="M-25-22L25-10M-25 10L25 22" stroke={toast} />
              <Path d="M-19-38V31" stroke="#fff5ca" />
            </G>
          ))}
        </>
      );
  }
}

export const FoodScene = memo(function FoodScene({
  kind,
  height,
}: {
  kind: FoodArt;
  height: number;
}) {
  return (
    <View
      style={{ height, backgroundColor: "#44bfae" }}
      pointerEvents="none"
      accessible={false}
    >
      <View style={StyleSheet.absoluteFill}>
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 360 190"
          preserveAspectRatio="none"
        >
          <Path d="M0 116H360V190H0Z" fill="#e79255" />
          <Path d="M0 120H360M0 160H360" stroke="#ffc875" strokeWidth="5" />
          <Path
            d="M0 117H360M0 157H360M42 117L0 179M310 117L360 183"
            stroke="#ae573e"
            strokeWidth="3"
            fill="none"
          />
          <Path
            d="M0 65H360M21 0v116M74 0v116M127 0v116M180 0v116M233 0v116M286 0v116M339 0v116"
            stroke="#37ae9e"
            strokeWidth="2"
          />
          {Array.from({ length: 10 }, (_, i) => (
            <G key={i} transform={`translate(${36 * i} 0)`}>
              <Path d="M0 0H36V22Q18 52 0 22Z" fill="#158e85" />
              <Path
                d="M0 0H36V15C36 38 0 38 0 15Z"
                fill={i % 2 ? cream : red}
              />
              <Path
                d="M0 15H36C36 38 0 38 0 15Z"
                fill={i % 2 ? "#ffdaa0" : "#c23b2e"}
              />
            </G>
          ))}
          <Path
            fill={cream}
            d="M55 64q1 16 13 17-12 1-13 17-1-16-13-17 12-1 13-17M302 49q2 15 13 16-11 1-13 16-1-15-13-16 12-1 13-16M281 83l3 6 5 3-5 2-3 7-3-7-5-2 5-3Z"
          />
        </Svg>
      </View>
      <View style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%" viewBox="0 -18 200 208">
          <G
            stroke={ink}
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <Ellipse
              cx="105"
              cy="159"
              rx="94"
              ry="20"
              fill="#ae573e"
              stroke="none"
            />
            <Ellipse cx="100" cy="151" rx="94" ry="22" fill="#86d6ce" />
            <Ellipse cx="100" cy="143" rx="96" ry="22" fill="#fffae3" />
            <Ellipse
              cx="100"
              cy="144"
              rx="78"
              ry="13"
              fill="#ffe5ae"
              stroke="#e89b53"
              strokeWidth="2"
            />
            <Ellipse
              cx="101"
              cy="145"
              rx="58"
              ry="10"
              fill="#bb6c3d"
              stroke="none"
            />
            <G transform="translate(0 20)">
              <Food kind={kind} />
            </G>
          </G>
        </Svg>
      </View>
    </View>
  );
});
