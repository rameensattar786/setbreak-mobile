import React, { memo } from "react";
import { Image, StyleSheet, View } from "react-native";
import Svg, {
  Defs,
  LinearGradient,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";

// Metro needs static paths to bundle the photos for offline play.
const photos = {
  peanut: require("../assets/foods/peanut.jpg"),
  egg: require("../assets/foods/egg.jpg"),
  melon: require("../assets/foods/melon.jpg"),
  pizza: require("../assets/foods/pizza.jpg"),
  rice: require("../assets/foods/rice.jpg"),
  banana: require("../assets/foods/banana.jpg"),
  oil: require("../assets/foods/oil.jpg"),
  oats: require("../assets/foods/oats.jpg"),
  chocolate: require("../assets/foods/chocolate.jpg"),
  bagel: require("../assets/foods/bagel.jpg"),
  berries: require("../assets/foods/berries.jpg"),
  fish: require("../assets/foods/fish.jpg"),
  milk: require("../assets/foods/milk.jpg"),
  popcorn: require("../assets/foods/popcorn.jpg"),
  apple: require("../assets/foods/apple.jpg"),
  bread: require("../assets/foods/bread.jpg"),
  tofu: require("../assets/foods/tofu.jpg"),
  pancakes: require("../assets/foods/pancakes.jpg"),
  cantaloupe: require("../assets/foods/cantaloupe.jpg"),
  creamCheese: require("../assets/foods/creamCheese.jpg"),
  chicken: require("../assets/foods/chicken.jpg"),
  grapes: require("../assets/foods/grapes.jpg"),
  plainYogurt: require("../assets/foods/plainYogurt.jpg"),
  beans: require("../assets/foods/beans.jpg"),
  cheese: require("../assets/foods/cheese.jpg"),
  watermelon: require("../assets/foods/watermelon.jpg"),
  nuts: require("../assets/foods/nuts.jpg"),
  spaghetti: require("../assets/foods/spaghetti.jpg"),
  kiwi: require("../assets/foods/kiwi.jpg"),
  potato: require("../assets/foods/potato.jpg"),
  parmesan: require("../assets/foods/parmesan.jpg"),
  cherries: require("../assets/foods/cherries.jpg"),
  eggNoodles: require("../assets/foods/eggNoodles.jpg"),
  broccoli: require("../assets/foods/broccoli.jpg"),
  cheesePizza: require("../assets/foods/cheesePizza.jpg"),
  blueberries: require("../assets/foods/blueberries.jpg"),
  ricotta: require("../assets/foods/ricotta.jpg"),
  flatbread: require("../assets/foods/flatbread.jpg"),
  walnuts: require("../assets/foods/walnuts.jpg"),
  grapefruit: require("../assets/foods/grapefruit.jpg"),
  corn: require("../assets/foods/corn.jpg"),
  poached: require("../assets/foods/poached.jpg"),
  peach: require("../assets/foods/peach.jpg"),
  peanuts: require("../assets/foods/peanuts.jpg"),
  mac: require("../assets/foods/mac.jpg"),
  carrots: require("../assets/foods/carrots.jpg"),
  yogurt: require("../assets/foods/yogurt.jpg"),
  pear: require("../assets/foods/pear.jpg"),
  almondMilk: require("../assets/foods/almondMilk.jpg"),
  raisins: require("../assets/foods/raisins.jpg"),
  spinach: require("../assets/foods/spinach.jpg"),
  swiss: require("../assets/foods/swiss.jpg"),
  pineapple: require("../assets/foods/pineapple.jpg"),
  peas: require("../assets/foods/peas.jpg"),
  raisinCookie: require("../assets/foods/raisinCookie.jpg"),
  citrus: require("../assets/foods/citrus.jpg"),
  almonds: require("../assets/foods/almonds.jpg"),
  avocado: require("../assets/foods/avocado.jpg"),
  plums: require("../assets/foods/plums.jpg"),
  riceCake: require("../assets/foods/riceCake.jpg"),
  double: require("../assets/foods/double.jpg"),
  waffles: require("../assets/foods/waffles.jpg"),
  orangeChicken: require("../assets/foods/orangeChicken.jpg"),
  muffin: require("../assets/foods/muffin.jpg"),
  guac: require("../assets/foods/guac.jpg"),
  nuggets: require("../assets/foods/nuggets.jpg"),
  bigMac: require("../assets/foods/bigMac.jpg"),
  pinkShake: require("../assets/foods/pinkShake.jpg"),
  friedRice: require("../assets/foods/friedRice.jpg"),
  cookie: require("../assets/foods/cookie.jpg"),
  chips: require("../assets/foods/chips.jpg"),
  sandwich: require("../assets/foods/sandwich.jpg"),
  beef: require("../assets/foods/beef.jpg"),
  hash: require("../assets/foods/hash.jpg"),
  burger: require("../assets/foods/burger.jpg"),
  limeRice: require("../assets/foods/limeRice.jpg"),
  roll: require("../assets/foods/roll.jpg"),
  club: require("../assets/foods/club.jpg"),
  fries: require("../assets/foods/fries.jpg"),
  kungPao: require("../assets/foods/kungPao.jpg"),
  cookieShake: require("../assets/foods/cookieShake.jpg"),
  blackBeans: require("../assets/foods/blackBeans.jpg"),
  minis: require("../assets/foods/minis.jpg"),
  noodles: require("../assets/foods/noodles.jpg"),
  fishSandwich: require("../assets/foods/fishSandwich.jpg"),
  parfait: require("../assets/foods/parfait.jpg"),
  grilledChicken: require("../assets/foods/grilledChicken.jpg"),
  regularFries: require("../assets/foods/regularFries.jpg"),
  shrimp: require("../assets/foods/shrimp.jpg"),
  macCheese: require("../assets/foods/macCheese.jpg"),
  quarterPounder: require("../assets/foods/quarterPounder.jpg"),
  greens: require("../assets/foods/greens.jpg"),
  wrap: require("../assets/foods/wrap.jpg"),
  queso: require("../assets/foods/queso.jpg"),
  brownShake: require("../assets/foods/brownShake.jpg"),
  beijingBeef: require("../assets/foods/beijingBeef.jpg"),
  biscuit: require("../assets/foods/biscuit.jpg"),
  salsa: require("../assets/foods/salsa.jpg"),
  dumplings: require("../assets/foods/dumplings.jpg"),
  mcDouble: require("../assets/foods/mcDouble.jpg"),
  fruit: require("../assets/foods/fruit.jpg"),
  teriyaki: require("../assets/foods/teriyaki.jpg"),
  barbacoa: require("../assets/foods/barbacoa.jpg"),
  brownie: require("../assets/foods/brownie.jpg"),
  hamburger: require("../assets/foods/hamburger.jpg"),
  rolls: require("../assets/foods/rolls.jpg"),
  grilledNuggets: require("../assets/foods/grilledNuggets.jpg"),
  cornSalsa: require("../assets/foods/cornSalsa.jpg"),
  sausageMuffin: require("../assets/foods/sausageMuffin.jpg"),
  steamedRice: require("../assets/foods/steamedRice.jpg"),
  soup: require("../assets/foods/soup.jpg"),
  carnitas: require("../assets/foods/carnitas.jpg"),
  shake: require("../assets/foods/shake.jpg"),
  rangoon: require("../assets/foods/rangoon.jpg"),
  spicyChicken: require("../assets/foods/spicyChicken.jpg"),
  vegetables: require("../assets/foods/vegetables.jpg"),
  sesameChicken: require("../assets/foods/sesameChicken.jpg"),
  strips: require("../assets/foods/strips.jpg"),
  sofritas: require("../assets/foods/sofritas.jpg"),
  scramble: require("../assets/foods/scramble.jpg"),
  lemon: require("../assets/foods/lemon.jpg"),
};
export type FoodArt = keyof typeof photos;

export const foodSurface = "#17181b";
const frameRatio = 1.8;

export const FoodScene = memo(function FoodScene({
  kind,
  height,
}: {
  kind: FoodArt;
  height: number;
}) {
  return (
    <View
      style={{ height, alignItems: "center", justifyContent: "center" }}
      pointerEvents="none"
      accessible={false}
    >
      <View
        style={{
          width: "100%",
          maxWidth: height * frameRatio,
          aspectRatio: frameRatio,
        }}
      >
        <Image
          source={photos[kind]}
          style={{ width: "100%", height: "100%" }}
          resizeMode="cover"
          fadeDuration={0}
          accessible={false}
          testID="food-image"
        />
        <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
          <Defs>
            <RadialGradient id="foodCorners" r="64%">
              <Stop offset="67%" stopColor={foodSurface} stopOpacity={0} />
              <Stop offset="100%" stopColor={foodSurface} />
            </RadialGradient>
            <LinearGradient id="sides" x1="0%" x2="100%" y1="0%" y2="0%">
              <Stop offset="0%" stopColor={foodSurface} />
              <Stop offset="8%" stopColor={foodSurface} stopOpacity={0} />
              <Stop offset="92%" stopColor={foodSurface} stopOpacity={0} />
              <Stop offset="100%" stopColor={foodSurface} />
            </LinearGradient>
            <LinearGradient id="ends" x1="0%" x2="0%" y1="0%" y2="100%">
              <Stop offset="0%" stopColor={foodSurface} />
              <Stop offset="6%" stopColor={foodSurface} stopOpacity={0} />
              <Stop offset="94%" stopColor={foodSurface} stopOpacity={0} />
              <Stop offset="100%" stopColor={foodSurface} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#foodCorners)" />
          <Rect width="100%" height="100%" fill="url(#sides)" />
          <Rect width="100%" height="100%" fill="url(#ends)" />
        </Svg>
      </View>
    </View>
  );
});
