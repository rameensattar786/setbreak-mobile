import React, { useEffect } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Check, Delete } from "lucide-react-native";
import { B, T, Row, Tag, c, styles, Rise } from "./ui";
import { useViewport } from "./viewport";
import { Barbell } from "./Barbell";
import { difficulties, firstLoad, plateKey, weight } from "./plates";
import { retry, type Play } from "./games";

const keys = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
  ["Delete", "0", "Check"],
];
const shortKeys = [
  ["1", "2", "3", "4", "5", "Delete"],
  ["6", "7", "8", "9", "0", "Check"],
];

export function PlateMath({
  p,
  act,
  endRest,
}: {
  p: Play;
  act: (fn: () => void) => void;
  endRest: () => void;
}) {
  const { width, height } = useViewport();
  const insets = useSafeAreaInsets(),
    room = height - insets.top - insets.bottom;
  const tiny = room < 655,
    compact = room < 735;
  const gap = tiny ? 5 : compact ? 7 : 13,
    keyGap = compact ? 5 : 8;
  const keyHeight = compact ? 44 : Math.min(56, Math.floor(room * 0.066));
  const rows = tiny ? shortKeys : keys;
  const padHeight = rows.length * keyHeight + (rows.length - 1) * keyGap;
  const artHeight = Math.max(
    130,
    Math.min(
      Math.round((Math.min(width, 560) - 36) * 0.62),
      room - padHeight - gap * 3 - (compact ? 285 : 310),
    ),
  );
  const load = p.load ?? firstLoad,
    { plates, bar } = load,
    { side, total } = weight(load);
  const { q } = p,
    done = !!q.feedback;
  const enter = (key: string) => act(() => plateKey(p, key));

  useEffect(() => {
    if (typeof document === "undefined") return;
    function type(e: KeyboardEvent) {
      if (e.metaKey || e.altKey || e.ctrlKey || e.isComposing) return;
      const k = e.key;
      if (
        k === "Enter" &&
        document.activeElement?.closest('[role="button"]') &&
        !document.activeElement.closest('[data-testid="plate-keys"]')
      )
        return;
      if (!/^[0-9]$/.test(k) && k !== "Backspace" && k !== "Enter") return;
      e.preventDefault();
      if (e.repeat && k !== "Backspace") return;
      if (done && k !== "Enter") return;
      enter(
        k === "Enter"
          ? done
            ? "Next"
            : "Check"
          : k === "Backspace"
            ? "Delete"
            : k,
      );
    }
    document.addEventListener("keydown", type);
    return () => document.removeEventListener("keydown", type);
  });
  const sum =
    plates.length > 1
      ? plates.join(width < 375 && plates.length > 4 ? "+" : " + ") + " = "
      : "";
  return (
    <View style={{ gap }}>
      <Row style={styles.between}>
        <View style={styles.flex}>
          <Tag>
            ROUND {q.round + 1} ·{" "}
            {difficulties[plates.length - 1].toUpperCase()}
          </Tag>
          <T z={26}>Plate Math</T>
        </View>
        <B title="End rest" on={endRest} />
      </Row>
      <Rise key={q.round} style={st.card}>
        <View
          testID="loaded-bar"
          accessible
          accessibilityLabel={
            bar +
            " lb bar. Plates on each side in pounds: " +
            plates.join(", ") +
            ". Both sides match."
          }
        >
          <Barbell plates={plates} height={artHeight} />
        </View>
        <Row
          style={[
            styles.between,
            st.caption,
            {
              minHeight: compact ? 37 : 46,
              backgroundColor: bar === 45 ? "#bcf4dc" : "#ffcf86",
            },
          ]}
        >
          <T color={c.ink} z={width < 360 ? 16 : 18}>
            {bar} lb bar
          </T>
          <T z={width < 360 ? 12 : 14} color="#163936">
            Same plates on both sides
          </T>
        </Row>
      </Rise>
      {done ? (
        <Rise style={{ gap }} accessibilityLiveRegion="polite">
          <Row style={styles.between}>
            <View>
              <T z={compact ? 18 : 22} color={q.won ? c.lime : c.orange}>
                {q.feedback}
              </T>
              <T color={c.muted} z={13}>
                {q.won
                  ? "+10 pts · " + p.score + " total"
                  : "You entered " + q.input + " lb"}
              </T>
            </View>
            <T z={compact ? 25 : 31}>{total} lb</T>
          </Row>
          {tiny ? (
            <View style={{ alignItems: "center" }}>
              <T z={width < 365 ? 12 : 14} color={c.muted}>
                {sum}
                {side} lb per side
              </T>
              <T z={15} color={c.lime}>
                {side} × 2 + {bar} = {total} lb
              </T>
            </View>
          ) : (
            <View
              style={[
                styles.card,
                { gap: compact ? 4 : 10, padding: compact ? 10 : 16 },
              ]}
            >
              <Row style={styles.between}>
                <T color={c.muted} z={13}>
                  One side
                </T>
                <T
                  z={width < 365 ? 12 : 14}
                  style={{ flexShrink: 1, textAlign: "right" }}
                >
                  {sum}
                  {side} lb
                </T>
              </Row>
              <Row style={styles.between}>
                <T color={c.muted} z={13}>
                  Both sides
                </T>
                <T z={14}>
                  {side} × 2 = {side * 2} lb
                </T>
              </Row>
              <Row style={styles.between}>
                <T color={c.muted} z={13}>
                  With the bar
                </T>
                <T z={15} color={c.lime}>
                  {side * 2} + {bar} = {total} lb
                </T>
              </Row>
            </View>
          )}
          <Row>
            {plates.length > 1 && (
              <B
                title="Start over"
                on={() => act(() => retry(p, "Plate Math"))}
              />
            )}
            <B title="Next round" kind="lime" flex on={() => enter("Next")} />
          </Row>
        </Rise>
      ) : (
        <>
          <Row style={styles.between}>
            <View>
              <T z={compact ? 18 : 21}>Total weight?</T>
              <T color={c.muted} z={13}>
                Both sides + the bar
              </T>
            </View>
            <Row
              style={[
                st.answer,
                {
                  minHeight: compact ? 44 : 56,
                  minWidth: width < 360 ? 110 : 132,
                },
              ]}
            >
              <T
                testID="plate-input"
                z={compact ? 24 : 29}
                color={c.lime}
                accessibilityLiveRegion="polite"
              >
                {q.input || "—"}
              </T>
              <T color={c.muted} z={17}>
                lb
              </T>
            </Row>
          </Row>
          <View testID="plate-keys" style={{ gap: keyGap }}>
            {rows.map((row, i) => (
              <Row key={i} style={{ gap: keyGap }}>
                {row.map((key) => {
                  const submit = key === "Check",
                    remove = key === "Delete",
                    empty = !q.input && (submit || remove);
                  return (
                    <Pressable
                      key={key}
                      accessibilityRole="button"
                      accessibilityLabel={key}
                      disabled={empty}
                      onPress={() => enter(key)}
                      style={({ pressed }) => [
                        st.key,
                        {
                          height: keyHeight,
                          borderRadius: tiny ? 12 : 15,
                          backgroundColor: submit ? c.lime : c.tile,
                          opacity: pressed ? 0.68 : empty ? 0.52 : 1,
                          transform: [{ scale: pressed ? 0.96 : 1 }],
                        },
                      ]}
                    >
                      {remove ? (
                        <Delete size={22} color={c.white} />
                      ) : submit && tiny ? (
                        <Check size={22} color={c.ink} />
                      ) : (
                        <T
                          color={submit ? c.ink : c.white}
                          z={submit ? 17 : 22}
                        >
                          {key}
                        </T>
                      )}
                    </Pressable>
                  );
                })}
              </Row>
            ))}
          </View>
        </>
      )}
    </View>
  );
}
const st = StyleSheet.create({
  card: { overflow: "hidden", borderRadius: 21, backgroundColor: "#205663" },
  caption: { paddingHorizontal: 14 },
  answer: {
    backgroundColor: c.card,
    borderRadius: 15,
    justifyContent: "flex-end",
    paddingHorizontal: 16,
  },
  key: { flex: 1, justifyContent: "center", alignItems: "center" },
});
