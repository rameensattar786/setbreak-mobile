import React, { useContext, useEffect, useState } from "react";
import { Image, Platform, View, Pressable, StyleSheet } from "react-native";
import Animated, {
  FadeIn,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import {
  Music2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  ChevronUp,
  Headphones,
} from "lucide-react-native";
import Svg, { Circle } from "react-native-svg";
import { B, Hint, T, Row, c, motion, styles } from "./ui";
import { IslandGlass, islandRadius } from "./IslandGlass";
import { remote, type Playback, type Command } from "./player";
import { time } from "./workout";

const spring = {
  stiffness: 450,
  damping: 37,
  mass: 0.82,
  overshootClamping: true,
};
type IslandProps = {
  context: string;
  left?: number;
  total: number;
  solid: boolean;
  open: boolean;
  toggle: () => void;
};

export function Island({
  context,
  left,
  total,
  solid,
  open,
  toggle,
}: IslandProps) {
  const [data, set] = useState<Playback>({ access: false, players: [] }),
    [choice, choose] = useState(""),
    [failed, fail] = useState(false);
  useEffect(() => {
    if (!remote) return;
    let active = true;
    async function sync() {
      const v = await remote?.read().catch(() => undefined);
      if (active) set(v ?? { access: false, players: [] });
    }
    void sync();
    const sub = remote.addListener("onChange", sync);
    const id = setInterval(sync, 2500);
    return () => {
      active = false;
      clearInterval(id);
      sub.remove();
    };
  }, []);

  const p = data.players.find((x) => x.name === choice) ?? data.players[0];
  const key = p?.playing ? "pause" : "play";
  const control = (cmd: Command, icon: React.ReactNode) => (
    <B
      label={cmd}
      disabled={!p?.commands.includes(cmd)}
      kind="plain"
      icon={icon}
      on={() => {
        if (p)
          void remote
            ?.command(p.name, cmd)
            .then((ok) => fail(!ok))
            .catch(() => fail(true));
      }}
    />
  );
  const play = control(
    key,
    p?.playing ? (
      <Pause color={c.lime} fill={c.lime} size={18} />
    ) : (
      <Play color={c.lime} fill={c.lime} size={18} />
    ),
  );
  const tone = left !== undefined && left <= 5000 ? c.orange : c.lime;
  const animate = useContext(motion);
  const [full, setFull] = useState(0);
  const compact = Math.min(full * 0.88, 330);
  const progress = useSharedValue(open ? 1 : 0);
  const depth = useSharedValue(0);
  const press = useSharedValue(1);

  // Keep the panel mounted at its final width so its text never rewraps
  // during the spring. A new target reverses the current animation in place.
  useEffect(() => {
    const target = open ? 1 : 0;
    progress.value = animate ? withSpring(target, spring) : target;
  }, [open, animate, progress]);
  const shell = useAnimatedStyle(
    () => ({
      width: full ? compact + (full - compact) * progress.value : "88%",
      transform: [{ scale: press.value }],
    }),
    [compact, full, progress, press],
  );
  const reveal = useAnimatedStyle(
    () => ({
      height: progress.value * depth.value,
    }),
    [progress, depth],
  );
  const controls = useAnimatedStyle(
    () => ({
      opacity: interpolate(progress.value, [0, 0.3, 1], [0, 0, 1], "clamp"),
      transform: [{ translateY: (progress.value - 1) * 10 }],
    }),
    [progress],
  );
  const note = useAnimatedStyle(
    () => ({
      opacity: 1 - progress.value,
      transform: [{ scale: 1 - 0.35 * progress.value }],
    }),
    [progress],
  );
  const chevron = useAnimatedStyle(
    () => ({
      opacity: progress.value,
      transform: [{ rotate: (progress.value - 1) * 90 + "deg" }],
    }),
    [progress],
  );
  function pressed(down: boolean) {
    press.value = animate ? withSpring(down ? 0.978 : 1, spring) : 1;
  }
  return (
    <View
      style={skin.anchor}
      onLayout={(e) => setFull(e.nativeEvent.layout.width)}
    >
      <Animated.View testID="island" style={[skin.shell, shell]}>
        <IslandGlass tone={tone} solid={solid} />
        <Row style={skin.header}>
          <Pressable
            onPress={toggle}
            onPressIn={() => pressed(true)}
            onPressOut={() => pressed(false)}
            accessibilityRole="button"
            accessibilityLabel={open ? "Collapse music" : "Expand music"}
            accessibilityState={{ expanded: open }}
            accessibilityValue={{
              text: left === undefined ? context : time(left / 1000),
            }}
            style={[styles.flex, styles.row, { minHeight: 52 }]}
          >
            <Svg width={27} height={27}>
              <Circle
                cx={13.5}
                cy={13.5}
                r={10}
                stroke="#ffffff35"
                strokeWidth={3}
              />
              <Circle
                cx={13.5}
                cy={13.5}
                r={10}
                stroke={tone}
                strokeWidth={3}
                strokeLinecap="round"
                transform="rotate(-90 13.5 13.5)"
                strokeDasharray={[62.83, 62.83]}
                strokeDashoffset={
                  left === undefined
                    ? 14
                    : 62.83 * (1 - Math.min(1, left / total))
                }
              />
            </Svg>
            <Animated.View
              key={left === undefined ? "lifting" : "resting"}
              style={styles.flex}
              entering={
                animate && left === undefined ? FadeIn.duration(150) : undefined
              }
            >
              <T
                numberOfLines={1}
                testID={left === undefined ? undefined : "rest-timer"}
                z={left === undefined ? 15 : 23}
                color={left !== undefined && left <= 5000 ? tone : c.white}
              >
                {left === undefined ? context : time(left / 1000)}
              </T>
            </Animated.View>
            <View style={skin.disclosure}>
              <Animated.View style={[skin.icon, note]}>
                <Music2 color={c.white} size={18} />
              </Animated.View>
              <Animated.View style={[skin.icon, chevron]}>
                <ChevronUp color={c.white} size={19} />
              </Animated.View>
            </View>
          </Pressable>
          {p && play}
        </Row>
        <Animated.View
          style={[skin.crop, reveal]}
          pointerEvents={open ? "auto" : "none"}
          accessibilityElementsHidden={!open}
          importantForAccessibility={open ? "auto" : "no-hide-descendants"}
          aria-hidden={!open}
        >
          <Animated.View
            style={[skin.panel, { width: full || undefined }, controls]}
            onLayout={(e) => {
              const h = e.nativeEvent.layout.height;
              depth.value = animate && open ? withSpring(h, spring) : h;
            }}
          >
            <View style={skin.line} />
            {data.players.length > 1 && (
              <View style={styles.wrap}>
                {data.players.map((x) => (
                  <B
                    key={x.name}
                    title={x.name}
                    kind={x === p ? "lime" : "dim"}
                    on={() => {
                      choose(x.name);
                      fail(false);
                    }}
                  />
                ))}
              </View>
            )}
            {p ? (
              <>
                <Row>
                  {p.art ? (
                    <Image source={{ uri: p.art }} style={skin.art} />
                  ) : (
                    <View style={skin.art}>
                      <Music2 color={c.lime} size={20} />
                    </View>
                  )}
                  <View style={styles.flex}>
                    <T numberOfLines={1}>{p.title || p.name}</T>
                    <Hint>
                      {[p.artist, p.name].filter(Boolean).join(" · ")}
                    </Hint>
                  </View>
                  {control("previous", <SkipBack color={c.white} size={20} />)}
                  {control("next", <SkipForward color={c.white} size={20} />)}
                </Row>
                {(failed ||
                  !["previous", "next", key].every((x) =>
                    p.commands.includes(x as Command),
                  )) && (
                  <Hint>
                    Use system media controls for unavailable actions.
                  </Hint>
                )}
              </>
            ) : (
              <>
                <Row style={{ gap: 12 }}>
                  <View style={skin.art}>
                    <Headphones size={20} color={c.white} />
                  </View>
                  <View style={[styles.flex, { gap: 3 }]}>
                    <T>Music controls</T>
                    <Hint>
                      {Platform.OS === "ios"
                        ? "Use Control Center for Spotify or YouTube Music."
                        : remote
                          ? data.access
                            ? "Start a playlist in Spotify or YouTube Music."
                            : "Android notification access lets Setbreak find active players. It grants broad access. Setbreak ignores notification content."
                          : "Use your device’s media controls during browser previews."}
                    </Hint>
                  </View>
                </Row>
                {!!remote && !data.access && (
                  <B
                    disabled={!open}
                    title="Review Android access"
                    on={() =>
                      void remote?.requestAccess().catch(() => fail(true))
                    }
                  />
                )}
              </>
            )}
          </Animated.View>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const skin = StyleSheet.create({
  anchor: {
    width: "100%",
    maxWidth: 460,
    marginVertical: 5,
    alignSelf: "center",
    alignItems: "center",
  },
  shell: {
    borderRadius: islandRadius,
    overflow: "hidden",
    boxShadow: "0 5px 12px rgba(0,0,0,0.23)",
  },
  header: { minHeight: 54, paddingHorizontal: 13, gap: 2 },
  disclosure: {
    height: 32,
    width: 32,
    borderRadius: 16,
    backgroundColor: "#ffffff0f",
  },
  icon: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  crop: { overflow: "hidden", alignItems: "center" },
  panel: {
    position: "absolute",
    top: 0,
    paddingHorizontal: 17,
    paddingBottom: 17,
    gap: 12,
  },
  line: { height: StyleSheet.hairlineWidth, backgroundColor: "#ffffff27" },
  art: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#ffffff13",
    alignItems: "center",
    justifyContent: "center",
  },
});
