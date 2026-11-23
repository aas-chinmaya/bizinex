# BizNex Console

**BizNex** is a multi-tenant business management web application (SaaS-style console) that helps business owners, accountants, inventory managers, and operations staff register and manage businesses, customers, inventory, and related operational data from a single modern web console.

## Features

- **Authentication** — Login, register, OTP verification, forgot/reset password
- **Business Management** — Multi-step setup wizard, manage businesses & branches, all-businesses overview
- **Master Data** — Categories, subcategories, industries, currencies, licenses, registration types
- **Customers** — Full lifecycle: list, add, edit, dashboard, ledger, purchases, statements
- **Inventory** — Stock overview and stock adjustments
- **Dashboard** — Business-aware home with guided empty states
- **PWA** — Online-first Progressive Web App (installable, update prompts, network status)

## Tech Stack

| Area | Technology |
|------|------------|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4, shadcn/ui (`base-nova`), Lucide icons, next-themes |
| State | Redux Toolkit |
| Forms | React Hook Form + Zod |
| API | Axios |
| Tables / Charts | TanStack Table, Recharts |
| PWA | Serwist (`@serwist/next`) |
| Offline (planned) | Dexie |
| Export | jsPDF, xlsx |
| Rich text | TipTap |

See [`docs/tech-stack.md`](docs/tech-stack.md) for the full list.

## Project Structure

```
.
├── docs/                  # Architecture, design, PRD, tasks, rules
├── public/                # Static assets, PWA icons, service worker
├── src/
│   ├── app/               # Next.js App Router (auth + dashboard route groups)
│   ├── components/        # Shared UI (shadcn + app-level)
│   ├── modules/           # Feature modules (business, customers, inventory, …)
│   ├── pwa/               # PWA core (SW, registration, updates, network)
│   ├── providers/         # Redux, PWA, Toast providers
│   ├── store/             # Root Redux store
│   ├── lib/               # Utilities & API helpers
│   ├── hooks/
│   └── config/
├── .env.example
├── next.config.ts
└── package.json
```

Full details: [`docs/folder-structure.md`](docs/folder-structure.md) and [`docs/architecture.md`](docs/architecture.md).

## Getting Started

### Prerequisites

- Node.js 20+
- A running backend API (default: `http://localhost:8000` in development)

### Setup

1. **Clone and install**

   ```bash
   git clone <repository-url>
   cd biznex
   npm install
   ```

2. **Environment variables**

   Copy the example file and fill in values:

   ```bash
   cp .env.example .env.local
   ```

   See [`.env.example`](.env.example) for required variables.

3. **Run the development server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

### Useful Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_API_URL` | Backend API base URL | Yes (production) |
| `NEXT_PUBLIC_APP_NAME` | Application display name | Optional |
| `NEXT_PUBLIC_APP_VERSION` | Application version | Optional |
| `NEXT_PUBLIC_HEALTH_URL` | Backend health-check endpoint (PWA network status) | Recommended in production |

In development the API is expected at `http://localhost:8000`.  
In production set `NEXT_PUBLIC_API_URL` to your API domain and add that domain to `images.remotePatterns` in `next.config.ts`.

## Architecture Overview

```
Browser (React 19)
        │
        ▼
Next.js App (App Router)  ─── axios ───►  Backend API (:8000 / NEXT_PUBLIC_API_URL)
        │
        ├── (auth) route group          → login, register, OTP, password flows
        └── (dashboard) route group     → protected app shell
```

- **Route groups** keep auth and dashboard layouts independent.
- **Feature modules** (`src/modules/*`) co-locate domain logic, components, and Redux slices.
- **PWA** is online-first via Serwist; service worker never caches API, auth routes, or uploads.
- Offline + IndexedDB support is planned later with Dexie.

More detail: [`docs/architecture.md`](docs/architecture.md).

## Design & UX Principles

- Clarity over density
- Guided empty states (clear next action when no data)
- Consistent list → detail → edit patterns
- Business-first navigation after setup
- Progressive disclosure (wizards for complex setup)

See [`docs/design.md`](docs/design.md) and [`docs/design-system.md`](docs/design-system.md).

## Documentation

| Document | Purpose |
|----------|---------|
| [`docs/prd.md`](docs/prd.md) | Product requirements |
| [`docs/architecture.md`](docs/architecture.md) | High-level architecture |
| [`docs/design.md`](docs/design.md) | Product design & user flows |
| [`docs/design-system.md`](docs/design-system.md) | Visual tokens & component guidelines |
| [`docs/folder-structure.md`](docs/folder-structure.md) | Source layout |
| [`docs/tech-stack.md`](docs/tech-stack.md) | Libraries & packages |
| [`docs/tasks.md`](docs/tasks.md) | Living task list |
| [`docs/rules.md`](docs/rules.md) | Project conventions |
| [`docs/memory.md`](docs/memory.md) | Short-term decisions log |

## Development Guidelines

- App Router only — routes live under `src/app`
- Domain logic → `src/modules/<feature>/`
- Shared UI → `src/components`
- Prefer shadcn/ui primitives and existing patterns
- Every list/detail view must handle loading, empty, and error states
- Forms: React Hook Form + Zod
- Domain server state: Redux Toolkit slices (module-local preferred)
- Never commit secrets or real credentials

Full rules: [`docs/rules.md`](docs/rules.md).

## Current Status

This repository is a scaffold with PWA foundation in place. Core API wiring, business wizard, customer flows, and inventory operations against a real backend are the primary next steps. Track progress in [`docs/tasks.md`](docs/tasks.md).

## License

Copyright © BizNex. All rights reserved.
