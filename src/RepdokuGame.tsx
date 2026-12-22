import React, { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Lightbulb, Undo2, X } from "lucide-react-native";
import Svg, { Path } from "react-native-svg";
import type { Play } from "./games";
import { bells, blocked, hintRep, playRep, nextRep, undoRep } from "./repdoku";
import { B, T, Tag, Row, styles, c, Rise } from "./ui";
import { useViewport } from "./viewport";

const colors = [
  "#65D9FA",
  "#FF9078",
  "#B6A0FF",
  "#69E0AD",
  "#FFCF63",
  "#FA8BC0",
  "#779EFF",
  "#CBEC70",
  "#E4A56B",
  "#B7D8E3",
];
const names = [
  "Sky",
  "Coral",
  "Lilac",
  "Mint",
  "Gold",
  "Pink",
  "Blue",
  "Pear",
  "Copper",
  "Silver",
];
const difficulty = ["Warm-up", "Easy", "Medium", "Hard", "Expert", "Elite"];

function Bell({ size, color = c.ink }: { size: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 36 36">
      <Path
        fill={color}
        d="M9 17C7 12 6.4 9.6 7.8 6.2C10 -0.1 26 -0.1 28.2 6.2C29.6 9.6 29 12 27 17L22.6 15C24 11 25 8 23 7C21.4 6 14.6 6 13 7C11 8 12 11 13.4 15Z"
      />
      <Path
        fill={color}
        d="M18 11C8 11 3.5 16.7 3.5 23.7C3.5 28 5.3 31.2 8.7 33.7C9.4 34.2 10.4 34.5 11.4 34.5H24.6C25.6 34.5 26.6 34.2 27.3 33.7C30.7 31.2 32.5 28 32.5 23.7C32.5 16.7 28 11 18 11Z"
      />
      <Path
        fill={color === c.ink ? c.white : c.ink}
        d="M20.1 14.6L11.4 24H17L15.8 30.9L24.6 21H19Z"
      />
    </Svg>
  );
}

export function RepdokuGame({
  p,
  act,
  endRest,
}: {
  p: Play;
  act: (fn: () => void) => void;
  endRest: () => void;
}) {
  const q = p.rep!,
    zones = q.zones,
    size = Math.sqrt(zones.length),
    placed = bells(q.cells),
    won = placed.length === size;
  const [message, tell] = useState("");
  const { width, height } = useViewport(),
    insets = useSafeAreaInsets();
  const room = height - insets.top - insets.bottom;
  // Leave room for the island, instructions, controls and return to the log.
  const tiny = room < 620;
  const gap = Math.min(14, Math.max(4, Math.floor((room - width - 306) / 6)));
  const available = room - (tiny ? 289 : 343) - gap * 6;
  const pitch = Math.max(
    24,
    Math.floor(Math.min(width - 36, available, 460) / size),
  );
  const radius = Math.round(pitch * 0.16),
    inset = pitch >= 46 ? 2 : 1.5;
  const blockedBy = [...zones].map((_, i) => blocked(zones, placed, i));
  const result = (
    <T
      z={tiny ? 13 : 18}
      color={c.lime}
      style={styles.center}
      accessibilityLiveRegion="polite"
    >
      Level complete · +{size * 10} pts
    </T>
  );

  function tap(i: number, mark = q.marking) {
    act(() => {
      tell(mark && q.cells[i] === "x" ? "" : blockedBy[i]);
      p.score += playRep(q, i, mark);
    });
  }

  const count = (
    <Row style={{ gap: 5 }}>
      <Bell size={tiny ? 17 : 23} color={c.lime} />
      <T
        z={tiny ? 14 : 18}
        accessibilityLabel={
          placed.length + " of " + size + " kettlebells placed"
        }
      >
        {placed.length} / {size}
      </T>
    </Row>
  );
  const guide =
    q.hint >= 0
      ? placed.includes(q.hint)
        ? "Remove the outlined kettlebell."
        : "Place a kettlebell on the outlined tile."
      : message ||
        (q.marking
          ? "Tap to mark or unmark a tile."
          : !placed.length
            ? q.level === 1
              ? "Start with the only gold tile."
              : "Tap to place a kettlebell. Hold to mark."
            : blockedBy.every((why, i) => why || placed.includes(i))
              ? "No space left. Undo a move or try a hint."
              : "Dots show where a kettlebell can’t go.");

  return (
    <View style={{ gap }}>
      <Row style={styles.between}>
        <View>
          <Tag>
            LEVEL {q.level} ·{" "}
            {tiny ? p.score + " PTS" : difficulty[size - 5].toUpperCase()}
          </Tag>
          <Row>
            <T z={26}>Repdoku</T>
            {tiny && count}
          </Row>
        </View>
        <B title="End rest" on={endRest} />
      </Row>
      {tiny ? (
        won ? (
          result
        ) : (
          <T z={13}>One per row, column &amp; color. No touching.</T>
        )
      ) : (
        <View>
          <T z={width < 365 ? 13 : 15}>
            One kettlebell per row, column and color.
          </T>
          <T z={width < 365 ? 13 : 15} color={c.muted}>
            No touching, even diagonally.
          </T>
        </View>
      )}
      {!tiny && (
        <Row style={styles.between}>
          {count}
          <Row style={{ gap: 4, flex: 1, maxWidth: 176, marginHorizontal: 5 }}>
            {Array.from({ length: size }, (_, i) => (
              <View
                key={i}
                style={{
                  flex: 1,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: placed.some((j) => +zones[j] === i)
                    ? colors[i]
                    : c.tile,
                }}
              />
            ))}
          </Row>
          <T z={14} color={c.muted}>
            {p.score} PTS
          </T>
        </Row>
      )}
      <View key={q.level} testID="rep-board" style={{ alignSelf: "center" }}>
        {Array.from({ length: size }, (_, r) => (
          <Row key={r} style={{ gap: 0 }}>
            {Array.from({ length: size }, (_, col) => {
              const i = r * size + col,
                zone = +zones[i],
                state = q.cells[i],
                hint = q.hint === i,
                why = blockedBy[i];
              const status =
                state === "o"
                  ? "kettlebell"
                  : state === "x"
                    ? "marked"
                    : why || "empty";
              return (
                <Pressable
                  key={i}
                  testID={"rep-" + i}
                  accessibilityRole="button"
                  disabled={won}
                  accessibilityLabel={
                    "Row " +
                    (r + 1) +
                    ", column " +
                    (col + 1) +
                    ", " +
                    names[zone] +
                    ", " +
                    status +
                    (hint ? ", hint" : "")
                  }
                  onPress={() => tap(i)}
                  onLongPress={() => tap(i, true)}
                  style={({ pressed }) => ({
                    width: pitch,
                    height: pitch,
                    paddingLeft:
                      col && zones[i - 1] === zones[i] ? 0.75 : inset,
                    paddingRight:
                      col < size - 1 && zones[i + 1] === zones[i]
                        ? 0.75
                        : inset,
                    paddingTop: zones[i - size] === zones[i] ? 0.75 : inset,
                    paddingBottom: zones[i + size] === zones[i] ? 0.75 : inset,
                    transform: [{ scale: pressed ? 0.93 : 1 }],
                  })}
                >
                  <View
                    style={[
                      st.tile,
                      {
                        borderRadius: radius,
                        backgroundColor: colors[zone],
                        borderBottomWidth: pitch >= 46 ? 4 : 2,
                        borderColor: "#00000024",
                      },
                    ]}
                  >
                    {hint && (
                      <View
                        pointerEvents="none"
                        style={[
                          StyleSheet.absoluteFill,
                          {
                            borderRadius: radius,
                            borderWidth: 3,
                            borderColor: c.ink,
                            margin: 2,
                          },
                        ]}
                      />
                    )}
                    {state === "o" ? (
                      <Rise>
                        <Bell size={Math.floor(pitch * 0.69)} />
                      </Rise>
                    ) : state === "x" ? (
                      <X color={c.ink} strokeWidth={3.2} size={pitch * 0.47} />
                    ) : why ? (
                      <View
                        style={{
                          width: Math.max(4, pitch * 0.12),
                          aspectRatio: 1,
                          borderRadius: 8,
                          backgroundColor: "#0b0d1166",
                        }}
                      />
                    ) : null}
                  </View>
                </Pressable>
              );
            })}
          </Row>
        ))}
      </View>
      {won ? (
        <Rise style={{ gap: 8 }}>
          {!tiny && result}
          <B
            title={q.upcoming.length ? "Next level" : "Shuffle all puzzles"}
            kind="lime"
            on={() =>
              act(() => {
                if (p.rep === q) p.rep = nextRep(q);
                tell("");
              })
            }
          />
        </Rise>
      ) : (
        <>
          <Row style={{ gap: 8 }}>
            <Row style={st.mode}>
              {[false, true].map((mark) => {
                const selected = q.marking === mark,
                  label = mark ? "Mark" : "Place",
                  color = selected ? c.ink : c.white;
                return (
                  <Pressable
                    key={label}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    accessibilityLabel={label}
                    onPress={() =>
                      act(() => {
                        q.marking = mark;
                        if (mark) q.hint = -1;
                        tell("");
                      })
                    }
                    style={[
                      st.choice,
                      { backgroundColor: selected ? c.lime : "transparent" },
                    ]}
                  >
                    {mark ? (
                      <X color={color} size={17} strokeWidth={3} />
                    ) : (
                      <Bell color={color} size={18} />
                    )}
                    <T z={width < 355 ? 13 : 15} color={color}>
                      {label}
                    </T>
                  </Pressable>
                );
              })}
            </Row>
            <B
              label="Undo"
              disabled={!q.history.length}
              icon={<Undo2 size={21} color={c.white} />}
              on={() =>
                act(() => {
                  undoRep(q);
                  tell("");
                })
              }
            />
            <B
              label={"Hint, " + q.hints + " left"}
              disabled={!q.hints || q.hint >= 0}
              icon={<Lightbulb size={19} color={c.lime} />}
              title={String(q.hints)}
              on={() =>
                act(() => {
                  hintRep(q);
                  tell("");
                })
              }
            />
          </Row>
          <T
            z={width < 355 ? 12 : 14}
            style={styles.center}
            accessibilityLiveRegion="polite"
            color={q.hint >= 0 ? c.lime : message ? c.orange : c.muted}
          >
            {guide}
          </T>
        </>
      )}
    </View>
  );
}
const st = StyleSheet.create({
  tile: { flex: 1, alignItems: "center", justifyContent: "center" },
  mode: {
    flex: 1,
    padding: 4,
    gap: 2,
    borderRadius: 17,
    backgroundColor: c.card,
  },
  choice: {
    flex: 1,
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 5,
    borderRadius: 13,
  },
});
