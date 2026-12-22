const weights = [2.5, 5, 10, 15, 25, 35, 45];

// A full plate is 45 lb. Round its remaining area to a familiar gym weight.
export function plateWeight(areaFraction: number) {
  const lb = 45 * areaFraction;
  return weights.reduce((best, weight) =>
    Math.abs(weight - lb) < Math.abs(best - lb) ? weight : best,
  );
}
