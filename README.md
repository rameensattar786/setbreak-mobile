# Setbreak

An offline, portrait React Native lifting log with optional games during rest. Expo SDK 55, Expo Router, strict TypeScript and SQLite. Change the display name in `app.config.ts`. There is no backend, signup, analytics service or music credential.

## Try it

The web app fills a phone screen and appears inside a centered iPhone frame on desktop. Open the site's root path for your own workouts. Use `/?session=demo` to try the prefilled workout in temporary tab storage. **Exit demo** takes you back to your own log. The site saves workouts in the current browser on this domain. Devices and browsers do not sync.

For an instant demo, run `npm run web -- --localhost --port 8093` after installation and open the [phone preview](http://localhost:8093/phone.html). On a wide desktop you can also choose **Phone preview** in the development app. Tap the glass island above Bench press, then choose **Complete set 1** and **Mini Golf**. Switch screen sizes mid-rest to try the same session on smaller and larger displays.

**Demo workout** uses temporary data in the current browser tab. **Restart demo** clears only that example. **My workouts** uses your normal browser history on the same origin. The preview simulates screen sizes and safe areas. Use a native build to test device keyboards, haptics, notifications, external media controls and [Apple Liquid Glass](https://docs.expo.dev/versions/v55.0.0/sdk/glass-effect/). The web island uses blur and highlights. Reduce Motion and Reduce Transparency are available in Settings.

To start a workout from scratch, use **My workouts** or the native app.

1. Choose a split and select **Recommended**, **Build my own** or **Start blank**. Pick a training day in **Today** and tap **Start workout**. Existing users can open **Split → Choose a split** between workouts. Changing the weekly plan leaves workout history intact.
2. Enter a weight and reps or choose **Bodyweight**. Tap **Complete set 1**. Rest starts immediately. Select **Mini Golf**, pull back anywhere on the course and release. Tap the top island to expand it.
3. The island keeps the timer visible. In the last five seconds the game pauses and the next exercise appears. At zero, the log returns with set 2 ready. A single extension can use only the time left before the original deadline plus 30 seconds.
4. Tap a checked set to edit it or undo. Choose **Finish** and **Save workout**. Start another workout to see the previous values. Suggestions require explicit completion.
5. Use **Progress** for dated workouts and individual lift charts. Game results stay in the rest games. In **Today** settings, turn games off for timer-only rests, change the unit between sessions or choose a game to launch automatically.

**Add exercise** beside the current lift adds a different exercise. **Add set** adds a row to the current one. Turn on **Save to weekly plan** to keep a new exercise next week. This starts on for blank days. Later additions to a planned routine default to the current session.

The day name filters exercises. Try Chest, Upper, Push, or Chest & Back. Full Body and unnamed routines show six common lifts and filters for all muscle groups. Search accepts names and abbreviations like RDL, OHP and DB. Choosing a match keeps the original lift history together. You can also type a custom name.

Run `npm run test:splits` against the running web app to check setup, touch input, mid-rest additions, countdown timing and workout history. The test uses Chrome by default. Set `TEST_BROWSER=webkit` for Playwright WebKit. Set `WEBKIT_BIN` only if the installed Playwright WebKit executable is outside the default location.

## Workout streak and reset

Today and the workout summary show your streak. Each local calendar day with a saved workout adds one, even if you save several sessions. A workout needs at least one logged set. Rest days leave the streak intact. A training day with no saved workout breaks the streak at local midnight, including while Setbreak is closed.

Today stays lime in the weekly calendar. Selecting another day shows it in orange. Browsing or canceling leaves your streak alone. Confirming **Start and reset streak** immediately resets it to zero, even if you discard that session. Saving the workout starts a new streak at one. Your calendar checkmarks and workout history stay intact.

Setbreak uses your weekly split for workouts saved before streak tracking was added. Future split edits apply from the date you make them.

**Settings → Reset everything → Erase all data** clears this browser or device's plan, exercises, workouts, active timer, streak, game progress and settings. The demo has separate storage. Resetting the demo leaves your own log alone.

## Mini Golf

Drag from anywhere on the board in the opposite direction of the shot. Pull farther for more power. The dots preview the first part of the path, including rebounds. Bring your finger back to where you started to cancel. A ball moving too fast can skip over the cup.

**Choose hole** opens three regions with six holes each and shows your lowest stroke counts. **Retry hole** starts that hole over. To try **07 · Twin Gates**, pull straight down to about 66% and release. Red bumpers kick the ball back, sand slows it down and water costs the shot. Arrows give a directional boost, purple rings teleport the ball and rotating blades deflect it. Touch the board to hold the blade angle while aiming. It turns again on release.

**Tournament** uses the same 18 holes in order. Switch games or return to the log at any time. A later rest in the same workout resumes the shot and scorecard. With the course redesign, an old unfinished hole restarts at its new tee with its existing stroke count and completed scores intact.

## Basketball Flick

Swipe up from the ball toward the hoop. A short swipe falls short. A longer, faster swipe can bank off the backboard. Aim diagonally as the starting spot changes. A clean swish earns three points, a basket off the rim or glass earns two, and consecutive baskets add up to three bonus points per shot. The circular arrow resets the run and keeps your best score.

## Guess the Calories

Choose **Mixed**, **Fast food** or **Everyday** during a rest. Read the amount under the food, type a calorie estimate or tap the 50-calorie controls, then check it for up to 100 points. An exact match earns 100. The score drops with the percentage error. The two menus track progress separately, so switching keeps your place. The [portion references](docs/references.md#guess-the-calories) and all 120 questions are bundled for offline play.

Run `npm run test:calories` against the running web app to check the demo workout, scoring, resuming, phone layouts and timer expiry.

## Letter Lift

Guess a five-letter word in six tries. A check means the letter is in place, an arrow means it belongs elsewhere, and a dash marks an unused letter. The keyboard keeps the strongest clue for each letter. After two misses, you can spend one point to reveal the first letter. Use the on-screen keys or a physical keyboard on the web.

## Plate Math

Choose **Plate Math** during a rest. The picture shows one end of the bar. Both ends carry the same plates. Add the visible plates, double the sum and add the indicated 45 or 35 lb bar once. Enter the total with the keypad or a physical keyboard and press **Check**. Each result shows the calculation.

For example, 45 + 25 + 10 + 2.5 is 82.5 lb on one side. With a 45 lb bar, the total is 82.5 × 2 + 45 = 210 lb. Plate Math always uses pounds, independently of the workout log.

Each correct answer earns 10 points. Every two correct answers add a plate per side, up to six. A miss keeps the same difficulty. **Start over** returns to the warm-up and keeps the best score. The game saves your load and partial answer across rests. Run `npm run test:plates` against the running web app to test both bars, all six difficulty levels and the next-set handoff.

## Repdoku

Pick **Repdoku** during rest. Place one kettlebell in each row, column and color. Kettlebells can't touch, even diagonally. Tap a bell to remove it. Dots show blocked tiles. Choose **Mark** or hold a tile to cross it out. **Undo** reverses your last move. The lightbulb gives three hints per level, including which bell to remove if you get stuck.

Solve a board for 10 points per kettlebell. The 60 puzzles grow from 5×5 to 10×10 and rotate on replay. Your board, marks and hints carry over between rests. Run `npm run test:repdoku` against the running web app to check touch and mouse controls, saved progress and the five-second countdown.

## Tower Stack

During rest, tap **Tower Stack**. Tap anywhere on the board when the moving slab lines up with the tower. The approach alternates between two diagonals. Each landing earns one point and trims the overhang. A perfect drop earns two points and preserves the platform. Every third consecutive perfect drop earns five points and restores some lost width and depth.

A miss ends the run. **Play again** starts a new tower and keeps your high score. Pause, restart or switch games without changing your rest deadline. Run `npm run test:stack` against the web app to check touch timing, scoring, transitions and expiry.

## Local development

Use Node 24 LTS with npm. A Mac with Xcode, command-line tools, CocoaPods and signing for a physical iPhone is required for iOS. For Android install Android Studio with SDK platform 36, platform-tools, a compatible emulator or USB debug device, and JDK 17. Configure ANDROID_HOME, JAVA_HOME and PATH. Follow the [Expo local environment setup](https://docs.expo.dev/get-started/set-up-your-environment/).

```sh
npm ci
npm run ios -- --device
# or
npm run android -- --device
```

Omit `-- --device` to use the default simulator or emulator. Run `npm start` to reconnect a development build to Metro. Rebuild after native changes. Expo Go lacks the custom session module. For a standalone local test without Metro, use a signed Release configuration on your device, for example `npx expo run:ios --configuration Release --device` or `npx expo run:android --variant release --device`. Keep signing keys out of the project. No publishing step is needed.

For a browser preview use `npm run web`. The browser uses local storage. Native data stays in SQLite and is separate from browser storage. Removing the app or clearing storage can erase workouts. No cloud backup or account recovery is provided by Setbreak.

## Verification

```sh
npm run typecheck
npm run lint
npm test
npm run build
npx expo install --check
npx expo export --platform ios --output-dir dist/ios
npx expo export --platform android --output-dir dist/android
```

For end-to-end tests install Google Chrome, run `npm run web -- --port 8081` and use `npm run test:web`, `npm run test:display` and `npm run test:phone` in another terminal. Set TEST_URL to a different origin to check the deployed build. The suites launch isolated browsers and write screenshots to ignored `.tmp/`. The display tests cover resizing during rest, scaled golf input and demo isolation. The phone tests cover interrupted transitions, four viewport presets and timer continuity. See [device verification and limitations](docs/verification.md).

Vercel runs `npm run build` and serves the generated `dist` directory. The build needs no secrets or database.

## How state works

- `src/workout.ts` stores an independent snapshot of a routine per session. History lookup uses the normalized exercise ID and set index from the latest completed matching workout. The source unit stays with each session.
- `src/storage.ts` migrates SQLite using user_version. A single-row snapshot keeps the active workout, deadlines, settings and checkpoints together. Saves are synchronous. Long histories will increase write cost.
- A rest has one origin and two possible deadlines. Foreground reconciliation, relaunch and input checks use absolute time. Device wall-clock changes can affect the countdown. A previously rested set cannot grant a second rest on redo.
- `src/games.ts` owns launch, input eligibility and retries. Motion loops run only for mounted active games. The current game model contains positions and velocities. It is saved at actions, lifecycle changes and periodically in motion. Abrupt termination can lose part of the last animation interval. Tournament progress belongs to the workout. Other unfinished puzzles can persist between workouts.
- Android media session access is opt-in. The module handles only the two supported player packages. No audio playback, ducking, unrelated notification processing or metadata persistence is used.

See [design and content references](docs/references.md) and the [roadmap](docs/roadmap.md).
