# Verification record

## Checked locally

- The automated suite covers 120, 150, 180 and invalid seconds, a late extension, a second expiry, early exit, stale input, disabled alerts, undo and redo, two workouts, unit conversion and matching previous sets.
- Deterministic golf tests play all 18 holes at 30, 60 and 120 frames per second. They check the gap on Twin Gates, the width of a dumbbell’s grip and both ends, cup entry speed, slower rebounds, fixed banks in the guide, rotating barbells excluded from the guide, portals, boosters, retries, scorecard totals and migration of saved Tournament shots. The Chrome test inspects both rendered dumbbells, makes a touch putt through the center and checks the saved personal best.
- Fitness Trivia tests play two full decks, including wrong answers, repeated taps, reloads, switching games and finishing workouts. They check migration of the original ten questions and removal of a retired game from active rests, favorites and auto-play. Run `npm run test:trivia` against the web build to check answer feedback and the final question at four phone sizes.
- Calorie tests cover two complete cycles for each mode, switching categories, score resets, previous menu saves and workout changes. The browser checks cover the game icons, calorie estimates, menu progress and timing.
- Letter Lift tests cover all 1,000 words across two shuffles, cycling after wins and losses, duplicate letters, saved boards from the 42-word list, and continuing after a workout. Run `npm run test:letters` to check hints, touch input, keyboard play, reload and the last round on a small screen.
- Repdoku tests solve all 1,000 boards and check that each has a unique answer and connected regions. They reject duplicate layouts even after rotations, reflections or color changes. Two full cycles cover saved progress, and migration tests include rotated boards from older saves. The browser suite checks the last puzzle and reshuffling on a small screen.
- Split tests cover all eight weekly presets, including Anterior / Posterior and Bro split, exercise filters and retaining workout history when replacing a plan.
- Other game tests cover scoring and collision rules.
- The Chrome suite uses React Native Web at 393 × 852 with additional logging checks at 375 × 667 and 430 × 932. It creates a plan, logs sets, opens every game and the scorecard, interacts with the games, opens the island, advances time, checks both expiries, reloads, edits a second session and switches to kg. The app contains no shortened timer.
- The web screens were compared with the phone design. Corrections included set field width, SVG taps, compact controls and a missing pause glyph in the prototype.
- Metro exported both mobile bundles. Expo generated Android sources and discovered the local module. The Windows host lacked Java, Android SDK, attached test phones, Xcode and an iOS simulator. Gradle stopped before compilation. The bundles do not prove the native builds run.

## Playback support

| Device and player | Play | Pause | Previous | Next | Track changes |
| --- | --- | --- | --- | --- | --- |
| Android Spotify | unverified | unverified | unverified | unverified | unverified |
| Android YouTube Music | unverified | unverified | unverified | unverified | unverified |
| iOS Spotify | system only | system only | system only | system only | unavailable |
| iOS YouTube Music | system only | system only | system only | system only | unavailable |

Android uses [MediaSessionManager](https://developer.android.com/reference/android/media/session/MediaSessionManager) with an enabled notification listener and [TransportControls](https://developer.android.com/reference/android/media/session/MediaController.TransportControls). The OS permission is broad. The listener has no notification handlers. The session manager filters by package and the island shows only advertised commands and available metadata. Art uses a local content URI when available. A dispatched command can still be ignored by a provider. The app neither requests audio focus nor sends a command on game transitions.

Apple's [remote command center](https://developer.apple.com/documentation/mediaplayer/mpremotecommandcenter) receives commands for an app's player. The [system music player](https://developer.apple.com/documentation/mediaplayer/mpmusicplayercontroller/systemmusicplayer) targets Music. Neither provides a documented way to select these two third-party sessions. [Spotify App Remote](https://developer.spotify.com/documentation/ios) supports authorized control, but [Spotify Developer Policy §III](https://developer.spotify.com/policy) excludes games including trivia. With games bundled, treat SDK eligibility as unresolved without explicit provider clearance. No Spotify Platform SDK or token is used. Android OS transport is independent of the Spotify Platform. No provider endorsement or clearance is claimed.

The [YouTube API directory](https://developers.google.com/youtube/apis) offers video embeds and data APIs. No documented external YouTube Music session remote for iOS was identified. [YouTube policies](https://developers.google.com/youtube/terms/developer-policies) exclude hidden background players. The iOS island directs the listener to Control Center. This fallback provides no in-app remote control.

## Physical device checks still required

1. Build locally. First try no player, then deny notification access. Check that logging, callbacks and the timer work. On Android open the island, read the disclosure and grant notification access if desired.
2. Separately start Spotify and YouTube Music in the provider app. Return to Setbreak. Confirm title, artist and state on Android. During lifting and again during golf, test pause, play, next and previous. Check the provider itself after each action. An early previous command can restart the current track. A disabled action may reflect the listener's entitlement. The optional development function in `tests/device-probe.ts` compares real session snapshots around one action. It does not log metadata.
3. Change songs using headphones. Try switching when both sessions exist, revoke access and reconnect. Confirm the clock never resets and that play continues through rest expiry. On iOS repeat using Control Center and record the limitation.
4. Check both platforms in airplane mode after installation with a standalone build. Test keyboard reach, screen readers, large text, reduced motion and transparency, app backgrounding, force quit, SQLite recovery, reminders granted and denied, and both haptics. Verify the ball resumes from a checkpoint without advancing through lifting time. Compare native screens with the design on small and large devices.

Hardware playback, provider entitlements, physical haptics, real notification delivery, native keyboard placement, native screenshots and native accessibility behavior remain unverified.
