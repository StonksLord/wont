# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Start
npx expo start --tunnel

## Supabase: dev and prod

Two projects. Local dev and Expo Go use **dev**; EAS `preview` and `production` builds use **prod**. Try everything on dev first.

| | Project | Ref | Region |
| --- | --- | --- | --- |
| dev | `wont` | `ckzfykkrdrfmscuntomw` | eu-west-1 |
| prod | `wont-prod` | `yhitvstlzpkhpddongyk` | ap-southeast-2 |

- The app reads `EXPO_PUBLIC_SUPABASE_URL` / `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: from `.env.local` locally (dev values), from EAS environment variables in builds (`eas.json` maps each profile to an EAS environment: `development` -> dev, `preview` and `production` -> prod). Check them with `npx eas-cli env:list --environment production`.
- Schema changes only go through migrations: add a file to `supabase/migrations/`, then `npx supabase@2 db push --linked`. Never edit tables in the dashboard.
- The CLI is linked to dev by default. To push to prod: `npx supabase@2 link --project-ref yhitvstlzpkhpddongyk`, `db push --linked`, then link back to dev (`--project-ref ckzfykkrdrfmscuntomw`). Prod's database password is in the team's password manager.
- Deploy the scanner to both after changing it: `npx supabase@2 functions deploy scan --use-api --project-ref <ref>`.
- Scanner secrets: `npx supabase@2 secrets set --env-file supabase/functions/.env --project-ref <ref>`.

## Session Start — Read This First

Do these at the start of every session, before writing any code:

1. Re-read this file top to bottom. It is short on purpose.
2. Refresh the folder structure with a glob of `src/**/*`. Do not trust memory of where files live; the layout below is a snapshot and the app is growing.
3. Re-read the Design System, Colour Palette, Typography, Spacing, and Layout sections below before touching any UI.
4. Skim `src/theme/` (`colors.ts`, `typography.ts`, `spacing.ts`). The tokens in code are canonical and win over any doc, including `docs/design-brief.md`.
5. Building a new screen or changing a screen's structure? Read `docs/design-brief.md` first. It has screen-by-screen layouts and exact copy.
6. Check `package.json` before using any Expo or library API. Installed SDK is Expo 58 (upgraded from 54 because Expo Go only runs the latest SDK); AGENTS.md links v57 docs, so verify against v58.
7. Reuse components from `src/components/` before creating new ones.
8. Writing any user-facing text? Re-read Voice and Copy below. It is strict.

## What this app is

Wont is a gentle iOS habit tracker built with Expo / React Native, centered on Pengy, a soft penguin mascot. The emotional goal is "small habits without guilt." It must never feel like a gym tracker, corporate dashboard, or generic AI-generated startup UI. Full product spec (screen-by-screen layouts and copy) is in `docs/design-brief.md`.

## Gamification: on hold

There is no gamification in the app right now: no streaks, points, levels, or rewards. It was taken out until the design is settled, so don't add any back without being asked. Completions are still stored by date in `habit_completions` (with `verified` for photo checks), so a future system can be built from real history. Whatever comes back must keep the spirit of the app: no penalties, no countdowns, no loss aversion. The pebbles on Home are just progress dots, one per habit today.

## Tech stack

Update this section whenever a dependency is added, removed, or upgraded.

| Layer | Choice | Notes |
| --- | --- | --- |
| Framework | Expo SDK 58, React Native 0.88, React 19.3 | AGENTS.md points at v57 docs; installed SDK is 58. Verify APIs against the installed version. RN 0.88 removed `StyleSheet.absoluteFillObject`; spread `StyleSheet.absoluteFill` instead. Expo Go on the App Store only supports the newest SDK, so upgrade with `npx expo install expo@^NN --fix` when it moves on. |
| Language | TypeScript ~6.0 | Strict-ish; keep everything typed. |
| Navigation | React Navigation 7 | `native-stack` for the auth flow and the main stack (Add opens as a modal); `material-top-tabs` pinned to the bottom for the main tabs, so tabs are swipeable. Needs `react-native-pager-view`. |
| Fonts | `@expo-google-fonts/nunito` + `expo-font` | Loaded in `App.tsx` before render. |
| Icons | `@expo/vector-icons` (Ionicons, MaterialCommunityIcons) | Habit icons resolve through `src/data/habitIcons.tsx`, not ad-hoc. |
| Graphics | `react-native-svg` | Used by `WontLogo`. Pengy poses are PNGs in `assets/pengy/`. |
| Camera | `expo-image-picker` + `expo-image-manipulator` | Photo-check capture (camera only, no gallery in prod) and client-side resize to 1024px before upload. Config plugin in `app.json` sets the camera permission copy. |
| State | React contexts in `src/context/`, derived values in `src/hooks/` | `AuthContext` wraps the Supabase session plus the `profiles` row as an `AppUser`; `signIn(email, password)` / `signUp(name, email, password)` are async and resolve to a gentle message, `loading` covers the launch session check, `user !== null` is the signed-in check. `HabitsContext` loads habits plus today's completions on sign-in and writes optimistically, rolling back with `syncError` on failure. |
| Database + auth | Supabase (`@supabase/supabase-js` + `expo-sqlite` localStorage for the session) | Client in `src/services/supabase.ts`; all row mapping in `src/services/habitsApi.ts` (screens never see column names). Schema lives in `supabase/migrations/` with RLS on every table; types in `src/types/database.ts` (regenerate with `npx supabase gen types typescript --linked`). Completions are one row per habit per **local** day (`local_date`, from `src/services/dates.ts`), never a `done` flag. Photos are never stored, only the verdict (`scan_results`). Env: `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, from root `.env.local` (dev) or EAS env vars (builds, prod); see "Supabase: dev and prod". Never ship a secret/service-role key in the app. |
| Backend | Supabase Edge Function `scan` (`supabase/functions/scan/index.ts`) | Deno function that verifies habit photos with the Claude API (`claude-opus-4-8` vision + structured outputs). Temporary fallback: OpenAI is used while no `ANTHROPIC_API_KEY` secret is set (billing workaround); set `ANTHROPIC_API_KEY` + `SCANNER_PROVIDER=anthropic` once credits work. Provider keys are Supabase secrets (`npx supabase@2 secrets set --env-file supabase/functions/.env`), never in the app. Rejects requests without a real user's access token (checked with `auth.getUser`) and logs the verdict to `scan_results` as that user. The app calls `<EXPO_PUBLIC_SUPABASE_URL>/functions/v1/scan` from `src/services/scanner.ts`. Excluded from the app's `tsconfig.json`. Logs: Supabase dashboard > Edge Functions > scan. |
| Testing / linting | None configured | Don't assume a test runner exists. |

Commands: `npm start` (Expo dev server), `npm run ios`, `npm run android`, `npm run web`.

## Folder structure

```
wont/
├── App.tsx                      # Loads Nunito, wraps RootNavigator in AuthProvider + HabitsProvider
├── index.ts                     # Expo entry point
├── app.json                     # Expo config
├── docs/
│   └── design-brief.md          # Full product spec: every screen's layout and copy
├── assets/
│   ├── icon.png, splash-icon.png, favicon.png, android-icon-*.png
│   └── pengy/                   # Mascot art: pengy-wave, pengy-face, pengy-heart, pengy-star (.png)
├── pengy images/                # Reference mockups (design source, not bundled). Gitignored: local only, not in the repo
├── supabase/
│   ├── migrations/              # SQL schema + RLS policies. The source of truth for the database
│   └── functions/
│       ├── scan/index.ts        # Edge Function: photo check (Claude vision, OpenAI fallback), logs the verdict
│       └── .env                 # Local copy of the provider keys for `supabase secrets set --env-file`. Gitignored
└── src/
    ├── theme/                   # Design tokens. The only source of colors, fonts, spacing, radii, motion.
    │   ├── index.ts             # Re-exports everything; import from '../theme'
    │   ├── colors.ts
    │   ├── typography.ts        # fonts + typography presets
    │   ├── spacing.ts           # spacing + radii
    │   ├── motion.ts            # animation durations, easing, gentle spring config, scanner sweep
    │   └── color-utils.ts       # hexToRgba(hex, alpha)
    ├── components/              # Shared UI. Reuse before building new.
    │   ├── Screen.tsx           # SafeAreaView wrapper: cream background, horizontal padding, optional scroll
    │   ├── Card.tsx             # White or pale-blue card, thin border, soft tinted shadow
    │   ├── PrimaryButton.tsx    # Full-width pill, buttonBlue, animated press scale
    │   ├── SecondaryButton.tsx  # White with light border, animated press scale
    │   ├── TextLink.tsx
    │   ├── TextField.tsx        # Rounded input, light border
    │   ├── BackButton.tsx       # IconButton with a back chevron
    │   ├── HabitRow.tsx         # Row opens the habit; check circle toggles (camera glyph for photo habits)
    │   ├── Pebble.tsx           # One oval progress dot: plain (done) / empty (not yet)
    │   ├── PebbleRow.tsx        # A gathered, slightly tilted row of pebbles (Home's progress path)
    │   ├── EmptyState.tsx       # In-card empty state: optional Pengy, title, message, optional primary action
    │   ├── HabitListPlaceholder.tsx # Still placeholder rows shaped like HabitRow, shown in a Card while habits load
    │   ├── FormError.tsx        # Soft peach note for form errors. Never red text
    │   ├── FormSwitchRow.tsx    # On/off sibling of FormPickerRow for the Add form
    │   ├── FadeInView.tsx       # Mount animation: fade up 8px, use for list rows and screen entrances
    │   ├── PopIn.tsx            # Mount animation: gentle spring scale-in, use for checkmarks and badges
    │   ├── BottomSheet.tsx      # Animated modal sheet: backdrop fade + sheet fade-up. Use for all sheets.
    │   ├── IconButton.tsx       # The 40pt bordered icon-circle. Use for every small icon action.
    │   ├── FormInputRow.tsx     # Labeled input row for the Add form
    │   ├── FormPickerRow.tsx    # Standalone tappable row that opens an OptionSheet (own border, for the Add form)
    │   ├── SettingsRow.tsx      # Flat icon + label + optional value/chevron row. For lists inside a shared Card.
    │   ├── OptionSheet.tsx      # Option picker built on BottomSheet
    │   ├── ScanSheet.tsx        # Photo-check flow: camera -> photo with sweep while scanning -> verdict. Retry offers "Count it without a photo". Fails open when the scanner is unreachable.
    │   ├── WontLogo.tsx         # Lowercase "wont" wordmark (SVG)
    │   └── Pengy.tsx            # <Pengy pose="wave|face|heart|star" size={n} />
    ├── context/
    │   ├── AuthContext.tsx      # Supabase session + profile as AppUser | null; useCurrentUser() reads it inside the signed-in tree
    │   └── HabitsContext.tsx    # Habit + NewHabitInput types, loads from Supabase; toggleHabit, setHabitDone(id, done, verified), addHabit (async), loading, syncError
    ├── hooks/
    │   ├── useProfileStats.ts   # Derives Profile's figures (today card, stat rows) from habits + user. Screens render, hooks compute.
    │   ├── useTodayProgress.ts  # Greeting, date, done count, hint copy, per-habit pebble path
    │   ├── useHabitCheck.ts     # What tapping a check does: photo habits open ScanSheet, others toggle
    │   ├── useHabitFilter.ts    # Today's All / To do / Done filter; rows stay put until the filter is re-picked
    │   └── useHabitDetail.ts    # A habit plus the fact rows for its detail page
    ├── data/
    │   ├── habitIcons.tsx       # HabitIconKey registry mapping to Ionicons/MCI glyphs
    │   ├── habitOptions.ts      # Picker options: habit colors, categories, frequencies, goals
    │   ├── comingSoon.ts        # Every reachable-but-unbuilt section and its copy. Delete an entry when it gets a real screen.
    │   └── profileMenu.ts       # The Profile settings list as data. Add or reorder rows here, not in the screen.
    ├── types/
    │   └── database.ts          # Supabase table types, mirrors supabase/migrations
    ├── services/
    │   ├── supabase.ts          # The one Supabase client (session persisted via expo-sqlite localStorage)
    │   ├── habitsApi.ts         # Habits + completions queries; maps rows <-> the app's Habit type
    │   ├── dates.ts             # localToday(), device timezone, time/date conversions
    │   ├── habitPhoto.ts        # Camera capture (library fallback on simulator in dev) + resize to 1024px JPEG base64
    │   └── scanner.ts           # POSTs habit name + photo to the `scan` Edge Function with the user's token, returns {completed, confidence, reason}
    ├── navigation/
    │   ├── RootNavigator.tsx    # Auth state → AuthNavigator or MainNavigator
    │   ├── AuthNavigator.tsx    # Stack: Welcome, Login, Register, ComingSoon
    │   ├── MainNavigator.tsx    # Stack wrapping the tabs; Add is a modal; HabitDetail, ComingSoon are pushed
    │   ├── MainTabNavigator.tsx # Swipeable bottom tabs: Home, Today, Insights, Profile, with a custom tab bar
    │   └── types.ts             # Param list types for all three navigators
    └── screens/
        ├── WelcomeScreen.tsx
        ├── LoginScreen.tsx
        ├── RegisterScreen.tsx
        ├── HomeScreen.tsx       # Greeting, progress card with Pengy, habit list
        ├── TodayScreen.tsx      # Date, filter chips, habit list with check circles
        ├── AddScreen.tsx        # New habit form
        ├── HabitDetailScreen.tsx # One habit: hero card, about, facts, Mark as done / Take a photo
        ├── ComingSoonScreen.tsx # Shared page for unbuilt sections, driven by data/comingSoon.ts
        ├── InsightsScreen.tsx
        ├── ProfileScreen.tsx    # Identity, today card, stat rows, settings list, log out
        └── PlaceholderScreen.tsx
```

## Colour palette

Canonical values live in `src/theme/colors.ts`. Never type a hex in a component; import `colors`.

| Token | Hex | Use |
| --- | --- | --- |
| `background` | `#FAF8F3` | Default screen background (warm cream) |
| `backgroundAlt` | `#FFFDF8` | Alternate warm off-white |
| `textPrimary` | `#4F5F7C` | Headings and body text (soft blue-grey, never black) |
| `textSecondary` | `#7C8AA5` | Subtitles, captions, inactive tabs |
| `softBlue` | `#B7C6E6` | Soft blue accents |
| `paleBlue` | `#E8EEF8` | Pale card surfaces (`Card tone="pale"`), chips |
| `buttonBlue` | `#5F8DDB` | Primary buttons, links, active tab, progress accents |
| `buttonText` | `#FFFFFF` | Text on blue buttons |
| `yellow` | `#F7C948` | Warm accent, small doses only (never a background) |
| `peach` | `#F7CFC4` | Soft secondary accent |
| `card` | `#FFFFFF` | White card surfaces |
| `border` | `#E8EAF0` | Thin borders and dividers |

Habit accent colors (user-pickable, in `src/data/habitOptions.ts`): `#5F8DDB` blue, `#7BC9A6` green, `#F7C948` yellow, `#F0876A` coral, `#B7A6E0` lavender, `#6FC7C9` teal. These are the only hex values allowed outside the theme, and only for habit accents.

Need transparency? Use `hexToRgba(colors.x, alpha)` from the theme. Do not hand-write rgba values.

## Typography

Nunito everywhere, loaded via `@expo-google-fonts/nunito`. Tokens live in `src/theme/typography.ts`.

Fonts: `regular` (400), `medium` (600 SemiBold), `bold` (700), `extraBold` (800).

| Preset | Font | Size / line height | Use |
| --- | --- | --- | --- |
| `h1` | extraBold | 28 / 36 | Screen hero titles |
| `h2` | bold | 22 / 30 | Screen titles, big numbers |
| `h3` | bold | 18 / 26 | Section titles |
| `body` | regular | 16 / 24 | Body text |
| `bodyMedium` | medium | 16 / 24 | Emphasised body, hints |
| `caption` | regular | 14 / 20 | Labels, small detail. This is the smallest text in the app. |
| `button` | bold | 17 / 22 | Button labels |

Usage: spread a preset and add a theme color, e.g. `{ ...typography.h2, color: colors.textPrimary }`. Never set `fontSize`, `fontFamily`, or `lineHeight` directly, and never go below 14pt.

## Spacing and radii

From `src/theme/spacing.ts`.

- Spacing scale: `xs` 4, `sm` 8, `md` 16, `lg` 24, `xl` 32, `xxl` 48. All margins, paddings, and gaps come from this scale.
- Radii scale: `sm` 16, `md` 20, `lg` 24, `xl` 28, `pill` 999. Nothing in the app has a corner radius below 16 except perfect circles (icon buttons, check circles), which use half their size.
- Defaults that are already baked in: `Screen` pads horizontally with `spacing.lg`; `Card` uses `radii.lg` and pads with `spacing.lg`; primary buttons are `radii.pill`.

## Layouts

- Every screen starts with `<Screen>` (add `scroll` for scrollable content). It provides the safe area, cream background, and horizontal padding. Do not build screens from raw `View` + `SafeAreaView`.
- Standard anatomy, top to bottom: header (title plus optional subtitle or icon button), then stacked `Card`s separated by `spacing.lg`, then at most one `PrimaryButton`. Calm vertical flow; no dense grids, no two-column dashboards.
- One primary action per screen. Everything else is a `SecondaryButton` or `TextLink`.
- Cards are the main surface: white (`Card`) for lists and content, pale blue (`Card tone="pale"`) for the highlighted card on a screen (like Home's progress card). One pale card per screen at most.
- Lists live inside a single card (see `HomeScreen`), one `HabitRow` per item, not one card per item.
- Bottom tabs: Home, Today, Insights, Profile. Four evenly spaced icon-plus-label items on a white bar, active in `buttonBlue` and inactive in `textSecondary`. Adding a habit is not a tab: it is an `IconButton` in the Home and Today headers that opens the Add screen as a modal.
- Pengy appears via `<Pengy pose size>` only where the moment earns it: welcome, empty states, celebrations, encouragement, the Home progress card. Not on every screen.
- Touch targets are at least 40pt (the 40pt bordered icon-circle from `HomeScreen` is the pattern for small icon buttons).

## Anti-Generic Guardrails

**Colours**

- Never hardcode a hex or rgba in a component. Every color imports from `src/theme` (the one exception: habit accent hexes in `src/data/habitOptions.ts`).
- Never pure black or pure grey text. Text is always `textPrimary` or `textSecondary` blue-grey.
- No purple, indigo, or neon anywhere in the UI. (`#B7A6E0` lavender exists only as a user-pickable habit accent, never as UI chrome.)
- Yellow and peach are seasoning, not structure: small icons, tiny highlights. Never a button, background, or large surface.
- Derive tints with `hexToRgba(colors.x, alpha)`; do not invent new colors mid-build.

**Typography**

- Every `Text` gets a `typography` preset plus a theme color. No raw font sizes, no system font fallbacks, no fonts other than Nunito.
- Headings are bold or extraBold; body stays regular. Don't bold everything: contrast between weights is what makes it feel calm.

**Shadows**

- Shadow color is always `#4F5F7C` (the blue-grey ink), never black.
- Two sanctioned shadows only. Resting card: offset (0, 4), opacity 0.06, radius 12, elevation 2. Floating element (the raised Add button): offset (0, 4), opacity 0.2, radius 8, elevation 4. Do not invent a third.
- Borders do half the work: cards always pair the soft shadow with a 1pt `colors.border` border.

**Corners**

- Radii come from the `radii` scale only. No sharp corners, no timid 4pt or 8pt rounding. Buttons are pills; cards are `radii.lg`.

**Animations**

- Animate `transform` and `opacity` only, with the built-in `Animated` API and `useNativeDriver: true`. No layout-thrashing animated width/height/color. No reanimated or other animation libraries.
- Durations, easing, and spring config come from `motion` in `src/theme` (`durationPress` 90, `durationFast` 140, `durationBase` 220, `easeOut`, `gentleSpring`). Do not invent new timings. The single exception is `durationSweep` (1600), the scanner's sweep across the photo, which is the only loop in the app and runs only while a scan is in flight.
- Gentle and quick: under 300ms, soft ease-out. Nothing bouncy, looping, or attention-seeking. Pengy never vibrates, spins, or bounces for attention.
- Reuse the motion components: `FadeInView` for entrances (rows stagger with `delay={Math.min(index * 40, 200)}`), `PopIn` for checkmarks and badges, `BottomSheet` for sheets. Tab switches are the pager's own horizontal slide; leave it alone rather than layering another transition on top.
- Avoid `LayoutAnimation`; it is unreliable on the new architecture.

**Interactive states**

- Use `Pressable` with a pressed style on every touchable. House style: pressed drops opacity to 0.85 (primary) or 0.7 (everything else), disabled to 0.5.
- Buttons also scale: press-in to 0.97 over `motion.durationPress`, release back with `motion.gentleSpring` (see `PrimaryButton`). No bare `TouchableOpacity` with defaults, no touchables with zero feedback.

**Pengy and imagery**

- Pengy renders only through `<Pengy pose>`. Never stretch, tint, recolor, flip, or filter the art, and never source Pengy images directly in a screen.
- New poses go through `assets/pengy/` plus the `Pengy` component; check `pengy images/` mockups for how a pose should feel.

**Empty and loading states**

- No screen state is ever blank. Empty states get gentle copy from the design brief (and sometimes Pengy), plus one soft action.
- No spinners for content areas. If loading states become real when the backend lands, use calm placeholder cards shaped like the content.

## Hard Rules — Non-Negotiable

- **Never** hardcode a color, font, spacing, or radius value that exists as a token. Import from `src/theme`.
- **Never** install a UI kit or styling library (NativeBase, React Native Paper, Tamagui, gluestack, styled-components). Build from `src/components`.
- **Never** use gradients, glassmorphism, heavy blur, dark/cyber styling, or neon. Purple is banned as UI chrome.
- **Never** ship black text, black shadows, or black borders.
- **Never** put more than one primary button on a screen.
- **Never** create a new component before checking `src/components/` for an existing one.
- **Never** hardcode a not-yet-real value (a name, email, streak, join date) inside a screen. It goes in `src/data/placeholders.ts` (create it if it doesn't exist) so there is one list of what still needs wiring.
- **Never** compute a screen's figures inline in the screen. Derive them in a `src/hooks/` hook and let the screen render the result.
- **Never** build or restructure a screen without reading `docs/design-brief.md` first.
- **Never** use an Expo/library API without confirming it exists in the installed versions (`package.json`, Expo SDK 58).
- **Never** use em dashes, emojis, or guilt language in user-facing copy. See Voice and Copy.

## Voice and copy (strict)

All user-facing text sounds like a kind friend, not a productivity coach:

- No em dashes. No emojis. Short, warm, simple sentences.
- Never guilt the user. No "You failed" or "You broke your streak." Use soft recovery language: "It's okay to miss a day." "Small steps still count."
- Banned copy style: "Unlock your full potential", "Crush your goals", "Transform your life", "Supercharge", "Embark on your journey", "Seamlessly", "Achieve greatness".
- Good copy style: "Gentle habits. Real progress.", "Ready for a gentle day?", "No pressure. Just try again tomorrow.", "Rest is part of progress."
- The wordmark is lowercase "wont".
