# Source workspaces

- `android/` and `windows/` are separate React Native 0.85.3 TypeScript apps.
  Their Metro configs watch `shared/`, and Windows-native initialization is
  intentionally not run from Linux.
- `shared/` contains the platform-independent TypeScript models, constants,
  and SQLite/Supabase schemas.
- `backend/` contains the Express + TypeScript API bootstrap and environment
  template.

Each package has its own dependency lockfile and can be built or tested from
its directory with its npm scripts.
