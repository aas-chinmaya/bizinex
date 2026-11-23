# Memory — BizNex Console

Short-term project memory for humans and AI agents. Update when something important changes.

## Project Snapshot

- **Name:** BizNex (`package.json` name: `biznex`)
- **Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind 4, shadcn/ui (`base-nova`), Redux Toolkit, React Hook Form + Zod, Lucide, TipTap, Recharts, Dexie, axios, jspdf, xlsx, Serwist (PWA)
- **Backend:** 
  - Development → `http://localhost:8000`
  - Production → `NEXT_PUBLIC_API_URL`
- **PWA:** Online-first Service Worker via Serwist. Offline/IndexedDB planned later with Dexie.
- **Purpose:** Multi-business console for setup, customers, inventory, and related ops

## Important Paths

| Path | Role |
|------|------|
| `src/app/(auth)/` | Auth pages + layout |
| `src/app/(dashboard)/` | Authenticated app |
| `src/modules/` | Feature modules |
| `src/pwa/` | PWA core (registration, SW, updates, network) |
| `src/providers/PwaProvider.tsx` | Starts PWA manager |
| `docs/` | This documentation set |

## Decisions Log

| Date | Decision |
|------|----------|
| 2026-11 | Scaffold uses route groups `(auth)` and `(dashboard)` |
| 2026-11 | Business setup is a multi-step wizard |
| 2026-11 | PWA is online-first with Serwist; offline/IndexedDB deferred |
| 2026-11 | Service Worker never caches API or auth routes |
| 2026-11 | Update flow requires explicit user confirmation (protects unsaved data) |

## Gotchas

- Default README is still create-next-app boilerplate
- `NEXT_PUBLIC_HEALTH_URL` must be set in production for server-unreachable detection
- Production API domain must be added to `images.remotePatterns` in `next.config.ts`
- Folder is `docs/` (not `doc/`)

## Conventions to Remember

- Empty states should push the user toward a single clear action
- Prefer module-local Redux slices
- Keep PRD / architecture / tasks updated when scope changes

---

*Append new entries at the top of the Decisions Log. Keep this file short and factual.*
