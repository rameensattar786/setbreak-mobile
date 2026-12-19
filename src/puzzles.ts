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
export const foods = [
  ["🍌", "Banana", "1 medium", 126, 110],
  ["🥑", "California avocado", "⅕ medium", 30, 50],
  ["🍇", "Grapes", "¾ cup", 126, 90],
  ["🍋", "Lemon", "1 medium", 58, 15],
  ["🥝", "Kiwi", "2 medium", 148, 90],
  ["🍈", "Cantaloupe", "¼ medium", 134, 50],
  ["🍊", "Grapefruit", "½ medium", 154, 60],
  ["🍈", "Honeydew", "⅒ medium", 134, 50],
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
export function sequence(i: number) {
  const step = 2 + (i % 6),
    start = 1 + ((i * 7) % 19);
  const kind = i < 3 ? 0 : i < 6 ? 1 : i % 3;
  const values = [start];
  for (let j = 1; j <= 5; j++) {
    const a = values[j - 1];
    values.push(
      kind === 0
        ? a + step
        : kind === 1
          ? a + (j % 2 ? step : step + 3)
          : a * 2 + step,
    );
  }
  const answer = values[4],
    rule = [
      "Add " + step,
      "Alternate +" + step + " and +" + (step + 3),
      "Double, then add " + step,
    ][kind];
  const options = [answer, answer - 1, answer + step, answer + 1];
  return {
    question: values.map((x, j) => (j === 4 ? "?" : x)).join("   "),
    answer,
    rule,
    options: rotate(options, i * 3 + 1),
  };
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
