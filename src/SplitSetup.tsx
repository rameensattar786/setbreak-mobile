import React, { useState } from "react";
import { Pressable, View, StyleSheet } from "react-native";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Plus,
  Dumbbell,
  ListPlus,
  Play,
} from "lucide-react-native";
import { B, Field, Hint, Row, T, Tag, c, styles, Rise } from "./ui";
import { days, type Day } from "./workout";
import { splits, makePlan } from "./plans";

type Mode = "Recommended" | "Build my own" | "Start blank";
const options = [
  {
    name: "Recommended",
    icon: Dumbbell,
    detail: "Start with suggested exercises. Edit any day.",
  },
  {
    name: "Build my own",
    icon: ListPlus,
    detail: "Pick exercises for each training day now.",
  },
  {
    name: "Start blank",
    icon: Play,
    detail: "Add exercises as you train. Save them for next week.",
  },
] as const;
export function SplitSetup({
  today,
  replace,
  onDone,
  onCancel,
  top,
}: {
  today: number;
  replace: boolean;
  onDone: (plan: Day[], build: boolean) => void;
  onCancel: () => void;
  top: () => void;
}) {
  const [choice, choose] = useState<number>(),
    [mode, setMode] = useState<Mode>("Recommended");
  const [custom, setCustom] = useState<(string | null)[]>(() =>
    days.map((_, i) => (i === today ? "" : null)),
  );
  const setDay = (index: number, value: string | null) =>
    setCustom((old) => old.map((x, i) => (i === index ? value : x)));
  if (choice === undefined)
    return (
      <Rise style={sheet.stack}>
        <Tag>SETBREAK / 01 OF 02</Tag>
        <T z={34}>Choose a split</T>
        <Hint>Pick a weekly routine. You can change it anytime.</Hint>
        {splits.map(({ name, week }, i) => {
          const count = week.filter(Boolean).length;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={name + ", " + count + " days a week"}
              key={name}
              onPress={() => {
                choose(i);
                setMode("Recommended");
                top();
              }}
              style={({ pressed }) => [
                sheet.choice,
                { opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <View style={styles.flex}>
                <T z={17}>{name}</T>
                <Row style={{ gap: 10 }}>
                  <Hint>{count} days a week</Hint>
                  <Row style={{ gap: 3 }}>
                    {week.map((title, i) => (
                      <View
                        key={i}
                        style={{
                          borderRadius: 3,
                          height: 6,
                          width: 10,
                          backgroundColor: title ? c.lime : c.line,
                        }}
                      />
                    ))}
                  </Row>
                </Row>
              </View>
              <ChevronRight color={c.muted} size={20} />
            </Pressable>
          );
        })}
        <B
          title="Custom split"
          kind="lime"
          icon={<Plus size={20} color={c.ink} />}
          on={() => {
            choose(-1);
            setMode("Build my own");
            top();
          }}
        />
        <B
          title={replace ? "Cancel" : "Set up later"}
          kind="plain"
          on={onCancel}
        />
      </Rise>
    );
  const own = choice === -1;
  const week = own
    ? custom.map((x) => (x === null ? "" : x.trim() || "Workout"))
    : splits[choice].week;
  const suggestions = makePlan(week, true);
  const canSuggest = suggestions.some((d) => d.lifts.length);
  const current = mode === "Recommended" && !canSuggest ? "Build my own" : mode;
  const selected = week.filter(Boolean).length;
  return (
    <Rise style={sheet.stack}>
      <Row style={styles.between}>
        <B
          kind="card"
          label="Back to splits"
          icon={<ChevronLeft color={c.white} size={22} />}
          on={() => {
            choose(undefined);
            top();
          }}
        />
        <Tag>02 OF 02</Tag>
      </Row>
      <T z={28}>{own ? "Custom split" : splits[choice].name}</T>
      {own ? (
        <>
          <Hint>
            Choose training days. Name each one for the muscles you train, like
            Chest or Upper.
          </Hint>
          <Row style={{ gap: 5 }}>
            {days.map((day, i) => {
              const active = custom[i] !== null;
              return (
                <Pressable
                  key={day}
                  accessibilityRole="button"
                  accessibilityLabel={day}
                  accessibilityState={{ selected: active }}
                  style={[
                    styles.flex,
                    sheet.day,
                    {
                      minHeight: 46,
                      backgroundColor: active ? c.lime : c.tile,
                    },
                  ]}
                  onPress={() => setDay(i, active ? null : "")}
                >
                  <T color={active ? c.ink : c.white}>{day.slice(0, 2)}</T>
                </Pressable>
              );
            })}
          </Row>
          {custom.map(
            (name, i) =>
              name !== null && (
                <Row key={days[i]}>
                  <T style={{ width: 46 }}>{days[i].slice(0, 3)}</T>
                  <Field
                    accessibilityLabel={days[i] + " workout"}
                    placeholder="Workout name"
                    value={name}
                    maxLength={50}
                    onChangeText={(v) => setDay(i, v)}
                    style={styles.flex}
                  />
                </Row>
              ),
          )}
        </>
      ) : (
        <Row style={{ gap: 5 }}>
          {week.map((name, i) => (
            <View
              key={i}
              style={[
                styles.flex,
                sheet.day,
                { backgroundColor: name ? c.deep : c.card },
              ]}
            >
              <T z={13} color={name ? c.lime : c.muted}>
                {days[i].slice(0, 2)}
              </T>
            </View>
          ))}
        </Row>
      )}
      <Tag>EXERCISES</Tag>
      {options.map(({ name, detail, icon: Icon }) => {
        if (name === "Recommended" && !canSuggest) return null;
        const active = current === name;
        return (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={name}
            accessibilityState={{ selected: active }}
            key={name}
            onPress={() => setMode(name)}
            style={[
              sheet.choice,
              {
                backgroundColor: active ? c.deep : c.card,
                borderColor: active ? c.lime : "transparent",
                borderWidth: 1,
              },
            ]}
          >
            <Icon size={21} color={active ? c.lime : c.muted} />
            <View style={styles.flex}>
              <T z={16}>{name}</T>
              <T z={13} color={active ? c.white : c.muted}>
                {detail}
              </T>
            </View>
            {active && <Check size={18} color={c.lime} />}
          </Pressable>
        );
      })}
      <Tag>
        YOUR WEEK · {selected} {selected === 1 ? "DAY" : "DAYS"}
      </Tag>
      {suggestions.map(
        (day, i) =>
          day.training &&
          week.indexOf(week[i]) === i && (
            <Row key={i} style={{ alignItems: "flex-start" }}>
              <T z={13} color={c.muted} style={{ width: 62 }}>
                {days
                  .filter((_, n) => week[n] === week[i])
                  .map((d) => d.slice(0, 3))
                  .join(" · ")}
              </T>
              <View style={styles.flex}>
                <T>{day.title}</T>
                {current === "Recommended" && (
                  <Hint>
                    {day.lifts.map((l) => l.name).join(" · ") ||
                      "Add exercises yourself"}
                  </Hint>
                )}
              </View>
            </Row>
          ),
      )}
      {replace && (
        <Hint>
          This replaces the weekly plan. Saved workouts and past streak dates
          stay intact.
        </Hint>
      )}
      <B
        title={
          replace
            ? "Replace weekly plan"
            : current === "Build my own"
              ? "Choose exercises"
              : "Use this split"
        }
        disabled={!selected}
        kind="lime"
        on={() =>
          onDone(
            current === "Recommended" ? suggestions : makePlan(week, false),
            current === "Build my own",
          )
        }
      />
    </Rise>
  );
}
const sheet = StyleSheet.create({
  stack: { gap: 11 },
  choice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 18,
    backgroundColor: c.card,
    paddingHorizontal: 16,
    paddingVertical: 13,
    minHeight: 64,
  },
  day: { alignItems: "center", borderRadius: 13, paddingVertical: 12 },
});
