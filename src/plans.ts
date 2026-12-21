import type { Day, Lift, State } from "./workout";

// Existing exercise names double as history IDs. Keep them stable and add
// search aliases for familiar abbreviations instead of renaming saved lifts.
export const exercises = {
  Chest: [
    "Bench press",
    "Incline DB press",
    "Cable fly",
    "Dumbbell bench press",
    "Chest press",
    "Push-up",
    "Incline bench press",
    "Dumbbell fly",
    "Pec deck",
    "Dip",
    "Decline bench press",
    "Incline dumbbell fly",
    "Incline cable fly",
    "Low to high cable fly",
    "High to low cable fly",
    "Cable crossover",
    "Smith machine bench press",
    "Smith machine incline press",
    "Incline chest press machine",
    "Decline dumbbell press",
    "Dumbbell squeeze press",
    "Cable chest press",
    "Chest dip",
    "Weighted dip",
    "Incline push-up",
    "Decline push-up",
    "Dumbbell floor press",
    "Barbell floor press",
    "Plate squeeze press",
    "Single-arm cable fly",
    "Machine fly",
    "Deficit push-up",
    "Dumbbell pullover",
    "Wide push-up",
    "Ring push-up",
    "Resistance band chest press",
  ],
  Shoulders: [
    "Overhead press",
    "Lateral raise",
    "Seated shoulder press",
    "Reverse fly",
    "Arnold press",
    "Face pull",
    "Dumbbell shoulder press",
    "Cable lateral raise",
    "Machine lateral raise",
    "Front raise",
    "Rear delt cable fly",
    "Reverse pec deck",
    "Upright row",
    "Landmine press",
    "Machine shoulder press",
    "Barbell shoulder press",
    "Cable front raise",
    "Dumbbell rear delt fly",
    "Push press",
    "Pike push-up",
    "Band pull-apart",
    "Lu raise",
  ],
  Triceps: [
    "Triceps pushdown",
    "Overhead rope extension",
    "Rope pushdown",
    "Skull crusher",
    "Triceps kickback",
    "Close-grip bench press",
    "Overhead dumbbell extension",
    "V-bar pushdown",
    "Straight bar pushdown",
    "Single-arm cable extension",
    "Cable kickback",
    "Bench dip",
    "Diamond push-up",
    "EZ-bar triceps extension",
    "Cross-body cable extension",
    "Triceps dip",
    "Machine triceps extension",
    "Reverse-grip pushdown",
  ],
  Back: [
    "Lat pulldown",
    "Barbell row",
    "Cable row",
    "Pull-up",
    "Dumbbell row",
    "Chest-supported row",
    "Machine row",
    "Chin-up",
    "Back extension",
    "T-bar row",
    "Wide-grip pulldown",
    "Neutral-grip pulldown",
    "Single-arm pulldown",
    "Straight-arm pulldown",
    "Close-grip pulldown",
    "Assisted pull-up",
    "Weighted pull-up",
    "Seated cable row",
    "Single-arm cable row",
    "Pendlay row",
    "Inverted row",
    "Dumbbell shrug",
    "Barbell shrug",
    "Cable pullover",
    "Meadows row",
    "Rack pull",
    "Renegade row",
    "Kroc row",
    "Wide-grip cable row",
  ],
  Biceps: [
    "Dumbbell curl",
    "Hammer curl",
    "Barbell curl",
    "Preacher curl",
    "Incline dumbbell curl",
    "Cable curl",
    "EZ-bar curl",
    "Concentration curl",
    "Spider curl",
    "Bayesian cable curl",
    "Machine preacher curl",
    "Alternating dumbbell curl",
    "Cross-body hammer curl",
    "Reverse curl",
    "Cable hammer curl",
    "High cable curl",
    "Chin-up curl",
  ],
  Forearms: [
    "Wrist curl",
    "Reverse wrist curl",
    "Wrist roller",
    "Farmer carry",
    "Dead hang",
    "Plate pinch",
    "Dumbbell wrist rotation",
    "Zottman curl",
  ],
  Quads: [
    "Squat",
    "Leg press",
    "Leg extension",
    "Bulgarian split squat",
    "Hack squat",
    "Front squat",
    "Goblet squat",
    "Walking lunge",
    "Smith machine squat",
    "Barbell back squat",
    "Dumbbell squat",
    "Reverse lunge",
    "Step-up",
    "Sissy squat",
    "Belt squat",
    "Split squat",
    "Wall sit",
    "Pendulum squat",
    "Landmine squat",
    "Cyclist squat",
  ],
  Hamstrings: [
    "Romanian deadlift",
    "Leg curl",
    "Deadlift",
    "Seated leg curl",
    "Lying leg curl",
    "Dumbbell Romanian deadlift",
    "Single-leg Romanian deadlift",
    "Good morning",
    "Stiff-leg deadlift",
    "Nordic curl",
    "Glute ham raise",
    "Standing leg curl",
    "Swiss ball leg curl",
    "Trap bar deadlift",
  ],
  Glutes: [
    "Hip thrust",
    "Glute bridge",
    "Sumo deadlift",
    "Cable kickback (glutes)",
    "Hip abduction",
    "Hip adduction",
    "Cable pull-through",
    "Single-leg hip thrust",
    "Banded lateral walk",
    "Frog pump",
    "Dumbbell hip thrust",
    "Glute drive machine",
    "Sumo squat",
    "Curtsy lunge",
    "Lateral lunge",
    "Single-leg glute bridge",
  ],
  Calves: [
    "Calf raise",
    "Seated calf raise",
    "Standing calf raise",
    "Leg press calf raise",
    "Single-leg calf raise",
    "Donkey calf raise",
    "Smith machine calf raise",
    "Tibialis raise",
  ],
  Core: [
    "Plank",
    "Cable crunch",
    "Hanging knee raise",
    "Ab wheel rollout",
    "Crunch",
    "Bicycle crunch",
    "Side plank",
    "Hanging leg raise",
    "Reverse crunch",
    "Russian twist",
    "Dead bug",
    "Pallof press",
    "Cable woodchop",
    "Machine crunch",
    "Sit-up",
    "Decline sit-up",
    "Mountain climber",
    "V-up",
    "Heel tap",
    "Bird dog",
    "Hollow hold",
  ],
};
export type Group = keyof typeof exercises;
export const groups = Object.keys(exercises) as Group[];
const push: Group[] = ["Chest", "Shoulders", "Triceps"],
  pull: Group[] = ["Back", "Biceps", "Forearms"],
  legs: Group[] = ["Quads", "Hamstrings", "Glutes", "Calves"];
const tags: [RegExp, Group[]][] = [
  [/\bpush\b/, push],
  [/\bpull\b/, pull],
  [/\bupper\b/, [...push, ...pull]],
  [/\b(legs?|lower)\b/, legs],
  [/\b(chest|pecs?|bench)\b/, ["Chest"]],
  [/\bback\b/, ["Back"]],
  [/\b(shoulders?|delts?)\b/, ["Shoulders"]],
  [/\barms?\b/, ["Biceps", "Triceps", "Forearms"]],
  [/\b(biceps?|bis)\b/, ["Biceps"]],
  [/\b(triceps?|tris)\b/, ["Triceps"]],
  [/\bforearms?\b/, ["Forearms"]],
  [/\bquads?\b/, ["Quads"]],
  [/\b(hamstrings?|hams)\b/, ["Hamstrings"]],
  [/\b(glutes?|hips?)\b/, ["Glutes"]],
  [/\b(calves|calf)\b/, ["Calves"]],
  [/\b(core|abs)\b/, ["Core"]],
];
export function focusGroups(title: string): Group[] {
  const key = title.toLowerCase().replace(/upper\s+(push|pull)/g, "$1");
  const matching = new Set(
    tags.flatMap(([pattern, muscles]) => (pattern.test(key) ? muscles : [])),
  );
  return matching.size ? [...matching] : groups;
}
export const cleanName = (s: string) => s.trim().replace(/\s+/g, " ");
export const liftId = (s: string) => cleanName(s).toLowerCase();
const normalize = (s: string) =>
  liftId(s)
    .replace(/[-–]/g, " ")
    .replace(/\bdb\b/g, "dumbbell")
    .replace(/\bbb\b/g, "barbell")
    .replace(/\b(flies|flyes)\b/g, "fly")
    .replace(/\b(extensions|pushdowns|curls|raises|rows|presses)\b/g, (word) =>
      word === "presses" ? "press" : word.slice(0, -1),
    );
export const exerciseNames = groups.flatMap((g) => exercises[g]);
const builtins = new Map(exerciseNames.map((x) => [liftId(x), x]));
export function matchName(s: State, name: string) {
  const id = liftId(name);
  return builtins.get(id) ?? s.custom.find((x) => liftId(x) === id);
}
export function findExercises(title: string, query: string, muscle?: Group) {
  const available = focusGroups(title);
  const active = muscle && available.includes(muscle) ? [muscle] : available;
  const words = normalize(query).split(" ");
  return active
    .map((group) => ({
      group,
      names: exercises[group].filter((name) => {
        const value = normalize(name);
        return words.every((w) => value.includes(w));
      }),
    }))
    .filter((section) => section.names.length);
}

const routines: Record<string, string[]> = {
  Push: [
    "Bench press",
    "Incline DB press",
    "Cable fly",
    "Lateral raise",
    "Overhead rope extension",
    "Triceps pushdown",
  ],
  Pull: [
    "Lat pulldown",
    "Barbell row",
    "Cable row",
    "Straight-arm pulldown",
    "Dumbbell curl",
    "Hammer curl",
  ],
  Legs: ["Squat", "Romanian deadlift", "Leg press", "Leg curl", "Calf raise"],
  Upper: [
    "Bench press",
    "Cable row",
    "Overhead press",
    "Lat pulldown",
    "Dumbbell curl",
    "Triceps pushdown",
  ],
  Lower: [
    "Squat",
    "Romanian deadlift",
    "Leg extension",
    "Leg curl",
    "Calf raise",
  ],
  "Chest & back": [
    "Bench press",
    "Pull-up",
    "Incline DB press",
    "Cable row",
    "Cable fly",
    "Lat pulldown",
  ],
  "Shoulders & arms": [
    "Overhead press",
    "Lateral raise",
    "Reverse fly",
    "Barbell curl",
    "Triceps pushdown",
    "Hammer curl",
  ],
  "Full body": [
    "Squat",
    "Bench press",
    "Lat pulldown",
    "Romanian deadlift",
    "Lateral raise",
    "Cable crunch",
  ],
};
export const splits = [
  {
    name: "Push / Pull / Legs",
    week: ["Push", "", "Pull", "", "Legs", "", ""],
  },
  {
    name: "Upper / Lower",
    week: ["Upper", "Lower", "", "Upper", "Lower", "", ""],
  },
  {
    name: "Push / Pull / Legs + Upper / Lower",
    week: ["Push", "Pull", "Legs", "", "Upper", "Lower", ""],
  },
  {
    name: "Arnold split",
    week: [
      "Chest & back",
      "Shoulders & arms",
      "Legs",
      "Chest & back",
      "Shoulders & arms",
      "Legs",
      "",
    ],
  },
  {
    name: "Push / Pull / Legs twice",
    week: ["Push", "Pull", "Legs", "Push", "Pull", "Legs", ""],
  },
  {
    name: "Full body",
    week: ["Full body", "", "Full body", "", "Full body", "", ""],
  },
];
export function recommended(title: string) {
  const key = Object.keys(routines).find(
    (name) => liftId(name) === liftId(title).replace(/ day$/, ""),
  );
  const muscles = focusGroups(title);
  if (!key && muscles.length === groups.length && !/full body/i.test(title))
    return [];
  const names = key
    ? routines[key]
    : muscles.flatMap((g) =>
        exercises[g].slice(0, Math.max(1, Math.floor(5 / muscles.length))),
      );
  return names.map((name, i) => makeLift(name, i < 2 ? "8–10" : "10–12"));
}
export function makeLift(name: string, target = "8–10"): Lift {
  return { name: cleanName(name), id: liftId(name), sets: 3, target };
}
export function makePlan(week: string[], suggested: boolean): Day[] {
  return week.map((name) => {
    const title = cleanName(name);
    return {
      title,
      training: !!title,
      lifts: suggested && title ? recommended(title) : [],
    };
  });
}
export function needsSetup(s: State) {
  return (
    !s.setupDone &&
    !s.active &&
    !s.history.length &&
    !s.custom.length &&
    !s.plan.some((d) => d.training || d.title || d.lifts.length)
  );
}
