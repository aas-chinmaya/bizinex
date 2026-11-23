# Tech Stack — BizNex Console

Complete list of technologies, libraries, and packages used in the project.

---

## 1. Core Framework

| Technology | Version / Package | Purpose |
|------------|-------------------|---------|
| Next.js | `next` 16.2.10 | App Router, SSR/SSG, routing, PWA integration |
| React | `react` + `react-dom` 19.2.4 | UI library |
| TypeScript | `typescript` ^5 | Type safety |
| Node.js types | `@types/node` ^20 | Node typings |

---

## 2. Styling & UI

| Technology | Package | Purpose |
|------------|---------|---------|
| Tailwind CSS | `tailwindcss` ^4 | Utility-first CSS |
| Tailwind PostCSS | `@tailwindcss/postcss` ^4 | PostCSS integration |
| shadcn/ui | `shadcn` ^4.16.2 | Component system |
| Radix UI | `@radix-ui/react-*` | Accessible primitives (dialog, select, checkbox, etc.) |
| Base UI | `@base-ui/react` ^1.7.0 | Additional headless components |
| class-variance-authority | `class-variance-authority` | Variant styling |
| clsx | `clsx` | Conditional class names |
| tailwind-merge | `tailwind-merge` | Merge Tailwind classes safely |
| tw-animate-css | `tw-animate-css` | Animation utilities |
| Lucide | `lucide-react` | Icons |
| next-themes | `next-themes` | Dark / light theme support |

---

## 3. State Management

| Technology | Package | Purpose |
|------------|---------|---------|
| Redux Toolkit | `@reduxjs/toolkit` | Global domain state |
| React Redux | `react-redux` | React bindings for Redux |

---

## 4. Forms & Validation

| Technology | Package | Purpose |
|------------|---------|---------|
| React Hook Form | `react-hook-form` | Form state & handling |
| Hookform Resolvers | `@hookform/resolvers` | Connect Zod with RHF |
| Zod | `zod` | Schema validation |

---

## 5. Data & API

| Technology | Package | Purpose |
|------------|---------|---------|
| Axios | `axios` | HTTP client |
| Dexie | `dexie` | IndexedDB wrapper (future offline) |
| Dexie React Hooks | `dexie-react-hooks` | React hooks for Dexie |

---

## 6. PWA (Progressive Web App)

| Technology | Package | Purpose |
|------------|---------|---------|
| Serwist | `serwist` ^9.5.15 | Service Worker runtime |
| Serwist Next | `@serwist/next` ^9.5.15 | Next.js integration for Serwist |

---

## 7. Tables, Charts & Rich Content

| Technology | Package | Purpose |
|------------|---------|---------|
| TanStack Table | `@tanstack/react-table` | Data tables |
| Recharts | `recharts` | Charts & graphs |
| TipTap | `@tiptap/react` + many extensions | Rich text editor |
| React Day Picker | `react-day-picker` | Date picker |
| React Dropzone | `react-dropzone` | File upload UI |

---

## 8. Documents & Export

| Technology | Package | Purpose |
|------------|---------|---------|
| jsPDF | `jspdf` | PDF generation |
| jsPDF AutoTable | `jspdf-autotable` | Tables inside PDF |
| xlsx | `xlsx` | Excel import / export |
| html-to-image | `html-to-image` | Capture HTML as image |
| PDF.js | `pdfjs-dist` | PDF viewing |

---

## 9. Utilities & Feedback

| Technology | Package | Purpose |
|------------|---------|---------|
| date-fns | `date-fns` | Date formatting & manipulation |
| react-hot-toast | `react-hot-toast` | Toast notifications |

---

## 10. Development Tools

| Technology | Package | Purpose |
|------------|---------|---------|
| ESLint | `eslint` + `eslint-config-next` | Linting |
| Prettier | `prettier` | Code formatting |
| Prettier Tailwind Plugin | `prettier-plugin-tailwindcss` | Sort Tailwind classes |
| TypeScript types | `@types/react`, `@types/react-dom` | React typings |

---

## 11. Environment Variables Used

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API base URL |
| `NEXT_PUBLIC_APP_NAME` | Application name |
| `NEXT_PUBLIC_APP_VERSION` | Application version |
| `NEXT_PUBLIC_HEALTH_URL` | Backend health check URL (PWA) |

---

## 12. Folder Structure (High Level)
src/

├── app/                  # Next.js App Router (pages & layouts)

├── components/           # Shared UI components

├── modules/              # Feature modules (business, customers, inventory, …)

├── pwa/                  # PWA logic (service worker, updates, network)

├── providers/            # React providers (Redux, PWA, Toast, …)

├── store/                # Redux store

├── lib/                  # Utilities & helpers

└── config/               # Static configuration

---

*Keep this file updated whenever a new major library is added or removed.*