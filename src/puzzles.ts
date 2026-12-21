export const targets =
  "SQUAT LEMON PRESS PLANK TRAIN FIELD SWING STEEL REACH CHAIR PULSE CLIMB TRACK POWER WATER DRIVE BENCH BRICK CABLE LIGHT APPLE GRAPE BREAD READY CRANE BRAVE STONE TOWER SMART RHYME CLEAN BLOOM GRIND CHALK SPORT FLOOR SPEED STAND FRAME GRASP LEVEL STAGE".split(
    " ",
  );
export function marks(word: string, guess: string) {
  const pool = word.split(""),
    out = pool.map((v, i) => {
      if (guess[i] === v) {
        pool[i] = "";
        return "✓";
      }
      return "–";
    });
  return out.map((v, i) => {
    if (v === "✓") return v;
    const j = pool.indexOf(guess[i]);
    if (j < 0) return v;
    pool[j] = "";
    return "↔";
  });
}
export function closeness(guess: number, ref: number) {
  return Math.max(0, Math.round(100 - (100 * Math.abs(guess - ref)) / ref));
}
export const puzzle = () => ({
  round: 0,
  feedback: "",
  input: "",
  guesses: [] as string[],
  hint: false,
  won: false,
});
