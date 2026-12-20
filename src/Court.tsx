import React, { useEffect, useContext, useState, useRef } from "react";
import { View, StyleSheet, type GestureResponderEvent } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { RotateCcw } from "lucide-react-native";
import { flight, flick, inFlight, type Point } from "./arcade";
import { Arena, Scoreboard, Shot, type Aim } from "./Arena";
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
          backgroundColor: "#ce6345",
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
          <View
            accessible
            accessibilityLabel={"Score " + b.points + ", streak " + b.streak}
            accessibilityLiveRegion="polite"
            style={StyleSheet.absoluteFill}
          >
            <Scoreboard height={h} points={b.points} streak={b.streak} />
          </View>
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
      </View>
      <Row style={styles.between}>
        <T
          z={b.last ? 16 : 13}
          style={{ flexShrink: 1 }}
          accessibilityLiveRegion="polite"
          color={b.last ? (b.scored ? c.lime : c.orange) : c.muted}
        >
          {b.last || "Flick up toward the hoop."}
        </T>
        <B
          kind="card"
          title="Retry"
          icon={<RotateCcw color={c.lime} size={17} />}
          on={restart}
        />
      </Row>
    </View>
  );
}
