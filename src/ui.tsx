import React, { useEffect, useRef, createContext, useContext } from "react";
import {
  Animated,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
  StyleSheet,
  type TextInputProps,
  type TextProps,
  type ViewProps,
} from "react-native";
import Svg, { Ellipse, Path } from "react-native-svg";
export const c = {
  ink: "#0b0d11",
  card: "#191d25",
  tile: "#272d37",
  muted: "#afb6c4",
  white: "#f7f9fa",
  lime: "#ceff63",
  orange: "#ff9955",
  deep: "#164739",
  green: "#328463",
  line: "#343945",
};
export const motion = createContext(true);
export function Rise({ children, ...props }: ViewProps) {
  const move = useContext(motion),
    v = useRef(new Animated.Value(move ? 0 : 1)).current;
  useEffect(() => {
    if (!move) {
      v.setValue(1);
      return;
    }
    const a = Animated.spring(v, {
      toValue: 1,
      damping: 23,
      stiffness: 320,
      mass: 0.8,
      useNativeDriver: Platform.OS !== "web",
    });
    a.start();
    return () => a.stop();
  }, [move, v]);
  return (
    <Animated.View
      {...props}
      style={[
        props.style,
        {
          opacity: v.interpolate({
            inputRange: [0, 1],
            outputRange: [0.55, 1],
          }),
          transform: [
            {
              translateY: v.interpolate({
                inputRange: [0, 1],
                outputRange: [9, 0],
              }),
            },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
export const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 9 },
  card: { backgroundColor: c.card, borderRadius: 21, padding: 17, gap: 11 },
  field: {
    fontFamily: "Manrope_700Bold",
    fontSize: 17,
    color: c.white,
    minHeight: 46,
    backgroundColor: c.tile,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 13,
  },
  pill: {
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    flexDirection: "row",
    minHeight: 46,
    minWidth: 44,
    paddingHorizontal: 11,
    borderRadius: 15,
  },
  flex: { flex: 1 },
  center: { textAlign: "center" },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  between: { justifyContent: "space-between" },
});
export function T({
  z = 15,
  color = c.white,
  style,
  ...props
}: TextProps & { z?: number; color?: string }) {
  return (
    <Text
      {...props}
      style={[
        {
          color,
          fontSize: z,
          fontFamily:
            z >= 26
              ? "Manrope_800ExtraBold"
              : z < 15
                ? "Manrope_600SemiBold"
                : "Manrope_700Bold",
          letterSpacing: z >= 26 ? -1.15 : 0,
          fontVariant: ["tabular-nums"],
        },
        style,
      ]}
    />
  );
}
export function Row(props: ViewProps) {
  return <View {...props} style={[styles.row, props.style]} />;
}
export function Hint({ children }: React.PropsWithChildren) {
  return (
    <T z={13} color={c.muted}>
      {children}
    </T>
  );
}
export function Tag({ children }: React.PropsWithChildren) {
  return (
    <T z={12} color={c.lime} style={{ letterSpacing: 1.1 }}>
      {children}
    </T>
  );
}
export function B({
  title,
  icon,
  on,
  kind = "dim",
  flex,
  disabled,
  label,
  selected,
}: {
  title?: string;
  icon?: React.ReactNode;
  on: () => void;
  kind?: "lime" | "dim" | "plain" | "card" | "hot";
  flex?: boolean;
  disabled?: boolean;
  label?: string;
  selected?: boolean;
}) {
  const primary = kind === "lime" || kind === "hot";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label ?? title}
      accessibilityState={{ disabled, selected }}
      disabled={disabled}
      onPress={on}
      style={({ pressed }) => [
        styles.pill,
        {
          backgroundColor: primary
            ? kind === "hot"
              ? c.orange
              : c.lime
            : kind === "plain"
              ? "transparent"
              : kind === "card"
                ? c.card
                : c.tile,
          minHeight: primary && title ? 54 : 46,
          opacity: disabled ? 0.42 : pressed ? 0.75 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
        flex && styles.flex,
      ]}
    >
      {icon}
      {!!title && (
        <T
          z={primary ? 17 : 15}
          style={{ flexShrink: 1, textAlign: "center" }}
          color={primary ? c.ink : kind === "plain" ? c.muted : c.white}
        >
          {title}
        </T>
      )}
    </Pressable>
  );
}
export function Field(p: TextInputProps) {
  return (
    <TextInput
      placeholderTextColor={c.muted}
      selectionColor={c.lime}
      keyboardAppearance="dark"
      returnKeyType="done"
      {...p}
      // Web defers selection. On a blank field that can select the first digit typed.
      selectTextOnFocus={p.selectTextOnFocus && !!p.value}
      style={[styles.field, p.style]}
    />
  );
}
export function Plate() {
  return (
    <Svg
      width={170}
      height={156}
      viewBox="0 0 170 156"
      style={{ position: "absolute", right: -26, top: 1 }}
    >
      <Path
        d="M18 98 Q20 34 91 20 Q141 8 154 44 L161 63 Q164 110 103 137 Q46 159 25 122Z"
        fill={c.ink}
        stroke={c.lime}
      />
      {Array.from({ length: 9 }, (_, i) => (
        <Ellipse
          key={i}
          cx={i < 4 ? 90 - i * 2 : 84}
          cy={i < 4 ? 85 - i * 4 : 72}
          rx={[76, 76, 76, 76, 71, 65, 52, 27, 20][i]}
          ry={[51, 51, 51, 51, 47, 44, 35, 18, 13][i]}
          transform="rotate(-34 85 75)"
          stroke={i === 7 ? c.white : c.lime}
          strokeWidth={i === 5 ? 5 : 1.4}
          strokeDasharray={i === 5 ? "2 3" : i === 6 ? "48 12" : undefined}
          fill={i === 3 ? c.ink : "none"}
        />
      ))}
    </Svg>
  );
}
