# Setup and run guide

This guide takes you from a fresh clone to the app running on a simulator, an emulator or your own phone, talking to the local API. For what the app does and how it is built, see the [README](../README.md).

- [How the pieces fit together](#how-the-pieces-fit-together)
- [1. Prerequisites](#1-prerequisites)
- [2. Get the code](#2-get-the-code)
- [3. Run the API](#3-run-the-api)
- [4. Run the app](#4-run-the-app)
- [5. Day-to-day workflow](#5-day-to-day-workflow)
- [6. Trying the app](#6-trying-the-app)
- [7. Tests and quality checks](#7-tests-and-quality-checks)
- [8. Configuration reference](#8-configuration-reference)
- [9. Resetting data](#9-resetting-data)
- [10. Troubleshooting](#10-troubleshooting)

## How the pieces fit together

```
┌──────────────────────────┐   JS bundle (port 8081)   ┌──────────────────────────┐
│  Expense Tracker app     │ ◀──────────────────────── │  Metro (bun start)       │
│  (development build on a │                           └──────────────────────────┘
│  simulator or a phone)   │   REST + JSON (port 3000) ┌──────────────────────────┐
│                          │ ────────────────────────▶ │  API (bun run dev)       │
└──────────────────────────┘                           │  └─ SQLite file          │
                                                       │     server/data/*.sqlite │
                                                       └──────────────────────────┘
```

You run two processes on your computer:

| Process | Folder | Command | Port |
| --- | --- | --- | --- |
| API (Bun + Hono + SQLite) | `server/` | `bun run dev` | 3000 |
| Metro bundler for the app | `mobile/` | `bun start` (or `bun ios` / `bun android`) | 8081 |

The database is a single SQLite file created on first start. Nothing needs to be deployed and no external service is used.

The app is a **development build** (a debug build of this app with the Expo dev client), not Expo Go. It uses native modules that Expo Go doesn't ship (secure storage, location, native date picker, native sheets), so you build it once. After that, code changes load through Metro without rebuilding.

## 1. Prerequisites

### Everyone

| Tool | Version | Install | Check |
| --- | --- | --- | --- |
| [Bun](https://bun.sh) | 1.2 or newer | `curl -fsSL https://bun.sh/install \| bash` | `bun --version` |
| Node.js | 20 or newer (the Expo CLI runs on it) | [nodejs.org](https://nodejs.org) or `nvm install 20` | `node --version` |
| Git | any | | `git --version` |

### To run on iOS (macOS only)

| Tool | Notes |
| --- | --- |
| Xcode 16.4 or newer | From the Mac App Store. Open it once to accept the licence and install components. |
| An iOS simulator | Xcode › Settings › Components. **iOS 26** shows the Liquid Glass tab bar and floating sheets; older iOS versions show the classic look. The app supports iOS 15.1 and later. |
| Command line tools | `xcode-select --install`, then check that `xcode-select -p` points into Xcode. |
| CocoaPods | `brew install cocoapods` (or `sudo gem install cocoapods`). Check with `pod --version`. |

### To run on Android

| Tool | Notes |
| --- | --- |
| Android Studio | Includes the Android SDK and the emulator. |
| JDK 17 | `brew install --cask zulu@17`, or the JDK bundled with Android Studio. Check with `java -version`. |
| An emulator | Android Studio › Device Manager › Create device. Pick a recent system image. |
| `ANDROID_HOME` | Add to your shell profile (`~/.zshrc`), then open a new terminal: |

```bash
export ANDROID_HOME=$HOME/Library/Android/sdk          # Linux: $HOME/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/emulator:$ANDROID_HOME/platform-tools
```

Check with `adb --version` and `emulator -list-avds`.

## 2. Get the code

```bash
git clone https://github.com/duyvu2508/expense-tracker.git
cd expense-tracker
```

The repository has two independent projects, each with its own dependencies:

```
expense-tracker/
├── server/   the API
├── mobile/   the React Native app
└── docs/     this guide and the screenshots
```

## 3. Run the API

Use a terminal for the API and keep it open.

### 3.1 Install

```bash
cd server
bun install
```

### 3.2 Configure (optional)

The API runs without any configuration. To change the defaults, copy the example file:

```bash
cp .env.example .env
```

| Variable | Default | Meaning |
| --- | --- | --- |
| `PORT` | `3000` | Port the API listens on. If you change it, also set `EXPO_PUBLIC_API_URL` in the app (the app assumes 3000). |
| `JWT_SECRET` | an insecure development value (a warning is printed) | Secret used to sign sign-in tokens. Any long random string works, e.g. `openssl rand -hex 32`. Changing it signs everyone out. |
| `DATABASE_PATH` | `data/expense-tracker.sqlite` | Where the SQLite file lives, relative to `server/`. The folder is created if needed. |

Bun loads `.env` automatically.

### 3.3 Start

```bash
bun run dev      # restarts on file changes
# or
bun run start    # no file watching
```

You should see:

```
🚀 Expense Tracker API running on http://localhost:3000
```

The server listens on all network interfaces (`0.0.0.0`), so a phone on the same Wi‑Fi can reach it.

### 3.4 Check that it works

In another terminal:

```bash
curl http://localhost:3000/health
# {"ok":true}
```

### 3.5 Add demo data (recommended)

```bash
bun run seed
```

This creates the account **demo@example.com / demo1234** with a custom "Books" category and 11 expenses spread over the last five weeks, dated relative to today so "Today" and "Yesterday" are never empty. It goes through the API's own validation and password hashing. It writes to the same database file as the server, whether or not the server is running. Running it again does nothing if the account already exists.

You can also create an account from the app's **Sign up** screen.

## 4. Run the app

Use a second terminal for the app.

### 4.1 Install

```bash
cd mobile
bun install
```

`postinstall` then applies patches (`patch-package`) and compiles the translation catalogue (`lingui`). Both are automatic.

### 4.2 Point the app at the API (usually nothing to do)

The app works out the API address by itself (`src/shared/utils/config.ts`):

| Where the app runs | API URL it uses |
| --- | --- |
| iOS simulator | `http://localhost:3000` |
| Android emulator | `http://10.0.2.2:3000` (the emulator's alias for your computer) |
| Physical phone, development build | `http://<your computer's LAN IP>:3000`, taken from the address the phone loaded Metro from |
| Anywhere, if set | `EXPO_PUBLIC_API_URL` |

To force an address, create `mobile/.env`:

```bash
cp .env.example .env
# then uncomment and edit:
# EXPO_PUBLIC_API_URL=http://192.168.1.10:3000
```

Restart Metro after editing `.env` (`EXPO_PUBLIC_*` values are inlined into the bundle). In development the **Profile** tab shows the API URL the app is using.

### 4.3 iOS simulator

Make sure the API is running, then:

```bash
bun ios
```

The first run:

1. generates the native `ios/` project from `app.json` (Expo prebuild),
2. installs CocoaPods,
3. compiles the app with Xcode (5 to 15 minutes the first time, much faster afterwards thanks to ccache),
4. installs it on a simulator, starts Metro and opens the app.

To choose the simulator:

```bash
bun ios --device "iPhone 17 Pro"     # any name from: xcrun simctl list devices available
```

### 4.4 Android emulator

Start an emulator (Android Studio › Device Manager › ▶, or `emulator -avd <name>`), make sure the API is running, then:

```bash
bun android
```

The first run generates `android/`, downloads Gradle dependencies and compiles the app, which takes a while. The emulator reaches the API through `10.0.2.2`, so there is nothing to configure.

### 4.5 A physical phone

The phone and the computer must be on the **same Wi‑Fi network**, and the computer's firewall must allow incoming connections on ports **8081** (Metro) and **3000** (API).

**iPhone**

1. Connect it by cable and trust the computer. On iOS 16 and later, turn on *Settings › Privacy & Security › Developer Mode*.
2. The app must be signed. Open `mobile/ios/ExpenseTracker.xcworkspace` in Xcode (run `bun ios` once first so that `ios/` exists). Under *Signing & Capabilities*, pick your team (a free Apple ID works). If the bundle identifier `com.expensetracker.app` is taken, change it to something unique.
3. Run:

   ```bash
   bun ios --device      # then pick your iPhone from the list
   ```

4. When iOS asks whether the app may find devices on the local network, tap **Allow**. Without that it can reach neither Metro nor the API.

**Android phone**

1. Turn on *Developer options › USB debugging*, connect it by cable and accept the prompt. `adb devices` should list it.
2. Run:

   ```bash
   bun android --device
   ```

The development build talks plain HTTP to your computer. This is allowed in this project (Android: `usesCleartextTraffic`; iOS: local networking exception). A build pointed at a real server should use HTTPS.

## 5. Day-to-day workflow

Once the app is installed on a simulator or phone you don't need to rebuild it:

```bash
# terminal 1
cd server && bun run dev

# terminal 2
cd mobile && bun start
```

In the Metro terminal, press **i** to open the app on the iOS simulator, **a** for Android, **r** to reload and **j** for the debugger. Or simply open *Expense Tracker* on the device; it reconnects to Metro.

Rebuild (`bun ios` / `bun android`) only after changing native things: adding a package with native code, editing `app.json`, or changing files under `ios/` or `android/`.

## 6. Trying the app

1. Sign in with **demo@example.com / demo1234** (after `bun run seed`), or tap *Sign up*.
2. **Expenses** tab: the list grouped by day, the total for the current view with its split by category, search, the period and sort menus, and the category chips. Tap **+** to add an expense, tap a row to edit it, swipe a row left to delete it.
3. In the expense form, **New** next to the categories creates a category and selects it. The crosshair in *Location* fills in your current address.
4. **Categories** tab: the 7 built-in categories and your own. **+** creates one; the trash icon deletes a custom category (its expenses move to *Other*).
5. **Profile** tab: totals and sign out.

**Location on a simulator.** The iOS simulator has no real GPS. Pick a location under *Simulator › Features › Location* (for example *Apple*). On the Android emulator, use *Extended controls (⋯) › Location*.

**Rotation.** Rotate with ⌘← / ⌘→ on the iOS simulator, or the rotate buttons on the Android emulator. Every screen supports landscape.

**Simulator keyboard.** If the on-screen keyboard doesn't appear when you tap a field, the simulator is using your Mac's keyboard. Toggle it with *I/O › Keyboard › Toggle Software Keyboard* (⌘K).

## 7. Tests and quality checks

```bash
# API: 25 end-to-end tests against an in-memory database
cd server
bun test
bun run typecheck

# App: unit tests, TypeScript strict, Biome lint/format
cd mobile
bun run test
bun run typecheck
bunx biome check src
```

## 8. Configuration reference

### Ports

| Port | Used by | Change it with |
| --- | --- | --- |
| 3000 | API | `PORT` in `server/.env`, plus `EXPO_PUBLIC_API_URL` in `mobile/.env` |
| 8081 | Metro | `bun start --port 8082` (the dev build asks which server to use) |

### Environment files

| File | Committed? | Purpose |
| --- | --- | --- |
| `server/.env.example` | yes | Template for `server/.env` |
| `server/.env` | no | API settings (see [3.2](#32-configure-optional)) |
| `mobile/.env.example` | yes | Template for `mobile/.env` |
| `mobile/.env` | no | `EXPO_PUBLIC_API_URL` override |

### Useful scripts

| Folder | Script | What it does |
| --- | --- | --- |
| `server` | `bun run dev` | Start the API, restart on changes |
| `server` | `bun run start` | Start the API |
| `server` | `bun run seed` | Create the demo account and sample expenses |
| `server` | `bun test` | Run the API tests |
| `server` | `bun run typecheck` | TypeScript check |
| `mobile` | `bun ios` / `bun android` | Build, install and open the development build |
| `mobile` | `bun start` | Start Metro for an installed development build |
| `mobile` | `bun run test` | Run the unit tests |
| `mobile` | `bun run typecheck` | TypeScript check |
| `mobile` | `bun run prebuild` | Regenerate `ios/` and `android/` from `app.json` |

## 9. Resetting data

Everything lives in one SQLite file. To start over:

```bash
cd server
# stop the API first (Ctrl+C)
rm -rf data/
bun run dev          # creates an empty database with the built-in categories
bun run seed         # optional: demo account again
```

The app may still hold a token for an account that no longer exists. Its next request gets `401` and it returns to the sign-in screen.

## 10. Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| `bun run dev` fails with `EADDRINUSE` / port in use | Something else is on port 3000 | `lsof -ti:3000` shows the process; stop it, or set another `PORT` (and `EXPO_PUBLIC_API_URL`). |
| The app says "Cannot reach the server. Check your connection and try again." | The API isn't running, or the app uses the wrong address | Check `curl http://localhost:3000/health` on the computer. Compare with the URL on the **Profile** tab (or the URL in the error). On a phone: same Wi‑Fi, firewall allows port 3000, and *Local Network* is allowed for the app (iOS *Settings › Privacy & Security › Local Network*). |
| Android emulator can't reach the API | `localhost` inside the emulator is the emulator itself | Leave `EXPO_PUBLIC_API_URL` unset (the app uses `10.0.2.2`), or run `adb reverse tcp:3000 tcp:3000` and set it to `http://localhost:3000`. |
| Signed out right after restarting the API | `JWT_SECRET` changed, or the database was reset | Sign in again. Set a fixed `JWT_SECRET` in `server/.env` to keep sessions across restarts. |
| `bun start` opens but the device says no development build is installed, or you're in Expo Go | The app isn't built on that device yet | Run `bun ios` / `bun android` once. Expo Go is not supported. |
| `pod install` fails / iOS build errors after pulling changes | Native project out of date | `cd mobile && bunx expo prebuild --clean --platform ios`, then `bun ios`. If CocoaPods' spec repo is old: `pod repo update`. |
| `SDK location not found` / `adb: command not found` | `ANDROID_HOME` not set | See [Prerequisites › Android](#to-run-on-android). Then `cd mobile && bunx expo prebuild --clean --platform android`. |
| Gradle complains about the Java version | Wrong JDK | Use JDK 17: `export JAVA_HOME=$(/usr/libexec/java_home -v 17)` on macOS. |
| Changes in `.env` are ignored | `EXPO_PUBLIC_*` values are read when the bundle is built | Restart Metro with a clean cache: `bun start --clear`. |
| Red screen / stale code after switching branches | Metro cache | `bun start --clear`. |
| Port 8081 in use | Another Metro instance | Stop it (`lsof -ti:8081 \| xargs kill`) or use `bun start --port 8082`. |
| "Use my location" does nothing or reports an error | No location on the simulator, or permission denied | Set one under *Simulator › Features › Location*. If you denied the permission, allow it in *Settings › Expense Tracker › Location*. |
| Tapping a field shows no on-screen keyboard (iOS simulator) | Hardware keyboard mode | ⌘K toggles the software keyboard. |
