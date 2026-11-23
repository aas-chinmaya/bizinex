# Tasks — BizNex Console

Living task list. Mark items done by changing `[ ]` → `[x]` and add dates/notes as useful.

## P0 — Foundation (must work)

- [ ] Confirm backend API base URL and auth strategy (token header / cookie)
- [ ] Wire axios (or fetch) client with auth interceptors
- [ ] Ensure `(dashboard)` layout protects routes and redirects unauthenticated users
- [ ] Complete business list + selected business context in Redux
- [ ] Finish Business Setup Wizard end-to-end against real API
- [ ] Customer list, add, and detail routes (dashboard / ledger / purchases / statement) against API
- [ ] Inventory stock overview + stock adjustment create/detail against API

## P1 — Core UX

- [ ] Dashboard metrics and empty states with real data
- [ ] All-businesses page with switch / select business behavior
- [ ] Master data CRUD (category, subcategory, industry, currency, license, registration type)
- [ ] Branch management under a business
- [ ] Consistent loading / error / empty patterns across all list pages
- [ ] Toast feedback on create / update / delete

## P2 — Polish & Reliability

- [ ] Form validation messages aligned with design system
- [ ] Responsive table behavior (priority columns or card fallback on small screens)
- [ ] Image upload for business documents / logos via configured upload endpoint
- [ ] Dark mode verification for all major screens
- [ ] Accessibility pass (focus order, labels, alerts)
- [x] PWA foundation (Serwist, manifest, update prompt, network status)
- [ ] Set real production values for `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_HEALTH_URL`
- [ ] Replace placeholder `your-api-domain.com` in `next.config.ts` remotePatterns
- [ ] Verify PWA install + standalone mode on real HTTPS domain

## P3 — Nice to Have

- [ ] Offline-friendly reads via Dexie where it adds clear value
- [ ] Export (PDF / XLSX) for statements and stock reports (libraries already in package.json)
- [ ] Rich text fields where needed (TipTap already available)
- [ ] Charts on dashboard / customer dashboard (Recharts available)

## Known Gaps in Current Scaffold

- Many page files import from `@/components`, `@/modules`, `@/store` that may be incomplete in this snapshot
- `next.config.ts` uses localhost only in development; production domain must be filled in `remotePatterns`
- README is still the default create-next-app text — replace when product docs are stable

## How to Use This File

1. Pick the highest open P0 item.
2. Implement in a focused change.
3. Update this list and `doc/memory.md` with any architectural decisions.
4. Reference `doc/prd.md` and `doc/architecture.md` for scope boundaries.

---

*Update this file as priorities shift.*
