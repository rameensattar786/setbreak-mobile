import { Platform, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { bodyFront } from "react-native-body-highlighter/dist/assets/bodyFront";
import { bodyBack } from "react-native-body-highlighter/dist/assets/bodyBack";
import {
  foods,
  muscles,
  quiz,
  closeness,
  sequence,
  rotate,
  puzzle,
} from "./puzzles";
import { type Game, type Play } from "./games";
import { B, Field, T, Hint, Tag, c, styles } from "./ui";
export function Challenges({
  p,
  g,
  act,
}: {
  p: Play;
  g: Game;
  act: (fn: () => void) => void;
}) {
  const q = p.q,
    i = q.round,
    seq = sequence(i),
    [prompt, answer, b, d, reason, src] = quiz[i % quiz.length],
    food = foods[i % foods.length],
    muscle = muscles[i % muscles.length];
  function award(points: number, detail: string) {
    act(() => {
      if (q.feedback) return;
      q.feedback = (points ? "+" + points + "   ·   " : "") + detail;
      p.score += points;
    });
  }
  const over = !!q.feedback;
  return (
    <View style={{ gap: 10 }}>
      <Tag>
        {p.score} PTS / ROUND {i + 1}
      </Tag>
      {g === "Number Sequence" && (
        <>
          <Hint>Find the missing number.</Hint>
          <View style={styles.card}>
            <T z={22}>{seq.question}</T>
          </View>
          {!over &&
            seq.options.map((n) => (
              <B
                key={n}
                title={String(n)}
                on={() =>
                  award(n === seq.answer ? 1 : 0, seq.answer + " · " + seq.rule)
                }
              />
            ))}
        </>
      )}
      {g === "Fitness Trivia" && (
        <>
          <Hint>
            Pick one answer · {i % quiz.length < 4 ? "Easy" : "Intermediate"}
          </Hint>
          <View style={styles.card}>
            <T z={21}>{prompt}</T>
          </View>
          {!over &&
            rotate([answer, b, d], i * 2 + 1).map((n) => (
              <B
                key={n}
                title={n}
                on={() =>
                  award(
                    n === answer ? 1 : 0,
                    answer + " · " + reason + " (" + src + ")",
                  )
                }
              />
            ))}
        </>
      )}
      {g === "Guess the Calories" && (
        <>
          <Hint>Estimate the calories in the edible serving.</Hint>
          <View style={[styles.card, { alignItems: "center" }]}>
            <T z={60}>{food[0]}</T>
            <T z={24}>{food[1]}</T>
            <Hint>
              Raw · {food[2]} · {food[3]} g
            </Hint>
          </View>
          {!over && (
            <>
              <Field
                accessibilityLabel="Calorie estimate"
                keyboardType="number-pad"
                placeholder="kcal"
                value={q.input}
                onChangeText={(v) =>
                  act(() => (q.input = v.replace(/\D/g, "").slice(0, 4)))
                }
              />
              <B
                kind="lime"
                title="Check estimate"
                disabled={!q.input}
                on={() =>
                  award(
                    closeness(+q.input, food[4]),
                    "FDA estimate " +
                      food[4] +
                      " kcal · off by " +
                      Math.abs(+q.input - food[4]),
                  )
                }
              />
            </>
          )}
        </>
      )}
      {g === "Muscle Anatomy" && (
        <>
          <T z={20}>Tap the {muscle[1].toLowerCase()}</T>
          <Hint>
            {muscle[2] === "front" ? "Front" : "Back"} view · Either side counts
          </Hint>
          <View style={{ alignItems: "center" }}>
            <Svg
              width={175}
              height={350}
              viewBox={(muscle[2] === "front" ? 0 : 724) + " 0 724 1448"}
            >
              {(muscle[2] === "front" ? bodyFront : bodyBack).flatMap((part) =>
                Object.values(part.path ?? {})
                  .flat()
                  .map((path, j) => (
                    <Path
                      key={part.slug! + j}
                      d={path}
                      stroke={c.ink}
                      strokeWidth={3}
                      fill={
                        over && muscle[0] === part.slug ? c.lime : "#909bad"
                      }
                      {...{
                        [Platform.OS === "web" ? "onClickCapture" : "onPress"]:
                          () =>
                            award(
                              muscle[0] === part.slug ? 1 : 0,
                              (muscle[0] === part.slug
                                ? "Correct · "
                                : "Highlighted · ") + muscle[1],
                            ),
                      }}
                    />
                  )),
              )}
            </Svg>
          </View>
        </>
      )}
      {over && (
        <View style={styles.card}>
          <T>{q.feedback}</T>
          <B
            title="Next round"
            kind="lime"
            on={() => act(() => (p.q = { ...puzzle(), round: i + 1 }))}
          />
        </View>
      )}
    </View>
  );
}
