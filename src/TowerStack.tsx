import React, { useState, useEffect, useRef, useContext } from "react";
import { View, Pressable, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Trophy,
  Pause,
  Play,
  RotateCcw,
  Hand,
  Sparkles,
} from "lucide-react-native";
import { B, T, Tag, Row, styles, motion, c, Rise } from "./ui";
import { useViewport } from "./viewport";
import { buzz } from "./feedback";
import { canPlay, retry } from "./games";
import { slide, drop, type Landing } from "./tower";
import { TowerScene, W } from "./TowerScene";
import { TowerSky, Foreground, skyIndex, skies } from "./TowerSky";
import type { State } from "./workout";

const game = "Tower Stack";
const fill = StyleSheet.absoluteFill;
const input = { ...StyleSheet.absoluteFillObject, touchAction: "none" };
const white = { color: "white", size: 19, strokeWidth: 2.5 };

type Props = { s: State; save: () => void; endRest: () => void };
function Stage({
  s,
  save,
  paused,
  height,
  landing,
}: Omit<Props, "endRest"> & {
  paused: boolean;
  height: number;
  landing?: Landing;
}) {
  const { id, end } = s.rest!,
    play = s.games[game]!,
    t = play.stack;
  const animate = useContext(motion);
  const [frameTime, draw] = useState({ landing, elapsed: 0 });
  useEffect(() => {
    if (paused || (t.over && !landing)) return;
    let frame = 0,
      fallTime = 0,
      last = performance.now(),
      saved = last;
    function tick(now: number) {
      if (!canPlay(s, id, end, game, Date.now()) || t !== play.stack) return;
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      slide(t, dt);
      if (t.over) fallTime += dt;
      draw((prev) => ({
        landing,
        elapsed: (prev.landing === landing ? prev.elapsed : 0) + dt,
      }));
      if (!t.over && now - saved > 900) {
        save();
        saved = now;
      }
      if (!t.over || (animate && fallTime < 0.65))
        frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [s, id, end, t, play, paused, landing, animate, save]);

  const elapsed = frameTime.landing === landing ? frameTime.elapsed : 0;
  const fx = landing && elapsed < 0.9 ? { landing, elapsed } : null;
  const impact =
    animate && landing && !landing.missed
      ? Math.max(0, 1 - elapsed / 0.31) ** 3
      : 0;
  const best = s.best[game] ?? 0;
  const sky = skyIndex(t.level);
  const transition =
    animate &&
    landing &&
    !landing.missed &&
    t.level % 8 === 0 &&
    elapsed < 0.65;
  const old = skyIndex(t.level - 1);
  const notice = landing?.expanded
    ? "Wider base"
    : landing?.bonus
      ? "Triple perfect"
      : landing?.perfect
        ? "Perfect"
        : "";
  return (
    <View style={fill} pointerEvents="none">
      <View style={[fill, { transform: [{ translateY: -6 * impact }] }]}>
        <TowerSky index={sky} height={height} />
      </View>
      {transition && (
        <View style={[fill, { opacity: 1 - elapsed / 0.65 }]}>
          <TowerSky index={old} height={height} />
        </View>
      )}
      <View style={fill}>
        <TowerScene s={t} height={height} fx={animate ? fx : null} />
      </View>
      <View style={fill}>
        <Foreground index={sky} />
      </View>
      {transition && (
        <View style={[fill, { opacity: 1 - elapsed / 0.65 }]}>
          <Foreground index={old} />
        </View>
      )}
      {!paused && !t.over && (
        <View style={st.top}>
          <Row style={st.best}>
            <Trophy size={17} color="#ffdf70" fill="#ffbb44" />
            <T accessibilityLabel={"Best score " + best} z={17}>
              {best}
            </T>
          </Row>
          <T
            z={height < 430 ? 38 : 54}
            style={[
              st.score,
              height < 430 && { lineHeight: 42 },
              { transform: [{ scale: 1 + impact * 0.17 }] },
            ]}
            accessibilityLabel={"Score " + t.points}
            accessibilityLiveRegion="polite"
          >
            {t.points}
          </T>
        </View>
      )}
      {!paused && notice && fx && (
        <View
          style={[
            st.perfect,
            {
              opacity: animate ? Math.min(1, (0.9 - elapsed) * 5) : 1,
              transform: [
                {
                  translateY: animate
                    ? 8 * (1 - Math.min(1, elapsed / 0.22)) ** 3
                    : 0,
                },
              ],
            },
          ]}
        >
          <Sparkles size={16} color="#ffeb86" fill="#ffeb86" />
          <T z={15} color="#fff5bb">
            {notice} +{fx.landing.earned}
          </T>
        </View>
      )}
    </View>
  );
}

export function TowerStack({ s, save, endRest }: Props) {
  const { width, height } = useViewport(),
    insets = useSafeAreaInsets();
  const scale = Math.min(1.27, (width - 36) / W);
  const h = Math.max(
    340,
    Math.min(535, (height - insets.top - insets.bottom - 264) / scale),
  );
  const { id, end } = s.rest!,
    play = s.games[game]!,
    t = play.stack;
  const [paused, setPaused] = useState(false);
  const [landing, setLanding] = useState<Landing>();
  const [ended, setEnded] = useState(t.over);
  const animate = useContext(motion);
  const pressed = useRef(false);
  const live = () => play.stack === t && canPlay(s, id, end, game, Date.now());
  useEffect(() => {
    if (!t.over) return;
    const timer = setTimeout(() => setEnded(true), animate ? 420 : 0);
    return () => clearTimeout(timer);
  }, [t.over, animate]);
  function place() {
    if (paused || !live()) return;
    const result = drop(t);
    if (!result) return;
    if (s.settings.haptics) buzz(false);
    play.score = t.points;
    if (t.points > (s.best[game] ?? 0)) {
      t.record = true;
      s.best[game] = t.points;
    }
    setLanding(result);
    save();
  }
  function restart() {
    if (!live()) return;
    retry(play, game);
    setLanding(undefined);
    setPaused(false);
    setEnded(false);
    save();
  }
  function pause() {
    if (!live() || t.over) return;
    setPaused(!paused);
    save();
  }
  const sky = skies[skyIndex(t.level)];
  const best = s.best[game] ?? 0;
  const dots = t.combo === 0 ? 0 : ((t.combo - 1) % 3) + 1;
  return (
    <View style={{ gap: 10 }}>
      <Row style={styles.between}>
        <View style={styles.flex}>
          <Tag>
            {sky.name.toUpperCase()} · {t.level}{" "}
            {t.level === 1 ? "PLATE" : "PLATES"}
          </Tag>
          <T z={26}>Tower Stack</T>
        </View>
        <B title="End rest" on={endRest} />
      </Row>
      <View style={[st.board, { width: scale * W, height: scale * h }]}>
        <Stage s={s} save={save} height={h} landing={landing} paused={paused} />
        {!paused && !t.over && (
          <>
            {t.level === 0 && (
              <Row style={st.start} pointerEvents="none">
                <Hand {...white} />
                <T z={16}>Tap to stack plates</T>
              </Row>
            )}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Drop plate"
              style={input}
              onPressIn={() => {
                pressed.current = true;
                place();
              }}
              onPress={() => {
                if (!pressed.current) place();
                pressed.current = false;
              }}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Pause game"
              onPress={pause}
              style={({ pressed }) => [
                st.pause,
                { opacity: pressed ? 0.6 : 1 },
              ]}
            >
              <Pause {...white} fill="white" />
            </Pressable>
          </>
        )}
        {(paused || ended) && (
          <View style={st.shade}>
            <Rise style={st.overlay}>
              {paused ? (
                <Pause size={28} color={c.lime} fill={c.lime} />
              ) : (
                <Trophy color="#ffe17a" size={31} />
              )}
              <T z={28}>
                {paused ? "Game paused" : t.record ? "New best!" : "Run over"}
              </T>
              <T z={54} style={st.score}>
                {t.points}
              </T>
              <T z={15}>
                {t.level} {t.level === 1 ? "plate" : "plates"} · {t.perfects}{" "}
                perfect · Best {best}
              </T>
              {paused && (
                <T z={14} color="#e9e3ff">
                  Your rest timer is still running.
                </T>
              )}
              <View style={{ minWidth: 170, marginTop: 10, gap: 6 }}>
                <B
                  kind="lime"
                  icon={
                    paused ? (
                      <Play size={18} color={c.ink} fill={c.ink} />
                    ) : (
                      <RotateCcw size={18} color={c.ink} />
                    )
                  }
                  title={paused ? "Resume" : "Play again"}
                  on={paused ? pause : restart}
                />
                {paused && <B title="Restart" kind="plain" on={restart} />}
              </View>
            </Rise>
          </View>
        )}
      </View>
      <Row style={st.combo}>
        <Row
          style={{ gap: 6 }}
          accessibilityLabel={dots + " of 3 perfect drops"}
        >
          {[1, 2, 3].map((i) => (
            <View
              key={i}
              style={[
                st.disc,
                { borderColor: i <= dots ? "#ffdf75" : "#4b5061" },
              ]}
            />
          ))}
        </Row>
        <T z={13} color={c.muted} style={{ flexShrink: 1 }}>
          3 perfect drops in a row{" "}
          {t.level === t.perfects ? "earn a bonus" : "restore width"}
        </T>
      </Row>
    </View>
  );
}

const st = StyleSheet.create({
  board: {
    overflow: "hidden",
    borderRadius: 24,
    alignSelf: "center",
    backgroundColor: "#302773",
  },
  top: {
    position: "absolute",
    top: 11,
    left: 14,
    right: 14,
    alignItems: "center",
  },
  best: { position: "absolute", left: 4, top: 13, gap: 7 },
  score: {
    color: "white",
    letterSpacing: -2,
    lineHeight: 66,
    textShadowColor: "#30146566",
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 9,
  },
  pause: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
    backgroundColor: "#21144f66",
    borderWidth: 1,
    borderColor: "#ffffff48",
  },
  start: {
    alignSelf: "center",
    position: "absolute",
    bottom: 23,
    paddingHorizontal: 19,
    paddingVertical: 10,
    backgroundColor: "#26144cdd",
    borderRadius: 30,
    borderWidth: 1,
    borderColor: "#ffffff5a",
  },
  perfect: {
    alignSelf: "center",
    position: "absolute",
    top: 81,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 19,
    backgroundColor: "#32194bcc",
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  combo: { justifyContent: "center", gap: 12, minHeight: 25 },
  disc: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 3,
    borderColor: c.ink,
  },
  shade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#120e38ae",
    alignItems: "center",
    justifyContent: "center",
  },
  overlay: { alignItems: "center", gap: 5 },
});
