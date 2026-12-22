import type { FoodArt } from "./FoodArt";
import type { Play } from "./games";
import { closeness, puzzle, shuffle } from "./puzzles";

// US reference servings. Numeric weights are grams. Source links and
// conversions are in docs/references.md. Keep the order stable for saved games.
const serving =
  (source: string) =>
  (
    name: string,
    portion: string,
    weight: number | string,
    kcal: number,
    art: FoodArt,
  ) => ({
    source,
    name,
    serving:
      portion +
      (weight
        ? " · " + (typeof weight === "number" ? weight + " g" : weight)
        : ""),
    kcal,
    art,
  });
const jif = serving("Jif"),
  us = serving("USDA"),
  db = serving("USDA"),
  fda = serving("FDA"),
  inn = serving("In-N-Out"),
  panda = serving("Panda Express"),
  cfa = serving("Chick-fil-A"),
  chip = serving("Chipotle");
const mcdonalds = serving("McDonald’s");
// These product pages specify an individual menu item, without a gram weight.
const mc = (name: string, portion: string, kcal: number, art: FoodArt) =>
  mcdonalds(name, portion, "", kcal, art);

export const everyday = [
  jif("Creamy peanut butter", "2 tablespoons", 33, 190, "peanut"),
  us("Hard-boiled eggs", "2 large eggs, peeled", 100, 156, "egg"),
  us("Honeydew melon", "1 cup diced", 170, 60, "melon"),
  us("Pepperoni pizza", "1 of 8 slices, 12-inch pizza", 71, 181, "pizza"),
  db("Long-grain white rice", "1 cup cooked", 158, 205, "rice"),
  fda("Banana", "1 medium banana, peeled", 126, 110, "banana"),
  db("Olive oil", "1 tablespoon", 13.5, 119, "oil"),
  us("Plain oatmeal", "1 cup cooked in water", 234, 145, "oats"),
  db("Dark chocolate", "1 oz, 60–69% cocoa", 28, 164, "chocolate"),
  db("Plain bagel", "1 whole bagel, no spread", 99, 261, "bagel"),
  fda("Strawberries", "8 medium berries", 147, 50, "berries"),
  db("Wild coho salmon", "3 oz poached fillet", 85, 156, "fish"),
  db("Whole chocolate milk", "1 cup", 250, 208, "milk"),
  us("Air-popped popcorn", "3 cups, no butter", 24, 93, "popcorn"),
  fda("Apple", "1 large apple with skin", 242, 130, "apple"),
  db("Whole-wheat bread", "2 slices, plain", 64, 162, "bread"),
  db("Firm tofu", "½ cup, uncooked", 126, 181, "tofu"),
  us("Plain pancakes", "2 plain 4-inch pancakes", 76, 148, "pancakes"),
  us("Cantaloupe", "1 cup cubed", 160, 56, "cantaloupe"),
  db("Cream cheese", "2 tablespoons", 29, 102, "creamCheese"),
  us("Roast chicken breast", "Half a breast, no skin", 86, 142, "chicken"),
  fda("Grapes", "¾ cup, off the stem", 126, 90, "grapes"),
  db("Plain low-fat yogurt", "1 six-ounce tub", 170, 107, "plainYogurt"),
  db("Black turtle beans", "1 cup boiled, no salt", 185, 240, "beans"),
  us("Cheddar cheese", "1 oz of cheese cubes", 28, 114, "cheese"),
  fda("Watermelon", "2 cups diced", 280, 80, "watermelon"),
  db("Mixed nuts", "1 oz, roasted with salt", 28, 172, "nuts"),
  us("Whole-wheat spaghetti", "1 cup cooked, no sauce", 140, 174, "spaghetti"),
  fda("Kiwi", "2 medium kiwis, peeled", 148, 90, "kiwi"),
  us("Baked sweet potato", "1 whole potato with skin", 146, 150, "potato"),
  us("Grated Parmesan", "1 tablespoon", 5, 23, "parmesan"),
  fda("Sweet cherries", "1 cup, about 21 cherries", 140, 100, "cherries"),
  db("Egg noodles", "1 cup cooked, no sauce", 160, 221, "eggNoodles"),
  us("Raw broccoli", "1 cup chopped", 88, 25, "broccoli"),
  us("Cheese pizza", "1 of 8 slices, 12-inch pizza", 63, 140, "cheesePizza"),
  us("Blueberries", "1 cup fresh berries", 145, 81, "blueberries"),
  db("Whole-milk ricotta", "½ cup", 124, 186, "ricotta"),
  db("White pita bread", "1 whole 6½-inch pita", 60, 165, "flatbread"),
  us("Walnuts", "¼ cup chopped", 30, 196, "walnuts"),
  fda("Grapefruit", "Half a grapefruit, peeled", 154, 60, "grapefruit"),
  db("Sweet corn", "1 cup boiled kernels", 165, 134, "corn"),
  us("Poached egg", "1 large egg, no sauce", 50, 75, "poached"),
  fda("Peach", "1 medium peach", 147, 60, "peach"),
  db("Dry-roasted peanuts", "¼ cup, unsalted", 36.5, 214, "peanuts"),
  us("Elbow macaroni", "1 cup cooked, no sauce", 140, 197, "mac"),
  db("Raw carrots", "1 cup chopped", 128, 52, "carrots"),
  db("Fruit yogurt", "1 six-ounce low-fat tub", 170, 178, "yogurt"),
  fda("Pear", "1 medium pear", 166, 100, "pear"),
  db("Chocolate almond milk", "1 cup (8 US fl oz)", 240, 120, "almondMilk"),
  us("Seedless raisins", "1 snack box (½ oz)", 14, 42, "raisins"),
  db("Fresh spinach", "1 cup raw leaves", 30, 7, "spinach"),
  us("Swiss cheese", "1 oz of cheese cubes", 28, 107, "swiss"),
  fda("Pineapple", "2 rings, 3 inches across", 112, 50, "pineapple"),
  db("Raw green peas", "1 cup shelled", 145, 117, "peas"),
  db("Oatmeal raisin cookies", "1 oz of cookies", 28, 125, "raisinCookie"),
  fda("Orange", "1 medium orange, peeled", 154, 80, "citrus"),
  db("Dry-roasted almonds", "¼ cup whole, unsalted", 34.5, 206, "almonds"),
  us("California avocado", "2 oz sliced and peeled", 56, 100, "avocado"),
  fda("Plums", "2 medium plums", 151, 70, "plums"),
  db("Multigrain rice cake", "1 plain brown rice cake", 9, 35, "riceCake"),
];
export const fastFood = [
  inn("Double-Double", "1 burger with onion", 287, 610, "double"),
  cfa("Waffle fries", "1 medium order", 125, 420, "waffles"),
  panda("Orange chicken", "1 entrée, no sides", 176, 560, "orangeChicken"),
  mc("Egg McMuffin", "1 breakfast sandwich", 310, "muffin"),
  chip("Guacamole", "1 regular side (4 oz)", 113, 230, "guac"),
  cfa("Chicken nuggets", "8 pieces, no dip", 113, 250, "nuggets"),
  mc("Big Mac", "1 burger, no sides", 580, "bigMac"),
  inn("Strawberry shake", "1 shake (15 US fl oz)", "444 mL", 610, "pinkShake"),
  panda("Fried rice", "1 side (12 oz)", 340, 610, "friedRice"),
  cfa("Chocolate chunk cookie", "1 whole cookie", 78, 370, "cookie"),
  chip("Tortilla chips", "1 whole regular bag", 113, 540, "chips"),
  mc("McChicken", "1 sandwich, no sides", 390, "sandwich"),
  panda("Broccoli beef", "1 entrée, no sides", 179, 190, "beef"),
  cfa("Hash browns", "1 small order", 77, 270, "hash"),
  inn("Cheeseburger", "1 burger with onion", 229, 430, "burger"),
  chip("Cilantro-lime white rice", "1 scoop (4 oz)", 113, 210, "limeRice"),
  panda("Chicken egg roll", "1 roll, no dip", 78, 200, "roll"),
  cfa("Grilled chicken club", "1 sandwich with Colby Jack", 237, 520, "club"),
  mc("Small fries", "1 small order, no dip", 230, "fries"),
  panda("Kung pao chicken", "1 entrée, no sides", 190, 270, "kungPao"),
  cfa("Cookies & cream shake", "1 whole milkshake", 409, 630, "cookieShake"),
  chip("Black beans", "1 scoop (4 oz)", 113, 130, "blackBeans"),
  cfa("Chick-n-Minis", "4 mini sandwiches", 127, 360, "minis"),
  panda("Chow mein", "1 side (12 oz)", 340, 520, "noodles"),
  mc("Filet-O-Fish", "1 sandwich, no sides", 380, "fishSandwich"),
  cfa("Berry parfait", "1 cup with granola", 206, 270, "parfait"),
  chip("Chicken", "1 scoop, grilled", 113, 180, "grilledChicken"),
  inn("Regular fries", "1 regular order", 125, 360, "regularFries"),
  panda("Honey walnut shrimp", "1 entrée, no sides", 125, 340, "shrimp"),
  cfa("Mac & cheese", "1 medium side", 227, 450, "macCheese"),
  mc(
    "Quarter Pounder with Cheese",
    "1 burger, no sides",
    520,
    "quarterPounder",
  ),
  panda("Super greens", "1 side (10 oz)", 283, 180, "greens"),
  cfa("Hash brown burrito", "1 burrito with nuggets", 304, 700, "wrap"),
  chip("Queso blanco", "1 regular side (4 oz)", 113, 240, "queso"),
  inn("Chocolate shake", "1 shake (15 US fl oz)", "444 mL", 610, "brownShake"),
  panda("Beijing beef", "1 entrée, no sides", 159, 480, "beijingBeef"),
  cfa("Chicken biscuit", "1 breakfast sandwich", 153, 460, "biscuit"),
  chip("Fresh tomato salsa", "1 scoop (4 oz)", 113, 25, "salsa"),
  panda("Chicken potstickers", "3 pieces, no dip", 94, 160, "dumplings"),
  mc("McDouble", "1 burger, no sides", 390, "mcDouble"),
  cfa("Fruit cup", "1 medium cup", 125, 70, "fruit"),
  panda("Teriyaki chicken", "1 entrée, grilled", 173, 280, "teriyaki"),
  chip("Barbacoa", "1 scoop of shredded beef", 113, 170, "barbacoa"),
  cfa("Fudge brownie", "1 whole brownie", 85, 370, "brownie"),
  inn("Hamburger", "1 burger with onion", 209, 360, "hamburger"),
  panda("Vegetable spring rolls", "2 rolls, no dip", 99, 240, "rolls"),
  cfa("Grilled nuggets", "8 pieces, no dip", 95, 130, "grilledNuggets"),
  chip("Chili-corn salsa", "1 scoop (4 oz)", 113, 80, "cornSalsa"),
  mc("Sausage McMuffin with Egg", "1 breakfast sandwich", 480, "sausageMuffin"),
  panda("White steamed rice", "1 side (12 oz)", 340, 570, "steamedRice"),
  cfa("Chicken noodle soup", "1 cup, no crackers", 252, 190, "soup"),
  chip("Carnitas", "1 scoop of shredded pork", 113, 210, "carnitas"),
  inn("Vanilla shake", "1 shake (15 US fl oz)", "444 mL", 590, "shake"),
  panda("Cream cheese rangoon", "3 pieces, no dip", 68, 190, "rangoon"),
  cfa(
    "Spicy chicken sandwich",
    "1 sandwich, no sides",
    188,
    450,
    "spicyChicken",
  ),
  chip("Fajita vegetables", "1 scoop (2 oz)", 57, 20, "vegetables"),
  panda(
    "Honey sesame chicken",
    "1 entrée, no sides",
    176,
    420,
    "sesameChicken",
  ),
  cfa("Chick-n-Strips", "3 strips, no dip", 136, 310, "strips"),
  chip("Sofritas", "1 scoop of seasoned tofu", 113, 150, "sofritas"),
  cfa("Hash brown scramble", "1 bowl with sausage", 212, 480, "scramble"),
];

export const foodModes = ["Mixed", "Fast food", "Everyday"] as const;
export type FoodMode = (typeof foodModes)[number];
export const foodCount = everyday.length + fastFood.length;
type FoodDeck = {
  mode: FoodMode;
  restaurant: boolean;
  homeLeft: number[];
  fastLeft: number[];
  legacy?: boolean;
};
export type Menu =
  | FoodDeck
  | {
      mode: FoodMode;
      everyday: number;
      fast: number;
      nextFast?: boolean;
      legacy?: boolean;
    };

// Keep an estimate already entered on an older, fruit-only round paired
// with its original weight and calories. New rounds use household measures.
const fromFDA = (name: string) => everyday.find((f) => f.name === name)!;
const previous = [
  fromFDA("Banana"),
  fda("California avocado", "Slices, no skin or pit", 30, 50, "avocado"),
  fromFDA("Grapes"),
  fda("Lemon", "1 medium lemon, peeled", 58, 15, "lemon"),
  fromFDA("Kiwi"),
  fda("Cantaloupe", "Melon cubes, no rind", 134, 50, "cantaloupe"),
  fromFDA("Grapefruit"),
  fda("Honeydew melon", "Melon cubes, no rind", 134, 50, "melon"),
];

function freshMenu(last?: (typeof everyday)[number]): FoodDeck {
  return {
    mode: "Mixed",
    restaurant: false,
    homeLeft: shuffle([...everyday.keys()], last && everyday.indexOf(last)),
    fastLeft: shuffle([...fastFood.keys()], last && fastFood.indexOf(last)),
  };
}

export function menuFor(p: Play): FoodDeck {
  const old = p.menu;
  if (old && "homeLeft" in old) return old;
  let deck: FoodDeck;
  if (old) {
    // The original menus advanced in list order and wrapped independently.
    // Keep the current card and remove the completed prefix of each list.
    const cycles = Math.min(
      Math.floor(old.everyday / everyday.length),
      Math.floor(old.fast / fastFood.length),
    );
    deck = {
      mode: old.mode,
      restaurant:
        old.mode === "Fast food" || (old.mode === "Mixed" && !!old.nextFast),
      homeLeft: [...everyday.keys()].slice(
        old.everyday - cycles * everyday.length,
      ),
      fastLeft: [...fastFood.keys()].slice(old.fast - cycles * fastFood.length),
    };
    const active = deck.restaurant ? deck.fastLeft : deck.homeLeft;
    if (!active.length) {
      if (p.q.input || p.q.feedback)
        active.push(
          deck.restaurant
            ? old.fast % fastFood.length
            : old.everyday % everyday.length,
        );
      else {
        deck.restaurant = !deck.restaurant;
        deck.mode = "Mixed";
      }
    }
  } else {
    deck = freshMenu();
  }
  if (!old || old.legacy) {
    const pending = old?.legacy || !!(p.q.input || p.q.feedback);
    if (pending) deck.legacy = true;
    const seen = previous.slice(0, p.q.round + Number(pending));
    if (seen.length)
      deck.homeLeft = deck.homeLeft.filter(
        (i) => !seen.some((f) => f.name === everyday[i].name),
      );
  }
  return (p.menu = deck);
}

export function menuComplete(menu: FoodDeck, mode: FoodMode) {
  return (
    (mode === "Everyday" && !menu.homeLeft.length) ||
    (mode === "Fast food" && !menu.fastLeft.length)
  );
}

export function currentFood(p: Play) {
  const { homeLeft, fastLeft, legacy, restaurant } = menuFor(p);
  if (legacy)
    return { food: previous[p.q.round % previous.length], restaurant: false };
  return {
    food: restaurant ? fastFood[fastLeft[0]] : everyday[homeLeft[0]],
    restaurant,
  };
}

export function setEstimate(p: Play, value: string) {
  if (p.q.feedback) return;
  menuFor(p);
  p.q.input = value.replace(/\D/g, "").slice(0, 4);
}

export function checkEstimate(p: Play) {
  const { q } = p;
  if (q.feedback || !q.input) return;
  const { food } = currentFood(p);
  const points = closeness(Number(q.input), food.kcal);
  q.feedback = "+" + points + " pts";
  p.score += points;
}

export function nextFood(p: Play, filter?: FoodMode) {
  let menu = menuFor(p);
  const mode = filter ?? menu.mode;
  if (menuComplete(menu, mode)) return;
  const { food, restaurant } = currentFood(p);
  const answered = !!p.q.feedback;
  // Keep a pending guess when the chosen filter still includes this card.
  if (
    !answered &&
    (mode === "Mixed" || restaurant === (mode === "Fast food"))
  ) {
    menu.mode = mode;
    return;
  }

  // A different card consumes this one even if the player switched modes
  // before submitting. Only refill once both halves of the menu are empty.
  if (menu.legacy) delete menu.legacy;
  else (restaurant ? menu.fastLeft : menu.homeLeft).shift();
  if (!menu.fastLeft.length && !menu.homeLeft.length) {
    menu = p.menu = freshMenu(food);
  }
  menu.mode = menuComplete(menu, mode) ? "Mixed" : mode;
  menu.restaurant =
    menu.mode === "Fast food" ||
    (menu.mode === "Mixed" &&
      (!menu.homeLeft.length || (!restaurant && !!menu.fastLeft.length)));
  p.q = { ...puzzle(), round: p.q.round + Number(answered) };
}
