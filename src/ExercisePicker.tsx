import React, { useState } from "react";
import { Pressable, View } from "react-native";
import { Check, Plus, Search, X } from "lucide-react-native";
import { B, Field, Hint, Row, T, Tag, c, styles } from "./ui";
import {
  cleanName,
  findExercises,
  focusGroups,
  groups,
  liftId,
  matchName,
  recommended,
  type Group,
} from "./plans";
import type { Lift, State } from "./workout";

export function ExercisePicker({
  s,
  title,
  lifts,
  active,
  add,
  top,
}: {
  s: State;
  title: string;
  lifts: Lift[];
  active: boolean;
  add: (name: string, remember: boolean) => void;
  top: () => void;
}) {
  const [query, setQuery] = useState(""),
    [group, choose] = useState<Group>();
  const [remember, setRemember] = useState(!!s.active?.buildDay);
  const planDay = active ? s.active?.planDay : undefined;
  const day = planDay === undefined ? undefined : s.plan[planDay];
  const muscles = focusGroups(title);
  const name = cleanName(query),
    match = matchName(s, name);
  const overview = !group && !name && muscles.length === groups.length;
  const sections = overview ? [] : findExercises(title, name, group);
  const filter = (muscle?: Group) => {
    choose(muscle);
    top();
  };
  const used = new Set(lifts.map((l) => l.id));
  const relevant = new Set(
    [...s.plan, ...s.history]
      .filter((d) => liftId(d.title) === liftId(title))
      .flatMap((d) => ("moves" in d ? d.moves : d.lifts).map((l) => l.id)),
  );
  const custom = s.custom.filter(
    (x) =>
      (!group || !!name) &&
      (relevant.has(liftId(x)) ||
        muscles.length === groups.length ||
        liftId(x) === liftId(name)) &&
      liftId(x).includes(liftId(name)),
  );
  const row = (x: string) => {
    const disabled = used.has(liftId(x));
    const Icon = disabled ? Check : Plus;
    return (
      <Pressable
        key={x}
        accessibilityRole="button"
        accessibilityLabel={x}
        disabled={disabled}
        accessibilityState={{ disabled }}
        onPress={() => add(x, remember)}
        style={({ pressed }) => [
          styles.row,
          {
            minHeight: 50,
            borderBottomColor: c.line,
            borderBottomWidth: 1,
            opacity: disabled ? 0.55 : pressed ? 0.7 : 1,
            paddingHorizontal: 5,
          },
        ]}
      >
        <T z={16} color={disabled ? c.muted : c.white} style={styles.flex}>
          {x}
        </T>
        {disabled && <Hint>Added</Hint>}
        <Icon size={19} color={disabled ? c.muted : c.lime} />
      </Pressable>
    );
  };
  return (
    <>
      <View>
        <Tag>{title.toUpperCase() || "TRAINING DAY"}</Tag>
        <T z={29}>Add exercise</T>
      </View>
      <Row
        style={{ backgroundColor: c.tile, borderRadius: 15, paddingLeft: 14 }}
      >
        <Search size={19} color={c.muted} />
        <Field
          accessibilityLabel="Search exercises"
          style={[styles.flex, { paddingHorizontal: 0, minWidth: 0 }]}
          placeholder="Search or type your own"
          value={query}
          maxLength={70}
          onChangeText={setQuery}
          autoCorrect={false}
        />
        {!!query && (
          <B
            kind="plain"
            label="Clear search"
            icon={<X size={19} color={c.white} />}
            on={() => setQuery("")}
          />
        )}
      </Row>
      {day?.training && (
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: remember }}
          accessibilityLabel="Save to weekly plan"
          onPress={() => setRemember(!remember)}
          style={[styles.row, { minHeight: 44 }]}
        >
          <View
            style={{
              height: 24,
              width: 24,
              borderRadius: 8,
              borderWidth: 2,
              borderColor: remember ? c.lime : c.muted,
              backgroundColor: remember ? c.lime : c.ink,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {remember && <Check size={18} color={c.ink} />}
          </View>
          <View style={styles.flex}>
            <T>Save to weekly plan</T>
            <Hint>
              {remember
                ? "Also add it to this routine next week."
                : "Add it to this session only."}
            </Hint>
          </View>
        </Pressable>
      )}
      {muscles.length > 1 && !name && (
        <View style={styles.wrap}>
          {muscles.map((g) => (
            <B
              key={g}
              title={g}
              selected={g === group}
              kind={g === group ? "lime" : "card"}
              on={() => filter(group === g ? undefined : g)}
            />
          ))}
        </View>
      )}
      {group && (
        <B
          title={"Clear " + group + " filter"}
          kind="plain"
          on={() => filter()}
        />
      )}
      {!!custom.length && (
        <View>
          <Tag>YOUR EXERCISES</Tag>
          {custom.map(row)}
        </View>
      )}
      {overview && (
        <View>
          <Tag>COMMON EXERCISES</Tag>
          {recommended("Full body").map((l) => row(l.name))}
        </View>
      )}
      {sections.map(({ group: g, names }) => {
        const preview =
          !group && !name && muscles.length > 1 && names.length > 4;
        return (
          <View key={g}>
            <Row style={styles.between}>
              <Tag>{g.toUpperCase()}</Tag>
              {preview && (
                <B
                  kind="plain"
                  title={"See all " + names.length}
                  label={"See all " + g}
                  on={() => filter(g)}
                />
              )}
            </Row>
            {(preview ? names.slice(0, 4) : names).map(row)}
          </View>
        );
      })}
      {name && !match && (
        <B
          title={"Create “" + name + "”"}
          kind={sections.length || custom.length ? "card" : "lime"}
          disabled={used.has(liftId(name))}
          on={() => add(name, remember)}
        />
      )}
      {!!name && !!match && !sections.length && !custom.length && (
        <Hint>
          {group
            ? "Clear the muscle filter to search the whole day."
            : "That exercise belongs to a different training day."}
        </Hint>
      )}
    </>
  );
}
