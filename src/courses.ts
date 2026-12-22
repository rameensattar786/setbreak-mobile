// World units are SVG units. Every playable edge is a round-ended rail.
export const W = 340,
  H = 414;
type XY = [number, number];
export type Rail = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  r: number;
};
const rail = (x1: number, y1: number, x2: number, y2: number, r = 8): Rail => ({
  x1,
  y1,
  x2,
  y2,
  r,
});
const post = (x: number, y: number, r = 17) => ({ x, y, r });
const patch = (x: number, y: number, rx: number, ry: number) => ({
  x,
  y,
  rx,
  ry,
});
const pad = (x: number, y: number, angle = 0) => ({ x, y, angle });
export type Spinner = { x: number; y: number; reach: number; speed: number };
// Both the artwork and ball use the same three capsules. The end weights
// run perpendicular to the grip, including when the whole bar is turning.
export const headReach = 8;
function bar({ x1, y1, x2, y2, r }: Rail) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  const dx = (-(y2 - y1) * headReach) / length,
    dy = ((x2 - x1) * headReach) / length;
  const head = (x: number, y: number) =>
    rail(x - dx, y - dy, x + dx, y + dy, r);
  return [
    rail(x1, y1, x2, y2, length > 130 ? r : 4.5),
    head(x1, y1),
    head(x2, y2),
  ] as const;
}
export type Bar = ReturnType<typeof bar>;
export function spinningBar(s: Spinner, angle: number) {
  const dx = s.reach * Math.cos(angle),
    dy = s.reach * Math.sin(angle);
  return bar(rail(s.x - dx, s.y - dy, s.x + dx, s.y + dy));
}
type Features = {
  spinner?: Spinner;
  rails?: Rail[];
  posts?: ReturnType<typeof post>[];
  sand?: ReturnType<typeof patch>[];
  pools?: ReturnType<typeof patch>[];
  pads?: ReturnType<typeof pad>[];
  portals?: [XY, XY];
};

function hole(
  name: string,
  tip: string,
  start: XY,
  cup: XY,
  shape: XY[],
  features: Features,
) {
  const boundary = shape.map(([x, y], i) =>
    rail(x, y, ...shape[(i + 1) % shape.length], 5),
  );
  const {
    rails = [],
    posts = [],
    sand = [],
    pools = [],
    pads = [],
    portals,
  } = features;
  const bars = rails.map(bar);
  return {
    name,
    tip,
    start,
    cup,
    shape,
    spinner: features.spinner,
    boundary,
    bars,
    rails: bars.flat(),
    posts,
    sand,
    pools,
    pads,
    portals,
  };
}
export type Hole = ReturnType<typeof hole> & { par: number };
const basin: XY[] = [
  [82, 27],
  [258, 27],
  [314, 83],
  [314, 331],
  [258, 387],
  [82, 387],
  [26, 331],
  [26, 83],
];
const bridge: XY[] = [
  [66, 27],
  [274, 27],
  [313, 66],
  [313, 127],
  [222, 180],
  [222, 235],
  [313, 288],
  [313, 348],
  [274, 387],
  [66, 387],
  [27, 348],
  [27, 288],
  [118, 235],
  [118, 180],
  [27, 127],
  [27, 66],
];
const horseshoe: XY[] = [
  [70, 27],
  [270, 27],
  [312, 69],
  [312, 355],
  [280, 387],
  [224, 387],
  [196, 359],
  [196, 148],
  [144, 148],
  [144, 359],
  [116, 387],
  [60, 387],
  [28, 355],
  [28, 69],
];
const mirror = (points: XY[]): XY[] => points.map(([x, y]) => [W - x, y]);
const bend: XY[] = [
  [140, 27],
  [267, 27],
  [312, 72],
  [312, 164],
  [215, 261],
  [215, 350],
  [178, 387],
  [65, 387],
  [28, 350],
  [28, 225],
  [104, 149],
  [104, 63],
];
export const worlds = [
  "Pine Lake Gym",
  "Muscle Beach",
  "Alpine Barbell",
] as const;
export const holes: Hole[] = [
  // Pine Lake • introduce banking and terrain one piece at a time.
  hole(
    "Warm-up",
    "Pull back anywhere to aim. Release to putt.",
    [112, 342],
    [232, 82],
    [
      [178, 27],
      [264, 27],
      [311, 74],
      [311, 171],
      [257, 225],
      [257, 308],
      [178, 387],
      [73, 387],
      [29, 343],
      [29, 212],
      [136, 105],
      [136, 69],
    ],
    {
      rails: [rail(58, 184, 127, 203), rail(221, 261, 257, 262)],
      posts: [post(234, 160, 18)],
      sand: [patch(89, 263, 36, 23)],
    },
  ),
  hole(
    "Bench Press",
    "Bank off the left edge to clear the bar.",
    [237, 337],
    [236, 79],
    basin,
    {
      rails: [rail(146, 205, 313, 205)],
      posts: [post(95, 119), post(95, 294)],
    },
  ),
  hole(
    "Power Clean",
    "Time the bar or bank off a weight plate.",
    [170, 345],
    [170, 78],
    basin,
    {
      spinner: { x: 170, y: 205, reach: 56, speed: 1.45 },
      posts: [post(87, 138), post(253, 138), post(87, 272), post(253, 272)],
      rails: [rail(26, 205, 59, 205), rail(281, 205, 314, 205)],
    },
  ),
  hole(
    "The Switchback",
    "Sand slows the ball. Try the angled dumbbell.",
    [254, 339],
    [95, 81],
    mirror(bend),
    {
      rails: [rail(28, 152, 132, 186), rail(312, 269, 211, 234)],
      sand: [patch(218, 154, 40, 25), patch(167, 311, 27, 34)],
    },
  ),
  hole(
    "Skip Stones",
    "Water returns you to your last shot.",
    [82, 319],
    [255, 92],
    basin,
    {
      pools: [
        patch(170, 205, 66, 49),
        patch(92, 87, 36, 28),
        patch(248, 327, 36, 28),
      ],
      posts: [post(64, 204, 15), post(276, 204, 15)],
    },
  ),
  hole(
    "Hairpin Hill",
    "Ride the arrows up to the top bank.",
    [86, 335],
    [254, 333],
    horseshoe,
    {
      pads: [pad(86, 214)],
      rails: [rail(33, 93, 93, 33), rail(247, 33, 307, 93)],
      sand: [patch(254, 239, 36, 24)],
    },
  ),
  // Coral Keys • read the lane before committing to a bank.
  hole(
    "Twin Gates",
    "Aim between the two dumbbells.",
    [170, 343],
    [170, 74],
    bridge,
    {
      rails: [rail(46, 139, 126, 169), rail(214, 169, 294, 139)],
      posts: [post(108, 270), post(232, 270)],
      pools: [patch(78, 85, 26, 24), patch(262, 85, 26, 24)],
    },
  ),
  hole(
    "Warp Bay",
    "Roll into either purple ring to exit the other.",
    [92, 332],
    [249, 78],
    [
      [62, 27],
      [278, 27],
      [312, 61],
      [312, 353],
      [278, 387],
      [62, 387],
      [28, 353],
      [28, 61],
    ],
    {
      rails: [rail(28, 207, 312, 207)],
      portals: [
        [92, 262],
        [249, 153],
      ],
      posts: [post(210, 298, 22), post(130, 115, 22)],
    },
  ),
  hole(
    "Drop Set",
    "Skirt the sand or play a double bank.",
    [105, 340],
    [243, 79],
    bend,
    {
      rails: [rail(28, 267, 133, 267), rail(312, 145, 216, 145)],
      sand: [patch(179, 206, 41, 41)],
      posts: [post(248, 199, 14)],
    },
  ),
  hole(
    "Riptide",
    "The arrows push in the direction they point.",
    [63, 206],
    [271, 206],
    basin,
    {
      pools: [patch(168, 206, 54, 85)],
      pads: [pad(168, 74, 90), pad(168, 339, 90)],
      rails: [
        rail(26, 127, 96, 57),
        rail(26, 287, 96, 357),
        rail(247, 57, 314, 124),
        rail(247, 357, 314, 290),
      ],
    },
  ),
  hole(
    "Spin Class",
    "Touch to hold the bar still while you aim.",
    [170, 345],
    [170, 74],
    [
      [124, 27],
      [216, 27],
      [312, 123],
      [312, 291],
      [216, 387],
      [124, 387],
      [28, 291],
      [28, 123],
    ],
    {
      spinner: { x: 170, y: 206, reach: 43, speed: -1.9 },
      posts: [post(117, 269), post(223, 269), post(117, 143), post(223, 143)],
      pools: [patch(64, 205, 26, 42), patch(276, 205, 26, 42)],
    },
  ),
  hole(
    "Secret Inlet",
    "Take the portal or follow the bend.",
    [250, 336],
    [90, 331],
    horseshoe,
    {
      portals: [
        [257, 116],
        [87, 229],
      ],
      rails: [rail(149, 28, 191, 85)],
      posts: [post(90, 139, 19)],
      sand: [patch(254, 230, 44, 23)],
    },
  ),
  // Polar Pass • tighter lines and shortcuts.
  hole(
    "Avalanche",
    "Find the bank between the two barbells.",
    [90, 333],
    [254, 80],
    basin,
    {
      rails: [rail(27, 257, 186, 257), rail(154, 157, 313, 157)],
      posts: [post(244, 301), post(94, 112)],
      sand: [patch(170, 206, 34, 22)],
    },
  ),
  hole(
    "Ice Bridge",
    "The boost can carry you across the bridge.",
    [248, 332],
    [90, 79],
    bridge,
    {
      pads: [pad(170, 254)],
      posts: [post(85, 308, 23), post(255, 106, 23)],
      rails: [rail(155, 27, 222, 94), rail(118, 320, 185, 387)],
    },
  ),
  hole(
    "Glacier Split",
    "Aim into the ring with a little speed to spare.",
    [82, 325],
    [82, 79],
    basin,
    {
      rails: [rail(26, 204, 243, 204)],
      portals: [
        [207, 307],
        [207, 106],
      ],
      pools: [patch(108, 251, 47, 25), patch(108, 157, 47, 25)],
      posts: [post(277, 205, 15)],
    },
  ),
  hole(
    "Frostbite",
    "A soft shot can settle beside the water.",
    [167, 347],
    [164, 69],
    basin,
    {
      pools: [patch(170, 205, 49, 64)],
      rails: [rail(26, 271, 115, 315), rail(225, 98, 314, 142)],
      posts: [post(77, 135, 20), post(263, 279, 20)],
      pads: [pad(74, 208), pad(266, 206)],
    },
  ),
  hole(
    "North Star",
    "Bank off the dumbbells to turn the corner.",
    [253, 331],
    [87, 330],
    horseshoe,
    {
      rails: [rail(29, 110, 110, 29), rail(230, 29, 311, 110)],
      spinner: { x: 170, y: 88, reach: 33, speed: 2.1 },
      pads: [pad(254, 227), pad(86, 227, 180)],
    },
  ),
  hole(
    "Final Rep",
    "A portal shortcut leads to the final green.",
    [170, 342],
    [170, 75],
    basin,
    {
      rails: [
        rail(26, 240, 129, 273),
        rail(211, 273, 314, 240),
        rail(92, 149, 248, 149),
      ],
      portals: [
        [80, 314],
        [77, 91],
      ],
      posts: [post(113, 207, 16), post(227, 207, 16)],
      pools: [patch(170, 213, 29, 41)],
      pads: [pad(261, 95, 270)],
    },
  ),
].map((h, i) => ({ ...h, par: i < 6 ? 2 : 3 }));
