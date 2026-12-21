import React, { useContext, useEffect } from "react";
import { View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useFrameCallback,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { countdownMs } from "./games";
import { T, c, motion } from "./ui";

const Arc = Animated.createAnimatedComponent(Circle);
const length = 2 * Math.PI * 97;

export function RestCountdown({
  end,
  seconds,
}: {
  end: number;
  seconds: number;
}) {
  const animate = useContext(motion);
  const remaining = useSharedValue(
    Math.max(0, Math.min(countdownMs, end - Date.now())),
  );
  const pulse = useSharedValue(0);
  // Drive the arc from the absolute deadline without rendering the workout at frame rate.
  const frames = useFrameCallback(() => {
    remaining.value = Math.max(0, Math.min(countdownMs, end - Date.now()));
  }, false);
  useEffect(() => {
    frames.setActive(animate);
    return () => frames.setActive(false);
  }, [animate, frames]);
  const arc = useAnimatedProps(() => ({
    strokeDashoffset:
      length * (1 - (animate ? remaining.value : seconds * 1000) / countdownMs),
  }));
  useEffect(() => {
    if (!animate) {
      pulse.value = 0;
      return;
    }
    pulse.value = 1;
    pulse.value = withTiming(0, {
      duration: 220,
      easing: Easing.out(Easing.cubic),
    });
  }, [animate, seconds, pulse]);
  const digit = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - 0.09 * pulse.value }],
    opacity: 1 - 0.24 * pulse.value,
  }));
  return (
    <View
      testID="countdown-dial"
      style={{
        width: 210,
        height: 210,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Svg width={210} height={210} style={{ position: "absolute" }}>
        <Circle
          cx={105}
          cy={105}
          r={97}
          fill={c.card}
          stroke={c.tile}
          strokeWidth={8}
        />
        <Arc
          animatedProps={arc}
          cx={105}
          cy={105}
          r={97}
          fill="none"
          stroke={c.orange}
          strokeWidth={8}
          strokeLinecap="round"
          strokeDasharray={[length, length]}
          rotation={-90}
          origin="105,105"
        />
      </Svg>
      <Animated.View style={digit}>
        <T z={100} testID="rest-countdown" accessibilityLiveRegion="polite">
          {seconds}
        </T>
      </Animated.View>
    </View>
  );
}
