import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ArrowRight, Check, X } from "lucide-react-native";
import { B, T, Row, Tag, Rise, c, styles } from "./ui";
import { useViewport } from "./viewport";
import { TriviaScene } from "./TriviaScene";
import type { Play } from "./games";
import { questions } from "./questions";
import { answerTrivia, nextTrivia } from "./trivia";

const keys = ["#67e5dc", "#ffc65d", "#bdacff"];

export function TriviaGame({
  p,
  act,
  endRest,
}: {
  p: Play;
  act: (fn: () => void) => void;
  endRest: () => void;
}) {
  const { width, height } = useViewport();
  const insets = useSafeAreaInsets();
  const available = height - insets.top - insets.bottom;
  const tiny = available < 625,
    compact = available < 745;
  const gap = tiny ? 5 : compact ? 7 : 11;
  const scene = Math.min(
    246,
    (width - 36) * 0.7,
    Math.max(76, available - (tiny ? 492 : compact ? 531 : 613)),
  );
  const { deck, at, picked, order } = p.trivia!;
  const id = deck[at];
  const [topic, prompt, correct, b, d, why] = questions[id];
  const answers = [correct, b, d];
  const over = picked !== undefined,
    right = picked === 0;
  const last = at === deck.length - 1;
  const rowHeight = tiny ? 46 : compact ? 52 : 62;
  return (
    <View style={{ gap }}>
      <Row style={styles.between}>
        <View style={styles.flex}>
          <Tag>
            {last && over
              ? "DECK COMPLETE"
              : (width < 350 ? "Q " : "QUESTION ") +
                (at + 1) +
                "/" +
                deck.length}{" "}
            · {p.score} {p.score === 1 ? "PT" : "PTS"}
          </Tag>
          <T z={width < 360 ? 21 : 25}>Fitness Trivia</T>
        </View>
        <B title="End rest" on={endRest} />
      </Row>
      <Rise key={id} style={{ gap }}>
        <View style={st.card}>
          <TriviaScene height={scene} topic={topic} picked={picked} />
          <View
            style={[
              st.caption,
              { paddingVertical: tiny ? 6 : compact ? 10 : 15 },
            ]}
          >
            <T color="#0b655b" style={st.topic} z={12}>
              {topic.toUpperCase()}
            </T>
            <T
              testID="trivia-prompt"
              accessibilityRole="header"
              style={st.question}
              color="#192535"
              z={
                tiny || width < 350
                  ? 17
                  : compact || prompt.length > 55
                    ? 19
                    : 22
              }
            >
              {prompt}
            </T>
          </View>
        </View>
        {!over ? (
          order.map((choice, i) => (
            <Pressable
              testID={"answer-" + i}
              accessibilityRole="button"
              accessibilityLabel={answers[choice]}
              key={choice}
              onPress={() => act(() => answerTrivia(p, id, choice))}
              style={({ pressed }) => [
                st.answer,
                {
                  minHeight: rowHeight,
                  transform: [{ scale: pressed ? 0.98 : 1 }],
                  backgroundColor: pressed ? c.line : c.tile,
                },
              ]}
            >
              <View
                style={[
                  st.key,
                  {
                    backgroundColor: keys[i],
                    width: tiny ? 30 : 36,
                    height: tiny ? 30 : 36,
                  },
                ]}
              >
                <T color={c.ink} z={17}>
                  {"ABC"[i]}
                </T>
              </View>
              <T style={styles.flex} z={compact || width < 360 ? 15 : 17}>
                {answers[choice]}
              </T>
            </Pressable>
          ))
        ) : (
          <Rise style={{ gap, minHeight: rowHeight * 3 + gap * 2 }}>
            <View
              accessibilityLiveRegion="polite"
              testID="trivia-feedback"
              style={[
                st.result,
                {
                  paddingVertical: tiny ? 4 : compact ? 6 : 12,
                  gap: tiny ? 1 : 3,
                },
              ]}
            >
              <Row style={{ gap: 5 }}>
                {right ? (
                  <Check size={17} strokeWidth={3} color={c.lime} />
                ) : (
                  <X size={17} strokeWidth={3} color={c.orange} />
                )}
                <T z={13} style={styles.flex} color={right ? c.lime : c.orange}>
                  {right ? "Correct! +1 pt" : "Your pick · " + answers[picked]}
                </T>
              </Row>
              <T z={tiny ? 16 : compact ? 18 : 21}>{correct}</T>
              <T color="#c7d0dd" z={compact ? 13 : 15}>
                {why}
              </T>
            </View>
            <B
              kind="lime"
              title={last ? "Shuffle all questions" : "Next question"}
              icon={<ArrowRight size={19} color={c.ink} />}
              on={() => act(() => nextTrivia(p, id))}
            />
          </Rise>
        )}
      </Rise>
    </View>
  );
}
const st = StyleSheet.create({
  card: {
    overflow: "hidden",
    backgroundColor: "#fff4d8",
    borderRadius: 22,
    borderBottomColor: "#e6c686",
    borderBottomWidth: 5,
  },
  caption: {
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 13,
    borderTopColor: "#13223b",
    borderTopWidth: 3,
  },
  question: {
    fontFamily: "Manrope_800ExtraBold",
    letterSpacing: -0.45,
    textAlign: "center",
  },
  topic: { letterSpacing: 1.6, fontFamily: "Manrope_800ExtraBold" },
  answer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 5,
    gap: 14,
    borderRadius: 16,
    borderBottomColor: "#171b23",
    borderBottomWidth: 4,
  },
  key: { borderRadius: 10, justifyContent: "center", alignItems: "center" },
  result: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 15,
    borderRadius: 16,
    backgroundColor: c.card,
  },
});
