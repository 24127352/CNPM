# WhatYaDoing? Android

Offline-first daily task planner for Android. Tasks and settings are stored locally in SQLite; no account or network connection is required.

## Prerequisites

- Node.js 22.11 or newer and npm
- Android Studio with an Android 10 (API 29) or newer emulator, or Expo Go on an Android device

## Install and run

```sh
npm ci
npx expo start --android
```

Alternatively, run `npm start` and open the project on an emulator or scan the QR code with Expo Go. No native build is needed for normal development.

## Scripts

- `npm run typecheck` — TypeScript strict check
- `npm run lint` — ESLint with zero warnings
- `npm test` — Jest tests
- `npm run test:coverage` — tests and HTML/LCOV coverage reports
- `npm run android` — start Expo and open Android

## Project map

- `models/`, `repositories/`, `services/`, `controllers/` — domain rules and application flow
- `storage/` — SQLite schema migration and repository implementations
- `screens/`, `components/` — dashboard and task/settings sheets
- `utils/` — local date handling, identifiers, and category labels
- `__tests__/` — service, validation, filtering, progress, and date tests

## Conventions

Keep data access behind repository interfaces. All task changes and their queue snapshots are written in one SQLite transaction. Dates use local `YYYY-MM-DD` keys; times use local `HH:mm` values. User-managed tags are stored locally; renaming updates assigned tasks, while deleting a tag moves its tasks to another remaining tag. The schema migration removes previously generated development-only sample tasks. Keep UI labels and validation messages in English.

## Build an APK

Install the EAS CLI and use your own Expo account, then run:

```sh
npx eas-cli build --profile preview --platform android
```

The `preview` profile produces an APK. EAS manages signing credentials remotely; do not add signing keys or account tokens to this repository. If authentication is required, use your own local environment or an approved GitHub Secret.
