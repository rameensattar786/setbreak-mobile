import React from "react";
import { Keyboard, Pressable, View, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Check, RotateCcw } from "lucide-react-native";
import { B, T, Row, Tag, Field, c, styles, Rise } from "./ui";
import { useViewport } from "./viewport";
import { FoodScene, foodSurface } from "./FoodArt";
import {
  foodModes,
  foodCount,
  menuComplete,
  currentFood,
  menuFor,
  setEstimate,
  checkEstimate,
  nextFood,
} from "./foods";
import type { Play } from "./games";
import { closeness } from "./puzzles";

export function CalorieGame({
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
  const tiny = available < 620,
    compact = available < 745;
  const gap = tiny ? 4 : compact ? 7 : 12;
  const artHeight = Math.max(
    86,
    Math.min(268, available - (tiny ? 485 : compact ? 498 : 565)),
  );
  const { q } = p,
    menu = menuFor(p),
    { mode, homeLeft, fastLeft } = menu,
    { food, restaurant } = currentFood(p);
  const reveal = !!q.feedback,
    guess = Number(q.input),
    difference = guess - food.kcal;
  const source = restaurant
    ? food.source + " · US menu"
    : food.source === "Jif"
      ? "Jif · US label"
      : food.source + " · Estimate";
  function adjust(step: number) {
    Keyboard.dismiss();
    act(() =>
      setEstimate(p, String(Math.min(9999, Math.max(0, guess + step)))),
    );
  }
  function submit() {
    Keyboard.dismiss();
    act(() => checkEstimate(p));
  }
  return (
    <View style={{ gap }}>
      <Row style={styles.between}>
        <View style={styles.flex}>
          <Tag>
            FOOD{" "}
            {foodCount -
              homeLeft.length -
              fastLeft.length +
              (menu.legacy ? 0 : 1)}
            /{foodCount} · {p.score} PTS
          </Tag>
          <T
            z={width < 360 ? 18 : width < 390 ? 21 : 24}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            Guess the Calories
          </T>
        </View>
        <B title="End rest" on={endRest} />
      </Row>
      <Row style={st.modes}>
        {foodModes.map((m) => {
          const done = menuComplete(menu, m);
          return (
            <Pressable
              key={m}
              accessibilityRole="button"
              accessibilityLabel={done ? m + ", complete" : m}
              accessibilityState={{ selected: m === mode, disabled: done }}
              disabled={done}
              onPress={() => {
                if (m === mode) return;
                Keyboard.dismiss();
                act(() => nextFood(p, m));
              }}
              style={({ pressed }) => [
                st.mode,
                {
                  backgroundColor: m === mode ? c.tile : "transparent",
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              <T z={14} color={m === mode ? c.lime : c.muted}>
                {m}
              </T>
              {done && <Check size={14} color={c.lime} strokeWidth={3} />}
            </Pressable>
          );
        })}
      </Row>
      <Rise
        key={food.name + food.source}
        style={[
          st.scene,
          {
            paddingVertical: tiny ? 6 : compact ? 12 : 20,
            gap: compact ? 4 : 0,
          },
        ]}
      >
        <T z={12} color={c.lime} style={st.source}>
          {source.toUpperCase()}
        </T>
        <FoodScene height={artHeight} kind={food.art} />
        <View style={st.caption}>
          <T
            style={styles.center}
            z={
              food.name.length > 22
                ? width < 360
                  ? 17
                  : 21
                : width < 360 || tiny
                  ? 20
                  : compact
                    ? 23
                    : 26
            }
          >
            {food.name}
          </T>
          <T
            color={c.muted}
            z={
              food.serving.length > 30
                ? width < 360
                  ? 13
                  : 14
                : width < 360
                  ? 14
                  : 16
            }
            style={styles.center}
          >
            {food.serving}
          </T>
        </View>
      </Rise>
      {reveal ? (
        <>
          <Rise
            accessibilityLiveRegion="polite"
            style={[st.result, { minHeight: compact ? 52 : 72 }]}
          >
            <Row style={styles.between}>
              <T z={compact ? 19 : 23}>{food.kcal} kcal</T>
              <T z={18} color={c.lime}>
                +{closeness(guess, food.kcal)} pts
              </T>
            </Row>
            <T z={13} color={c.muted}>
              {difference === 0
                ? "Exact match!"
                : "You guessed " +
                  guess +
                  " · " +
                  Math.abs(difference) +
                  " kcal too " +
                  (difference < 0 ? "low" : "high")}
            </T>
          </Rise>
          <Row>
            <B
              kind="card"
              icon={<RotateCcw size={19} color={c.muted} />}
              title="Reset score"
              on={() =>
                act(() => {
                  nextFood(p);
                  p.score = 0;
                  p.q.round = 0;
                })
              }
            />
            <B
              flex
              kind="lime"
              title="Next round"
              on={() => act(() => nextFood(p))}
            />
          </Row>
        </>
      ) : (
        <>
          <Row>
            <B
              title="−50"
              label="Subtract 50 calories"
              disabled={!guess}
              on={() => adjust(-50)}
            />
            <Row style={[st.entry, { minHeight: compact ? 52 : 72 }]}>
              <Field
                accessibilityLabel="Calorie estimate"
                style={[st.field, { fontSize: compact ? 21 : 26 }]}
                placeholder="Guess"
                keyboardType="number-pad"
                inputMode="numeric"
                value={q.input}
                selectTextOnFocus
                onChangeText={(value) => act(() => setEstimate(p, value))}
                onSubmitEditing={submit}
              />
              <T color={c.muted}>kcal</T>
            </Row>
            <B
              title="+50"
              label="Add 50 calories"
              on={() => adjust(50)}
              disabled={guess === 9999}
            />
          </Row>
          <B
            title="Check estimate"
            kind="lime"
            disabled={!q.input}
            on={submit}
          />
        </>
      )}
    </View>
  );
}
const st = StyleSheet.create({
  modes: { backgroundColor: c.card, padding: 3, borderRadius: 16, gap: 2 },
  mode: {
    flex: 1,
    flexDirection: "row",
    gap: 3,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
    borderRadius: 13,
  },
  scene: {
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: foodSurface,
    borderColor: c.tile,
    borderWidth: 1,
  },
  caption: {
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 8,
  },
  source: { letterSpacing: 1.2, textAlign: "center" },
  entry: {
    flex: 1,
    backgroundColor: c.tile,
    borderRadius: 16,
    paddingRight: 14,
    gap: 0,
  },
  field: {
    flex: 1,
    textAlign: "center",
    fontFamily: "Manrope_800ExtraBold",
    minWidth: 0,
    paddingHorizontal: 3,
  },
  result: {
    backgroundColor: c.card,
    borderRadius: 16,
    paddingHorizontal: 15,
    paddingVertical: 5,
    justifyContent: "center",
  },
});
