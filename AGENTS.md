This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## Miga product rules

Miga is an Android-only, offline app that tracks products opened in the fridge and how long each lasts once opened.

- UI: Expo UI Jetpack Compose (`@expo/ui/jetpack-compose`) inside `src/ui/screen.tsx`; icons from `@expo/material-symbols`.
- Palette: seed `#8B5A2B` plus fixed overrides in `src/ui/theme.ts`: light tan "miga" background (`#F3E7D7`) and dark brown "corteza" primary (`#5C3A1E`); dark mode inverts it. Always read colors through `useAppColors()`. Light/dark follow the system.
- Android only: no iOS config or assets.
- Color means expiry status only: fine = neutral, soon = fixed orange + `schedule` icon, expired = `error` role + `error` icon. Always pair color with text.
- Categories are identified by icon only (`src/products/ui/categories.ts`), never by color.
- "Soon" threshold: `clamp(ceil(shelfLifeDays * 0.15), 2, 7)` days (`src/products/domain/expiry.ts`).
- Dates are local calendar days stored as `YYYY-MM-DD`.
- Persistence: one JSON snapshot in `expo-sqlite/kv-store`; no backend.
- Catalog shelf lives are conservative suggestions; the product label always wins.
- User-facing copy is Spanish (Spain, `tú`); code and comments are English.

Layout: `src/products/domain` (pure rules, tested with Jest), `src/products/infrastructure` (storage), `src/products/ui` (presentation helpers), `src/app` (routes).
- Typography: Fraunces SemiBold (`TITLE_FONT`, loaded in `src/app/_layout.tsx`) for screen and dialog titles only; everything else uses Roboto.
- Navigation: `src/app/(tabs)` uses native Material tabs (`expo-router/native-tabs`): Inicio and Ajustes. `add` is a root stack screen above the tabs.
- Backup: export shares a versioned JSON file (`src/products/backup.ts`); restore validates the whole file first and asks for confirmation before replacing data.
- Package manager: npm only (keep a single lockfile).
