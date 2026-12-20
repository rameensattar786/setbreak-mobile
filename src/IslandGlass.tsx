import React from "react";
import { Platform, StyleSheet, View } from "react-native";
import { BlurView } from "expo-blur";
import {
  GlassView,
  isGlassEffectAPIAvailable,
  isLiquidGlassAvailable,
} from "expo-glass-effect";
import Svg, {
  Defs,
  LinearGradient,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";
import { c } from "./ui";

const nativeGlass =
  Platform.OS === "ios" &&
  isGlassEffectAPIAvailable() &&
  isLiquidGlassAvailable();
export const islandRadius = 27;

// The island reserves its own layout space. Give the glass something to refract
// even over a plain black screen, using the same color as the countdown.
export const IslandGlass = React.memo(function IslandGlass({
  solid,
  tone,
}: {
  solid: boolean;
  tone: string;
}) {
  if (solid)
    return (
      <View
        testID="solid-island"
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, skin.solid]}
      />
    );
  return (
    <View
      testID="island-glass"
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        { borderRadius: islandRadius, overflow: "hidden" },
      ]}
    >
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="restTint" cx="5%" cy="32%" rx="42%" ry="125%">
            <Stop offset="0" stopColor={tone} stopOpacity=".34" />
            <Stop offset="1" stopColor={tone} stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="musicTint" cx="92%" cy="100%" rx="49%" ry="150%">
            <Stop offset="0" stopColor="#92bbfa" stopOpacity=".32" />
            <Stop offset="1" stopColor="#92bbfa" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" rx={islandRadius} fill="#151920" />
        <Rect
          width="100%"
          height="100%"
          rx={islandRadius}
          fill="url(#restTint)"
        />
        <Rect
          width="100%"
          height="100%"
          rx={islandRadius}
          fill="url(#musicTint)"
        />
      </Svg>
      {nativeGlass ? (
        <GlassView
          style={[StyleSheet.absoluteFill, { borderRadius: islandRadius }]}
          colorScheme="dark"
          glassEffectStyle="regular"
          isInteractive
        />
      ) : (
        <>
          {Platform.OS !== "android" && (
            <BlurView
              style={[StyleSheet.absoluteFill, { borderRadius: islandRadius }]}
              tint="dark"
              intensity={42}
            />
          )}
          <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
            <Defs>
              <LinearGradient id="reflection" x1="0%" x2="0%" y1="0%" y2="100%">
                <Stop offset="0" stopColor="white" stopOpacity=".18" />
                <Stop offset=".09" stopColor="white" stopOpacity=".08" />
                <Stop offset=".6" stopColor="white" stopOpacity=".015" />
                <Stop offset=".93" stopColor="#b9d2ed" stopOpacity=".06" />
                <Stop offset="1" stopColor="#cedaea" stopOpacity=".16" />
              </LinearGradient>
              <LinearGradient id="rim" x1="0%" x2="100%" y1="0%" y2="60%">
                <Stop offset="0" stopColor="white" stopOpacity=".9" />
                <Stop offset=".26" stopColor="#eefff3" stopOpacity=".24" />
                <Stop offset=".58" stopColor="#9eaec8" stopOpacity=".13" />
                <Stop offset=".88" stopColor="#d9ebff" stopOpacity=".46" />
                <Stop offset="1" stopColor="#e3f3ff" stopOpacity=".78" />
              </LinearGradient>
            </Defs>
            <Rect
              width="100%"
              height="100%"
              rx={islandRadius}
              fill="url(#reflection)"
              stroke="url(#rim)"
              strokeWidth={2}
            />
          </Svg>
        </>
      )}
    </View>
  );
});
const skin = StyleSheet.create({
  solid: {
    backgroundColor: c.tile,
    borderRadius: islandRadius,
    borderColor: c.line,
    borderWidth: 1,
  },
});
