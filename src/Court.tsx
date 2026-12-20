import React, { useEffect, useContext, useState, useRef } from "react";
import { View, StyleSheet, type GestureResponderEvent } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Flame, RotateCcw } from "lucide-react-native";
import { flight, flick, hoopY, inFlight, type Point } from "./arcade";
import { Arena, Shot, type Aim } from "./Arena";
import { B, T, Tag, Row, c, motion, styles } from "./ui";
import { useViewport } from "./viewport";
import { canPlay, retry } from "./games";
import { buzz } from "./feedback";
import type { State } from "./workout";

const game = "Basketball Flick";
export function Court({
  s,
  save,
  dragging,
  endRest,
}: {
  s: State;
  save: () => void;
  dragging: (active: boolean) => void;
  endRest: () => void;
}) {
  const { id, end } = s.rest!,
    p = s.games[game]!,
    b = p.court;
  const animate = useContext(motion),
    { width, height, zoom } = useViewport(),
    insets = useSafeAreaInsets();
  const scale = Math.min(1.28, (width - 36) / 340);
  const h = Math.max(
    342,
    Math.min(545, (height - insets.top - insets.bottom - 284) / scale),
  );
  const start = useRef<{ x: number; y: number; t: number } | null>(null);
  const [aim, setAim] = useState<Aim | null>(null);
  const [rolling, setRolling] = useState(inFlight(b));
  const [entry, setEntry] = useState(1);
  const trail = useRef<Point[]>([]);
  const [, draw] = useState(0);
  const live = () => p.court === b && canPlay(s, id, end, game, Date.now());
  useEffect(() => () => dragging(false), [dragging]);
  useEffect(() => {
    if (!rolling) return;
    let frame = 0,
      last = performance.now(),
      saved = last,
      enter = 0;
    function tick(now: number) {
      if (!canPlay(s, id, end, game, Date.now()) || p.court !== b) return;
      const dt = Math.max(0, Math.min(0.06, (now - last) / 1000));
      last = now;
      if (inFlight(b)) {
        if (animate) {
          trail.current.push({ x: b.x, y: b.y, z: b.z });
          if (trail.current.length > 6) trail.current.shift();
        }
        flight(b, dt);
        if (p.score !== b.points || !inFlight(b) || now - saved > 300) {
          if (p.score !== b.points && s.settings.haptics) buzz(false);
          p.score = b.points;
          s.best[game] = Math.max(s.best[game] ?? 0, b.points);
          save();
          saved = now;
        }
        if (!inFlight(b)) {
          trail.current = [];
          setEntry(animate ? 0 : 1);
        }
      } else {
        enter += dt;
        setEntry(Math.min(1, enter / 0.21));
      }
      draw((n) => n + 1);
      if (inFlight(b) || (animate && enter < 0.21))
        frame = requestAnimationFrame(tick);
      else setRolling(false);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [s, p, b, animate, id, end, rolling, save]);
  function cancel() {
    start.current = null;
    setAim(null);
    dragging(false);
  }
  function swipe(e: GestureResponderEvent, release: boolean) {
    const origin = start.current;
    if (!origin || !live() || rolling) {
      cancel();
      return;
    }
    const dx = (e.nativeEvent.pageX - origin.x) / (scale * zoom),
      dy = (e.nativeEvent.pageY - origin.y) / (scale * zoom);
    if (!release) {
      setAim({ dx, dy });
      return;
    }
    cancel();
    if (flick(b, dx, dy, Date.now() - origin.t, h)) {
      if (s.settings.haptics) buzz(false);
      setRolling(true);
      save();
    }
  }
  function restart() {
    if (!live()) return;
    cancel();
    setRolling(false);
    setEntry(1);
    trail.current = [];
    retry(p, game);
    save();
  }
  return (
    <View style={{ gap: 9 }}>
      <Row style={styles.between}>
        <View style={styles.flex}>
          <Tag>
            {b.made
              ? b.made + (b.made === 1 ? " BASKET" : " BASKETS")
              : "FREE THROW"}{" "}
            · BEST {s.best[game] ?? 0}
          </Tag>
          <T z={width < 355 ? 22 : 26} numberOfLines={1} adjustsFontSizeToFit>
            Basketball Flick
          </T>
        </View>
        <B title="End rest" on={endRest} />
      </Row>
      <View
        testID="court"
        accessibilityLabel="Swipe up toward the hoop to shoot"
        style={{
          width: 340 * scale,
          height: h * scale,
          borderRadius: 24,
          alignSelf: "center",
          overflow: "hidden",
          backgroundColor: "#0c1b35",
          ...{ touchAction: "none" },
        }}
        onStartShouldSetResponder={() => live() && !rolling}
        onResponderTerminationRequest={() => false}
        onResponderGrant={(e) => {
          dragging(true);
          start.current = {
            x: e.nativeEvent.pageX,
            y: e.nativeEvent.pageY,
            t: Date.now(),
          };
          setAim({ dx: 0, dy: 0 });
        }}
        onResponderMove={(e) => swipe(e, false)}
        onResponderRelease={(e) => swipe(e, true)}
        onResponderTerminate={cancel}
        onTouchCancel={cancel}
      >
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Arena height={h} />
        </View>
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Shot
            b={b}
            height={h}
            aim={aim}
            trail={trail.current}
            animate={animate}
            entry={entry}
          />
        </View>
        <Row
          pointerEvents="none"
          style={[st.hud, h * scale < 390 && { top: 4, left: 9, right: 9 }]}
        >
          <Row style={st.readout}>
            <T
              z={25}
              accessibilityLabel={"Score " + b.points}
              style={st.number}
            >
              {b.points}
            </T>
            <T z={11} color="#bdd6f9">
              PTS
            </T>
          </Row>
          <Row style={st.readout}>
            <Flame color="#ffb055" fill="#ff692a" size={20} />
            <T
              z={21}
              accessibilityLabel={"Streak " + b.streak}
              style={st.number}
            >
              {b.streak}
            </T>
          </Row>
        </Row>
        {!!b.last && !aim && (
          <View
            pointerEvents="none"
            style={[st.message, { top: (hoopY(h) + 57) * scale }]}
          >
            <T
              z={16}
              accessibilityLiveRegion="polite"
              color={b.scored ? "#ffec98" : c.white}
            >
              {b.last}
            </T>
          </View>
        )}
      </View>
      <Row style={styles.between}>
        <T z={13} style={{ flexShrink: 1 }} color={c.muted}>
          Flick up toward the hoop to shoot.
        </T>
        <B
          kind="dim"
          label="Retry"
          icon={<RotateCcw color={c.white} size={18} />}
          on={restart}
        />
      </Row>
    </View>
  );
}
const st = StyleSheet.create({
  hud: {
    position: "absolute",
    top: 9,
    right: 16,
    left: 16,
    justifyContent: "space-between",
  },
  number: {
    color: c.white,
    fontFamily: "Manrope_800ExtraBold",
    textShadowColor: "#030c2c",
    textShadowRadius: 6,
    textShadowOffset: { width: 0, height: 2 },
  },
  readout: { gap: 5 },
  message: {
    position: "absolute",
    alignSelf: "center",
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 5,
    backgroundColor: "#061636ed",
    borderColor: "#a3cfff55",
    borderWidth: 1,
  },
});
