# Project Rules — BizNex Console

These rules apply to all contributors and AI assistants working on this codebase.

## 1. Code & Structure

1. **App Router only** — Place routes under `src/app`. Do not introduce Pages Router patterns.
2. **Feature modules** — Domain logic lives under `src/modules/<feature>/` (components, slices, helpers). Shared UI stays in `src/components`.
3. **TypeScript strict** — Prefer explicit types for public APIs and Redux state. Avoid `any` unless justified and isolated.
4. **Client vs Server** — Mark interactive pages/components with `"use client"`. Keep layouts and pure presentational pieces server-friendly when possible.
5. **Imports** — Use path aliases (`@/components`, `@/modules`, `@/store`, `@/lib`, …) as defined in the project.

## 2. UI & Design

1. Prefer **shadcn/ui** primitives and existing patterns over new one-off components.
2. Follow tokens and guidelines in `docs/design-system.md` and product patterns in `docs/design.md`.
3. Every list/detail view must handle **loading**, **empty**, and **error** states.
4. Interactive icon-only controls require an accessible name (`aria-label` or visible text).

## 3. State & Data

1. Domain server state → **Redux Toolkit** slices under the relevant module.
2. Forms → **React Hook Form + Zod**.
3. API calls → centralize base URL, auth headers, and error handling (axios instance or equivalent).
4. Do not hard-code production backend URLs; use env / config.

## 4. Auth & Security

1. Protect dashboard routes; unauthenticated users should land on auth flows.
2. Never commit secrets, tokens, or real credentials.
3. Treat uploads and user-generated content as untrusted.

## 5. Git & Process

1. Keep commits focused and messages descriptive.
2. Do not commit `node_modules`, `.env*`, or local build artifacts.
3. When adding a major feature, update the relevant docs under `docs/` (especially `prd.md`, `architecture.md`, `tasks.md`).

## 6. AI / Agent Specific

1. Read `docs/memory.md` and `docs/tasks.md` before large changes.
2. Prefer extending existing modules over creating parallel structures.
3. Match naming, file layout, and component style already present in the repo.
4. After structural changes, leave a short note in `doc/memory.md` if it affects future work.

## 7. Performance & Quality

1. Avoid unnecessary client-side waterfalls; fetch in the right layer.
2. Images from the backend must go through the configured `remotePatterns` in `next.config.ts`.
3. Run lint before considering a change complete.

---

*Violations of these rules should be fixed in the same PR when practical.*
