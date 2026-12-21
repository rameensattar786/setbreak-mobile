import React from "react";
import { View } from "react-native";
import { B } from "./ui";
import { CalorieGame } from "./CalorieGame";
import { Court } from "./Court";
import { Challenges } from "./Challenges";
import { LetterLift } from "./LetterLift";
import { RepdokuGame } from "./RepdokuGame";
import { PlateMath } from "./PlateMath";
import { GolfCourse } from "./GolfCourse";
import { TowerStack } from "./TowerStack";
import { canPlay, retry, type Game } from "./games";
import type { State } from "./workout";

export function Playfield({
  s,
  g,
  save,
  dragging,
  endRest,
}: {
  s: State;
  g: Game;
  save: () => void;
  dragging: (v: boolean) => void;
  endRest: () => void;
}) {
  if (g === "Tower Stack")
    return <TowerStack s={s} save={save} endRest={endRest} />;
  if (g === "Basketball Flick")
    return <Court s={s} save={save} dragging={dragging} endRest={endRest} />;
  if (g === "Mini Golf" || g === "Tournament") {
    return (
      <GolfCourse
        s={s}
        g={g}
        save={save}
        dragging={dragging}
        endRest={endRest}
      />
    );
  }
  const { id, end } = s.rest!,
    p = s.games[g]!;
  function act(fn: () => void) {
    if (!canPlay(s, id, end, g, Date.now())) return;
    fn();
    s.best[g] = Math.max(s.best[g] ?? 0, p.score);
    save();
  }
  if (g === "Repdoku")
    return <RepdokuGame p={p} act={act} endRest={endRest} />;
  if (g === "Plate Math")
    return <PlateMath p={p} act={act} endRest={endRest} />;
  if (g === "Guess the Calories")
    return <CalorieGame p={p} act={act} endRest={endRest} />;
  if (g === "Letter Lift")
    return <LetterLift p={p} act={act} endRest={endRest} />;
  return (
    <View style={{ gap: 10 }}>
      <Challenges g={g} p={p} act={act} />
      <B kind="plain" title="Retry" on={() => act(() => retry(p, g))} />
    </View>
  );
}
