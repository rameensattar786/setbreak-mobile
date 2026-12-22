import React, { useEffect } from "react";
import { Pressable, View, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Delete, Lightbulb } from "lucide-react-native";
import { useViewport } from "./viewport";
import { B, T, Tag, Row, styles, c, Rise } from "./ui";
import { marks, targets } from "./puzzles";
import { nextWord } from "./letters";
import type { Play } from "./games";
import words from "./dictionary.json";
const valid = new Set(words.toUpperCase().split(" ").concat(targets));

const rows = "QWERTYUIOP ASDFGHJKL ZXCVBNM"
  .split(" ")
  .map((line, i) => (i === 2 ? ["Enter", ...line, "⌫"] : [...line]));
const symbols = ["", "–", "↔", "✓"];
const meanings = ["", "absent", "misplaced", "correct"];
const fills = [c.tile, "#282e37", "#ffc36c", "#81e5b1"];
export function LetterLift({
  p,
  act,
  endRest,
}: {
  p: Play;
  act: (fn: () => void) => void;
  endRest: () => void;
}) {
  const { width, height } = useViewport(),
    insets = useSafeAreaInsets();
  const available = height - insets.top - insets.bottom;
  const compact = available < 690;
  const tiny = available < 580;
  const gap = tiny ? 2 : compact ? 4 : 6;
  const keyHeight = compact ? 44 : 50;
  const size = Math.floor(
    Math.max(
      tiny ? 26 : 28,
      Math.min(
        61,
        (width - 54 - 4 * gap) / 5,
        (available - (compact ? 256 : 276) - 3 * keyHeight - 7 * gap) / 6,
      ),
    ),
  );
  const q = p.q,
    remaining = p.wordsLeft!,
    word = remaining[0],
    done = q.won || q.guesses.length === 6;
  const used: Record<string, number> = {};
  const grades = q.guesses.map((guess) =>
    marks(word, guess).map((m, i) => {
      const grade = symbols.indexOf(m);
      used[guess[i]] = Math.max(grade, used[guess[i]] ?? 0);
      return grade;
    }),
  );
  function key(k: string) {
    act(() => {
      if (p.q !== q || q.won || q.guesses.length === 6) return;
      if (k === "Enter") {
        if (q.input.length < 5) {
          q.feedback = "Enter all five letters.";
          return;
        }
        if (!valid.has(q.input)) {
          q.feedback = "Try a different five-letter word.";
          return;
        }
        q.guesses.push(q.input);
        q.won = q.input === word;
        q.input = "";
        if (q.won) {
          const gain = 8 - q.guesses.length - (q.hint ? 1 : 0);
          p.score += gain;
          q.feedback = "Solved  ·  +" + gain;
        } else if (q.guesses.length === 6)
          q.feedback = "The word was " + word + ".";
      } else {
        q.feedback = "";
        q.input = k === "⌫" ? q.input.slice(0, -1) : (q.input + k).slice(0, 5);
      }
    });
  }

  useEffect(() => {
    if (typeof document === "undefined" || done) return;
    function type(e: KeyboardEvent) {
      if (e.altKey || e.metaKey || e.ctrlKey || e.isComposing) return;
      const k = e.key;
      if (
        k === "Enter" &&
        document.activeElement?.closest('[role="button"]') &&
        !document.activeElement.closest('[data-testid="letter-keys"]')
      )
        return;
      if (!/^[a-z]$/i.test(k) && k !== "Backspace" && k !== "Enter") return;
      e.preventDefault();
      if (!e.repeat || k === "Backspace")
        key(k === "Backspace" ? "⌫" : k.length === 1 ? k.toUpperCase() : k);
    }
    document.addEventListener("keydown", type);
    return () => document.removeEventListener("keydown", type);
  });
  return (
    <View style={{ gap: tiny ? 3 : compact ? 6 : 12 }}>
      <Row style={styles.between}>
        <View style={styles.flex}>
          <Tag>
            {width >= 350 ? "WORD " : ""}
            {targets.length - remaining.length + 1}/{targets.length} · {p.score}{" "}
            PTS
          </Tag>
          <T z={26}>Letter Lift</T>
        </View>
        <B title="End rest" on={endRest} />
      </Row>
      <View style={{ alignItems: "center", gap }}>
        {Array.from({ length: 6 }, (_, i) => {
          const active = !done && i === q.guesses.length;
          const letters = q.guesses[i] ?? (active ? q.input : "");
          return (
            <Row key={i} style={{ gap }}>
              {Array.from({ length: 5 }, (_, j) => {
                const grade = grades[i]?.[j] ?? 0;
                const letter = letters[j] ?? "";
                return (
                  <View
                    key={j}
                    accessible={!!letter}
                    accessibilityLabel={letter + " " + meanings[grade]}
                    style={[
                      st.tile,
                      {
                        width: size,
                        height: size,
                        backgroundColor: grade
                          ? fills[grade]
                          : active
                            ? c.card
                            : "#13161c",
                        borderColor: grade
                          ? "transparent"
                          : active && j === q.input.length
                            ? c.lime
                            : letter
                              ? "#8792a4"
                              : active
                                ? "#515966"
                                : "#242934",
                      },
                    ]}
                  >
                    {!!letter && (
                      <T
                        z={Math.min(28, Math.floor(size * 0.53))}
                        maxFontSizeMultiplier={1.1}
                        color={grade >= 2 ? c.ink : c.white}
                      >
                        {letter}
                      </T>
                    )}
                    {!!grade && (
                      <T
                        z={size < 40 ? 9 : 11}
                        maxFontSizeMultiplier={1}
                        style={st.mark}
                        color={grade >= 2 ? c.ink : c.muted}
                      >
                        {symbols[grade]}
                      </T>
                    )}
                  </View>
                );
              })}
            </Row>
          );
        })}
      </View>
      {done ? (
        <Rise style={{ gap: 12, paddingTop: 8 }}>
          <T z={20} style={styles.center} accessibilityLiveRegion="polite">
            {q.feedback}
          </T>
          <B
            title={remaining.length === 1 ? "Shuffle all words" : "Next round"}
            kind="lime"
            on={() => act(() => nextWord(p, word))}
          />
        </Rise>
      ) : (
        <>
          <Row
            style={{ justifyContent: "center", minHeight: compact ? 31 : 40 }}
          >
            <T
              accessibilityLiveRegion="polite"
              color={q.feedback ? c.orange : c.muted}
              z={13}
            >
              {q.feedback ||
                (q.hint
                  ? "Starts with " + word[0]
                  : q.guesses.length === 0
                    ? "Guess the five-letter word in six tries."
                    : width < 355
                      ? "✓ Exact   ↔ Moved   – Out"
                      : "✓ Exact    ↔ Misplaced    – Absent")}
            </T>
            {q.guesses.length >= 2 && !q.hint && !q.feedback && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Reveal first letter for one point"
                hitSlop={6}
                style={st.hint}
                onPress={() => act(() => (q.hint = true))}
              >
                <Lightbulb color={c.lime} size={15} />
                <T z={13} color={c.lime}>
                  Hint −1
                </T>
              </Pressable>
            )}
          </Row>
          <View testID="letter-keys" style={{ gap }}>
            {rows.map((row, i) => (
              <Row
                key={i}
                style={{
                  gap: 4,
                  marginHorizontal:
                    i === 1 ? (width - 36) / (rows[0].length * 2) : 0,
                }}
              >
                {row.map((k) => {
                  const grade = used[k] ?? 0,
                    submit = k === "Enter";
                  return (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={k === "⌫" ? "Delete" : k}
                      accessibilityHint={meanings[grade]}
                      key={k}
                      onPress={() => key(k)}
                      style={({ pressed }) => [
                        st.key,
                        {
                          height: keyHeight,
                          flex: submit ? 1.8 : k === "⌫" ? 1.45 : 1,
                          opacity: pressed ? 0.6 : 1,
                          backgroundColor: submit
                            ? c.lime
                            : grade === 1
                              ? "#171a20"
                              : grade
                                ? fills[grade]
                                : "#353c48",
                        },
                      ]}
                    >
                      {k === "⌫" ? (
                        <Delete color={c.white} size={20} />
                      ) : (
                        <T
                          maxFontSizeMultiplier={1.1}
                          color={
                            submit || grade >= 2
                              ? c.ink
                              : grade === 1
                                ? "#8993a1"
                                : c.white
                          }
                          z={submit ? 13 : 17}
                        >
                          {k}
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
  tile: {
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9,
    borderWidth: 1.5,
  },
  mark: { position: "absolute", bottom: 0, right: 2, fontWeight: "bold" },
  key: { alignItems: "center", justifyContent: "center", borderRadius: 7 },
  hint: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    padding: 6,
    borderRadius: 9,
    backgroundColor: c.card,
  },
});
