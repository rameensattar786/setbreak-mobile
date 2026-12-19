import React, { useEffect, useState } from "react";
import { Image, Platform, View, Pressable } from "react-native";
import { BlurView } from "expo-blur";
import {
  Music2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  ChevronDown,
} from "lucide-react-native";
import Svg, { Circle } from "react-native-svg";
import { B, Hint, T, Row, Rise, c, styles } from "./ui";
import { remote, type Playback, type Command } from "./player";
import { time } from "./workout";
export function Island({
  context,
  left,
  total,
  solid,
  open,
  toggle,
}: {
  context: string;
  left?: number;
  total: number;
  solid: boolean;
  open: boolean;
  toggle: () => void;
}) {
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
  return (
    <View
      style={{
        alignSelf: "center",
        width: open ? "100%" : "88%",
        maxWidth: open ? 460 : 330,
        marginVertical: 5,
        borderRadius: 28,
        borderWidth: 1,
        borderColor: c.line,
        overflow: "hidden",
        backgroundColor: solid ? c.tile : "#202630e8",
      }}
    >
      {!solid && Platform.OS === "ios" && (
        <BlurView
          tint="dark"
          intensity={28}
          style={{ position: "absolute", inset: 0 }}
        />
      )}
      <Row style={{ paddingHorizontal: 12, minHeight: 52 }}>
        <Pressable
          onPress={toggle}
          accessibilityRole="button"
          accessibilityLabel={open ? "Collapse music" : "Expand music"}
          style={[styles.flex, styles.row, { minHeight: 46 }]}
        >
          <Svg width={27} height={27}>
            <Circle
              cx={13.5}
              cy={13.5}
              r={10}
              stroke={c.line}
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
                left === undefined ? 14 : 62.83 * (1 - left / total)
              }
            />
          </Svg>
          <T
            numberOfLines={1}
            z={left === undefined ? 15 : 23}
            color={left !== undefined && left <= 5000 ? tone : c.white}
            style={{ flex: 1 }}
          >
            {left === undefined ? context : time(left / 1000)}
          </T>
          {open ? (
            <ChevronDown color={c.white} size={18} />
          ) : (
            <Music2 color={c.muted} size={18} />
          )}
        </Pressable>
        {p && !open && play}
      </Row>
      {open && (
        <Rise style={{ paddingHorizontal: 16, paddingBottom: 14, gap: 7 }}>
          {data.players.length > 1 && (
            <Row>
              {data.players.map((x) => (
                <B
                  key={x.name}
                  title={x.name}
                  kind={x === p ? "lime" : "dim"}
                  on={() => choose(x.name)}
                />
              ))}
            </Row>
          )}
          {p ? (
            <>
              <Row>
                {!!p.art && (
                  <Image
                    source={{ uri: p.art }}
                    style={{ width: 44, height: 44, borderRadius: 10 }}
                  />
                )}
                <View style={styles.flex}>
                  <T numberOfLines={1}>{p.title || p.name}</T>
                  <Hint>{[p.artist, p.name].filter(Boolean).join(" · ")}</Hint>
                </View>
              </Row>
              <Row style={{ justifyContent: "space-evenly" }}>
                {control("previous", <SkipBack color={c.white} />)}
                {play}
                {control("next", <SkipForward color={c.white} />)}
              </Row>
              {(failed ||
                !["previous", "next", key].every((x) =>
                  p.commands.includes(x as Command),
                )) && (
                <Hint>Use system media controls for unavailable actions.</Hint>
              )}
            </>
          ) : (
            <>
              <Hint>
                {Platform.OS === "ios"
                  ? "Use Control Center for Spotify or YouTube Music."
                  : remote
                    ? data.access
                      ? "Start a playlist in Spotify or YouTube Music."
                      : "Android notification access lets Setbreak find active players. It grants broad access. Setbreak ignores notification content."
                    : "Use system playback controls on this device."}
              </Hint>
              {!!remote && !data.access && (
                <B
                  title="Review Android access"
                  on={() =>
                    void remote?.requestAccess().catch(() => fail(true))
                  }
                />
              )}
            </>
          )}
        </Rise>
      )}
    </View>
  );
}
