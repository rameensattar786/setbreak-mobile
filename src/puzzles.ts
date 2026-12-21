export const muscles = [
  ["biceps", "Biceps", "front"],
  ["hamstring", "Hamstrings", "back"],
  ["deltoids", "Deltoids", "front"],
  ["gluteal", "Gluteal muscles", "back"],
  ["chest", "Pectorals", "front"],
  ["calves", "Calves", "back"],
  ["quadriceps", "Quadriceps", "front"],
  ["triceps", "Triceps", "back"],
  ["abs", "Abdominals", "front"],
  ["trapezius", "Trapezius", "back"],
] as const;
export const quiz = [
  [
    "How many heads form the biceps brachii?",
    "Two",
    "Three",
    "Four",
    "The long and short heads meet in the upper arm.",
    "OpenStax 11.5",
  ],
  [
    "Which nutrient supplies about 9 kcal per gram?",
    "Fat",
    "Protein",
    "Carbohydrate",
    "Fat provides more energy per gram than protein or carbohydrate.",
    "NIH Nutrition",
  ],
  [
    "What is the lowering phase of a controlled curl for the biceps?",
    "Eccentric",
    "Isometric",
    "Concentric",
    "The active muscle lengthens under tension.",
    "NCBI Physiology",
  ],
  [
    "Which group straightens the knee?",
    "Quadriceps",
    "Hamstrings",
    "Gluteals",
    "The quadriceps extend the lower leg at the knee.",
    "OpenStax 11.6",
  ],
  [
    "About how many kcal are in 5 g of protein?",
    "20",
    "9",
    "45",
    "Protein supplies about 4 kcal per gram.",
    "NIH Nutrition",
  ],
  [
    "Which muscle extends the elbow?",
    "Triceps brachii",
    "Biceps brachii",
    "Deltoid",
    "The triceps straighten the arm at the elbow.",
    "OpenStax 11.5",
  ],
  [
    "A static hold without joint motion is usually what kind of contraction?",
    "Isometric",
    "Eccentric",
    "Concentric",
    "Muscle tension changes with no appreciable length change.",
    "NCBI Physiology",
  ],
  [
    "What does the middle deltoid primarily do?",
    "Abduct the arm",
    "Flex the elbow",
    "Extend the wrist",
    "It lifts the upper arm out to the side.",
    "OpenStax 11.5",
  ],
  [
    "Which joint is extended by the gluteus maximus?",
    "Hip",
    "Knee",
    "Ankle",
    "This large posterior muscle draws the thigh backward.",
    "OpenStax 11.6",
  ],
  [
    "What does the gastrocnemius do at the ankle?",
    "Plantar flexion",
    "Dorsiflexion",
    "Knee extension",
    "It helps point the foot away from the shin.",
    "OpenStax 11.6",
  ],
];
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
export function rotate<T>(values: T[], i: number) {
  return values
    .slice(i % values.length)
    .concat(values.slice(0, i % values.length));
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
