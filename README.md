# Expense Tracker

A personal expense tracker: a **React Native (Expo)** app plus a small **Bun + Hono + SQLite** API that runs locally.

<p align="center">
  <img src="docs/screenshots/expenses.png" width="220" alt="Expense list grouped by day, with the total and a split by category" />
  <img src="docs/screenshots/period-sheet.png" width="220" alt="Period picker in a floating bottom sheet" />
  <img src="docs/screenshots/filtered.png" width="220" alt="List filtered to this month and the Food category" />
  <img src="docs/screenshots/expense-form.png" width="220" alt="Edit expense form" />
</p>
<p align="center">
  <img src="docs/screenshots/sign-in.png" width="220" alt="Sign in screen" />
  <img src="docs/screenshots/categories.png" width="220" alt="Categories list" />
  <img src="docs/screenshots/category-form.png" width="220" alt="New category form in a floating sheet" />
  <img src="docs/screenshots/profile.png" width="220" alt="Profile with monthly and all-time totals" />
</p>
<p align="center">
  <img src="docs/screenshots/landscape.png" width="560" alt="Expense list in landscape" />
</p>

> **Demo video:** [docs/demo.mp4](docs/demo.mp4) (98 s): period, sort and category filters, search, adding an expense, opening and deleting it, creating and deleting a category, and the profile totals.
>
> Screenshots and video are from an iPhone 17 Pro simulator on iOS 26.2 (development build).

## Features

| Requirement | What the app does |
| --- | --- |
| **Registration & authentication** | Email/password sign up and sign in. Passwords are hashed with argon2id on the server, sessions use 7‑day JWTs, and the token is kept in the device Keychain/Keystore (`expo-secure-store`). The session is restored on launch and checked against `/auth/me`. Any `401` signs the user out. |
| **Expense tracking** | Add expenses with title, amount, date, category, location (typed or **"use my location"** via GPS + reverse geocoding) and notes. Validation runs on the client (zod + react-hook-form) **and** the server, and server field errors are shown on the matching input. |
| **Categories** | 7 predefined categories (Food, Transportation, Entertainment, Utilities, Shopping, Health, Other). Users can create their own (name, icon, colour, live preview), including straight from the expense form, which then selects the new category. Deleting a custom category moves its expenses to *Other*, so no data is lost. |
| **Listing** | Expenses grouped by day with daily totals. Above the list: the total for the current view and its split by category. Search (title/notes/location), date-range presets, multi-category filter and four sort orders; period and sort open in a floating bottom sheet. Tap a row to edit; swipe left or use the edit screen to delete, always with a confirmation. |
| **UX & design** | A quiet "ledger" look: warm paper background, ink text and a single moss-green accent (solid for actions such as add and save, a soft tint for selected filters and options), large tabular figures, iOS-style inset grouped lists, and category badges drawn as soft tiles in the category's colour. No gradients. Type is DM Sans, icons are Phosphor. Includes skeleton loaders, pull-to-refresh, empty states (with "Clear filters"), an error state with retry, toasts, an offline banner, a "discard changes?" guard on dirty forms, keyboard-aware forms, accessibility labels and roles. |
| **Responsive** | Works in portrait and landscape on phones and iPad. Content is centred in a max-width column on wide screens and auth screens adapt to short landscape heights. Layout reacts to rotation and split view (`useWindowDimensions`). |
| **Error handling** | Every request goes through a single API client that turns HTTP, timeout and network failures into readable messages. Typical cases: invalid credentials, email already used, duplicate category, editing an expense that was deleted, server unreachable. |

## Getting started

> **Full step-by-step guide: [docs/SETUP.md](docs/SETUP.md)**: prerequisites, iOS simulator, Android emulator, physical phones, configuration, resetting data and troubleshooting.

Quick start on macOS with Bun, Node 20+, Xcode and CocoaPods installed:

```bash
# terminal 1: API on http://localhost:3000
cd server
bun install
bun run seed     # optional: demo@example.com / demo1234 with sample expenses
bun run dev

# terminal 2: build and open the app on the iOS simulator
cd mobile
bun install
bun ios          # or: bun android (with an emulator running)
```

The app is a **development build**, not Expo Go, because it uses native modules (secure store, location, date picker, native sheets). The first `bun ios` / `bun android` builds it, which takes a few minutes; after that `bun start` is enough. The app finds the API by itself on simulators, emulators and phones on the same Wi‑Fi. `EXPO_PUBLIC_API_URL` in `mobile/.env` overrides the address (see [SETUP › Point the app at the API](docs/SETUP.md#42-point-the-app-at-the-api-usually-nothing-to-do)).

## Tests and quality

```bash
cd server && bun test             # 25 API tests: auth, validation, ownership, filters/sort, category deletion
cd mobile && bun run test         # 55 unit tests: money parsing, dates, zod schemas, list grouping, query params
cd mobile && bun run typecheck    # TypeScript strict
cd mobile && bunx biome check src # lint and format (Biome)
```

## Architecture

```
.
├── server/                 Bun + Hono REST API
│   ├── src/
│   │   ├── app.ts          App factory (routes, CORS, JSON error handler)
│   │   ├── auth.ts         Register / login / me, JWT middleware
│   │   ├── categories.ts   Default and custom categories
│   │   ├── expenses.ts     CRUD with filters, search and sort
│   │   ├── schemas.ts      zod request validation
│   │   ├── db.ts           SQLite schema, migrations and seed
│   │   └── index.ts        Entry point (env, Bun.serve)
│   └── test/api.test.ts    End-to-end tests against an in-memory DB
└── mobile/                 Expo SDK 55 / React Native 0.83 (Kimei boilerplate)
    └── src/
        ├── features/       One folder per feature: screens, API hooks, schemas, types
        │   ├── auth/       Sign in, Sign up, session check
        │   ├── expenses/   List (filters, summary, swipe rows), form (date, location)
        │   ├── categories/ List, create form, picker, badge, icon/colour mapping
        │   ├── form-sheets/ Hosts the expense and category forms in floating sheets
        │   └── profile/    User info, monthly and all-time totals, sign out
        ├── components/ui/  Design system: primitives (Block, Typography, Button, Input, Chip…)
        │                   and patterns (FormInput, PageHeader, FloatingSheet, ActionSheet, Toaster…)
        ├── navigation/     Auth-gated root stack, bottom tabs, typed routes, deep links
        ├── store/          Zustand: auth session, toasts, open form sheets
        ├── shared/         API client, money/date utils, responsive hook
        └── theme/          Colour, typography and spacing tokens
```

### Key decisions

- **Server state vs client state.** TanStack Query owns everything that comes from the API: caching, refetch, `keepPreviousData` for filters, and cache updates after delete. Zustand only holds the session and toasts.
- **Auth gate in the navigator.** Only the signed-in *or* the signed-out stack is mounted, so signing out tears down every app screen and the query cache is cleared.
- **Money as integer cents** end to end. Users type `12.50` and the API stores `1250`, so there are no floating-point rounding errors.
- **Validation in two places.** zod schemas on the device give instant feedback, and the server repeats the checks (it is the source of truth). Server errors come back as `{ error: { code, message, details } }` and `details` is mapped onto form fields.
- **Safe SQL.** All queries are prepared with bound parameters, `ORDER BY` comes from a whitelist, and `LIKE` wildcards in search text are escaped. Every expense and category query is scoped to the owner, so users can't read or modify each other's data.
- **The API stores keys, the app decides the look.** A category's icon and colour are stored as stable keys (`"coffee"`, `"orange_500"`); `categories/visuals.ts` maps them to Phosphor icons and a muted palette, so the visual style can change without a data migration.
- **Floating sheets.** Menus and forms are TrueSheets that float with the same gap from all four screen edges. Short menus (sort, period) are sized to their content, which iOS 26 already presents as an inset card; on Android and older iOS the sheet is transparent and draws that card itself. The forms (new/edit expense, new category) use the same `FloatingSheet` component with `size="screen"`; any screen opens them with `openExpenseForm()` / `openCategoryForm()` (a small Zustand store), and `FormSheets` renders them over the tabs. iOS only floats sheets well below full height, so tall sheets are transparent and draw the card themselves on every platform. Forms can stack: "New" in the expense form opens the category sheet on top, and the new category is selected when it closes. With unsaved changes a form can't be swiped away, and the close button asks before discarding. The keyboard never covers the form: `KeyboardAwareScrollView` keeps the focused field in view and the pinned footer (the Save button) rides on top of the keyboard.
- **Native tab bar on iOS.** The tabs use React Navigation's native bottom tabs (`UITabBarController`), so iOS 26 draws them as Liquid Glass floating over the content, with SF Symbols as icons. Android keeps a flat JS tab bar in the app's style with the Phosphor icons.
- **Hard-to-get-wrong inputs.** The amount field only accepts digits and up to 2 decimals. Dates come from native pickers with today as the maximum. Text fields have length limits.

### API

All routes except `/auth/register`, `/auth/login` and `/health` need `Authorization: Bearer <token>`. Amounts are in cents and dates use `YYYY-MM-DD`.

| Method | Path | Notes |
| --- | --- | --- |
| `POST` | `/auth/register` | `{ email, name, password }` → `{ token, user }` |
| `POST` | `/auth/login` | `{ email, password }` → `{ token, user }` |
| `GET` | `/auth/me` | Current user |
| `GET` | `/categories` | Default and the user's custom categories |
| `POST` | `/categories` | `{ name, icon, color }` |
| `DELETE` | `/categories/:id` | Custom only; its expenses move to *Other* |
| `GET` | `/expenses` | `?categoryId=a,b&from=&to=&q=&sort=date\|amount\|title&order=asc\|desc` → `{ data, summary: { count, total } }` |
| `GET` | `/expenses/:id` | |
| `POST` | `/expenses` | `{ title, amount, date, categoryId, location?, notes? }` |
| `PUT` | `/expenses/:id` | Same body as `POST` |
| `DELETE` | `/expenses/:id` | |

## Changes made to the boilerplate

- The API client was rewritten for **ky v2**. The template used the removed `prefixUrl` option and read the error body after ky had already consumed it.
- Jest now runs: Babel keeps ES modules for the app bundle but compiles them to CommonJS under test.
- Vision Camera and its camera/microphone permissions were removed because the app doesn't use them. Added `expo-secure-store`, `expo-location` and `@react-native-community/datetimepicker`.
- Restyled the theme: semantic colour tokens (`primary`, `background`, `surface`, `ink`, `border`…), DM Sans in place of Nunito (loaded at startup with the splash screen held), and a tabular-figures style for amounts.
- Replaced the Feather icon font with `phosphor-react-native` in the app's screens and patterns, and added a few patterns: `FloatingSheet` (TrueSheet), `ActionSheet`, `EmptyView`, `InsetGroup`, `ModalHeader`, `PageHeader`, `TextLink` (the boilerplate `Typography` ignores `onPress`).

## Recording a demo

`docs/demo.mp4` and the screenshots were captured from the simulator with the API and the app running:

```bash
xcrun simctl status_bar booted override --time 9:41 --batteryState charged --batteryLevel 100
xcrun simctl io booted recordVideo --codec=h264 docs/demo.mp4   # Ctrl+C to stop
xcrun simctl io booted screenshot docs/screenshots/expenses.png
```

The dev client's floating tools button can be hidden from its menu (⌃⌘Z › Tools button).

## Possible next steps

- Charts by category and month, and budgets with alerts
- Pagination for very long histories, and offline queueing of changes
- Refresh tokens, rate limiting on `/auth/login`, password reset
- Multi-currency, and i18n of UI strings (Lingui is already set up in the boilerplate)
- E2E tests with Maestro
