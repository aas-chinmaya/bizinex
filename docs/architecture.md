# Architecture — BizNex Console

## 1. High-Level Overview

BizNex Console is a **Next.js App Router** frontend (PWA-capable) that talks to a separate backend API.
In development the API is expected on `localhost:8000`. In production it uses `NEXT_PUBLIC_API_URL`.

```
┌─────────────────┐         HTTPS / HTTP          ┌──────────────────┐
│  Browser        │  ←──────────────────────────→ │  Next.js App     │
│  (React 19)     │                               │  (App Router)    │
└─────────────────┘                               └────────┬─────────┘
                                                           │
                                                           │ API calls (axios)
                                                           ▼
                                                  ┌──────────────────┐
                                                  │  Backend API     │
                                                  │  :8000           │
                                                  │  (uploads + API) │
                                                  └──────────────────┘
```

## 2. Frontend Architecture

### 2.1 Routing (App Router)

| Route group | Purpose |
|-------------|---------|
| `(auth)` | Unauthenticated flows: login, register, OTP, forgot/reset password |
| `(dashboard)` | Authenticated app shell: dashboard, business, customers, inventory, etc. |

Key route map:

- `/login`, `/register`, `/verify-otp`, `/forgot-password`, `/reset-password`
- `/dashboard`
- `/business-setup/add-business`
- `/business-setup/manage-business` (+ view / edit / add-branch)
- `/business-setup/masters/{category|subcategory|industry|currency|license|registration-type}`
- `/customers`, `/customers/all-customers`, `/customers/add`
- `/customers/[id]/{customer-dashboard|edit|ledger|purchases|statement}`
- `/inventory`, `/inventory/stock-overview`, `/inventory/stock-adjustment`
- `/all-business`, `/copyright`

### 2.2 Layering

```
src/
├── app/                    # Routes & layouts only
├── components/             # Shared UI (shadcn + app-level)
│   └── ui/                 # Primitives
├── modules/                # Feature modules (business, customers, inventory, …)
│   └── <feature>/
│       ├── components/
│       ├── store/          # RTK slices
│       └── …
├── store/                  # Root Redux store + hooks
├── lib/                    # Utils, API client helpers
├── hooks/
└── config/                 # Static config (e.g. empty dashboard states)
```

### 2.3 State Management

- **Redux Toolkit** for server-synced domain state (businesses, customers, etc.)
- Local React state / URL state for UI concerns (dialogs, filters, wizard steps)
- Optional **Dexie** for offline/local persistence patterns

### 2.4 Forms & Validation

- React Hook Form + Zod resolvers
- Consistent validation messages and error surfaces

### 2.5 UI System

- Tailwind CSS 4 + CSS variables
- shadcn/ui (style: `base-nova`, icon library: Lucide)
- Theme support via `next-themes`

## 3. Backend Integration

- Images/uploads: `http://localhost:8000/uploads/**` (configured in `next.config.ts`)
- API base expected at same host/port (or via future rewrites)
- Auth headers / cookies to be centralized in an axios instance or fetch wrapper

## 3.1 PWA Layer (Production)

The app is a Progressive Web App (online-first).

- **Library:** Serwist (`@serwist/next` + `serwist`)
- **Service Worker source:** `src/pwa/service-worker/sw.ts`
- **Generated worker:** `public/sw.js`
- **Registration:** Manual via `src/pwa/registration/register-sw.ts` (disabled in development)
- **Caching strategy:** Online-first
  - Caches only `/_next/static/`, fonts, and images
  - Never caches API, auth routes, or uploads
- **Updates:** User-controlled (waiting worker + confirmation modal)
- **Network status:** Browser online/offline + optional backend health check (`NEXT_PUBLIC_HEALTH_URL`)
- **Future:** Offline + IndexedDB planned via Dexie (already in dependencies)

Manifest: `src/app/manifest.ts`  
Provider: `src/providers/PwaProvider.tsx`

## 4. Key Design Decisions

1. **Route groups** keep auth and dashboard layouts independent.
2. **Feature modules** (`modules/business`, etc.) keep domain logic co-located.
3. **Empty-state first**: Dashboard explicitly guides users to register a business when none exists.
4. **Wizard for business setup** reduces cognitive load for multi-step registration.

## 5. Future Considerations

- API route handlers or BFF layer inside Next.js if needed
- Server Components where data can be fetched on the server
- Role-based route guards and permission hooks
- Optimistic updates for inventory adjustments and customer edits

---

*Keep this document in sync when adding major modules or changing the API boundary.*
