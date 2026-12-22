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

**Anterior / Posterior** alternates front and back workouts on Monday, Tuesday, Thursday and Friday. **Bro split** trains chest, back, legs, shoulders and arms from Monday through Friday. Both support recommended exercises, building your own plan and starting blank.

The day name filters exercises. Try Chest, Upper, Push, or Chest & Back. Full Body and unnamed routines show six common lifts and filters for all muscle groups. Search accepts names and abbreviations like RDL, OHP and DB. Choosing a match keeps the original lift history together. You can also type a custom name.

Run `npm run test:splits` against the running web app to check setup, touch input, mid-rest additions, countdown timing and workout history. The test uses Chrome by default. Set `TEST_BROWSER=webkit` for Playwright WebKit. Set `WEBKIT_BIN` only if the installed Playwright WebKit executable is outside the default location.

## Workout streak and reset

Today and the workout summary show your streak. Each local calendar day with a saved workout adds one, even if you save several sessions. A workout needs at least one logged set. Rest days leave the streak intact. A training day with no saved workout breaks the streak at local midnight, including while Setbreak is closed.

Today stays lime in the weekly calendar. Selecting another day shows it in orange. Browsing or canceling leaves your streak alone. Confirming **Start and reset streak** immediately resets it to zero, even if you discard that session. Saving the workout starts a new streak at one. Your calendar checkmarks and workout history stay intact.

Setbreak uses your weekly split for workouts saved before streak tracking was added. Future split edits apply from the date you make them.

**Settings → Reset everything → Erase all data** clears this browser or device's plan, exercises, workouts, active timer, streak, game progress and settings. The demo has separate storage. Resetting the demo leaves your own log alone.

## Mini Golf

Drag anywhere on the course opposite the direction you want to putt. Pull farther for more power and bring your finger back to the starting point to cancel. The dots show the first part of your shot, including banks off fixed obstacles. Aim off a dumbbell’s narrow grip or its wider ends. Rotating barbells stay out of the preview. Touch the board to hold the bar still while aiming. It turns again on release.

The ball needs to be rolling slowly when it reaches the rim. A fast shot skips over the cup and can still drop if it banks back at a slower speed. On **07 · Twin Gates**, try pulling straight down to about 61% power. Weight plates kick the ball back, sand slows it down and water costs a stroke. Arrows give a directional boost and purple rings teleport the ball.

**Choose hole** opens the scorecard. Tap any of the 18 holes to play, or use **Retry hole** to start the current hole over. Each score shows your lowest stroke count this workout and your all-time best. The total against par counts each completed hole once. You can switch games or return to the log and pick up the shot during your next rest. The workout scorecard clears when the workout ends. Personal bests carry over.

## Basketball Flick

Swipe up from the ball toward the hoop. A short swipe falls short. A longer, faster swipe can bank off the backboard. Aim diagonally as the starting spot changes. A clean swish earns three points, a basket off the rim or glass earns two, and consecutive baskets add up to three bonus points per shot. The circular arrow resets the run and keeps your best score.

## Fitness Trivia

Pick one of three answers to earn a point. The kettlebell host reveals the correct answer and a short explanation. Tap **Next question** when ready. Each deck has 150 questions across training, muscles, equipment, exercises, nutrition and cardio.

Each question appears once per deck, including ones you miss. The current card, choices, answer and score stay on this browser or app installation between sets and workouts. The demo uses a separate tab session. **Shuffle all questions** becomes available after the final answer and starts a new score. Resetting all app data also clears Trivia.

## Guess the Calories

Choose **Mixed**, **Fast food** or **Everyday** during a rest. Each food has its own generated image. Use the serving size printed below it for your estimate. Enter calories or tap the 50-calorie controls, then check your answer. An exact match earns 100 points. The score drops with the percentage error. The [portion references](docs/references.md#guess-the-calories), images and all 120 questions are bundled for offline play.

The three modes share one 120-food cycle. Switching to a different food counts the previous one as seen, even if you skipped the guess. When you finish a category, a checkmark appears on its tab and the game continues with the other category. The menu reshuffles after all 120 foods. Your place is saved on the same browser or app installation across workouts, even if you use **Reset score**.

Run `npm run test:calories` against the running web app to check the demo workout, scoring, resuming, phone layouts and timer expiry.

## Letter Lift

Guess a five-letter word in six tries. A check means the letter is in place, an arrow means it belongs elsewhere, and a dash marks an unused letter. The keyboard keeps the strongest clue for each letter. After two misses, you can spend one point to reveal the first letter. Use the on-screen keys or a physical keyboard on the web.

Each new shuffle starts with a fitness word and mixes in one every four rounds. The 1,000 answers include 250 words related to workouts, sports, the body and nutrition. Wins and misses both count toward finishing the list. The current board and remaining words stay on this browser or app installation between workouts. After the last puzzle, **Shuffle all words** starts a new order and keeps your points.

## Repdoku

Pick **Repdoku** during rest. Place one kettlebell in each row, column and color. Kettlebells can't touch, even diagonally. Tap a bell to remove it. Dots show blocked tiles. Choose **Mark** or hold a tile to cross it out. **Undo** reverses your last move. The lightbulb gives three hints per level, including which bell to remove if you get stuck.

Solve a board for 10 points per kettlebell. Repdoku has 1,000 distinct puzzles from 5×5 to 10×10. The first board teaches the rules, then short runs of puzzles progress from smaller to larger boards. Each puzzle appears once per shuffle. **Shuffle all puzzles** starts a new order after the last one and keeps your score and level. The current board, marks, undo history, hints and remaining puzzles stay on this browser or app installation between workouts. Run `npm run test:repdoku` against the running web app to check touch and mouse controls, saved progress and the five-second countdown.

## Plate Stack

During rest, tap **Plate Stack**. Tap anywhere on the board when the moving weight plate lines up with the stack. The gym changes light every eight plates. The approach alternates between two diagonals. Each landing earns one point and trims the overhang. A perfect drop earns two points and keeps the full plate. Every third consecutive perfect drop earns five points and restores some lost width and depth.

Plate labels follow the remaining area, from 45 lb at full size down to 2.5 lb on the smallest plates. Restoring width and depth can bring the weight back up. Mini Golf uses the same scale for its plate bumpers.

A miss ends the run. **Play again** starts a new stack and keeps your high score. Pause, restart or switch games without changing your rest deadline. Run `npm run test:stack` against the web app to check touch timing, scoring, transitions and expiry.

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
- `src/games.ts` owns launch, input eligibility and retries. Motion loops run only for mounted active games. The current game model contains positions and velocities. It is saved at actions, lifecycle changes and periodically in motion. Abrupt termination can lose part of the last animation interval. The golf scorecard belongs to the workout. Unfinished games can persist between workouts.
- Android media session access is opt-in. The module handles only the two supported player packages. No audio playback, ducking, unrelated notification processing or metadata persistence is used.

See [design and content references](docs/references.md) and the [roadmap](docs/roadmap.md).
