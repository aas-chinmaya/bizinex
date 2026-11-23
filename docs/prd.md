# Product Requirements Document (PRD) — BizNex Console

## 1. Overview

**Product name:** BizNex Console  
**Type:** Multi-tenant business management web application (SaaS-style console)  
**Primary users:** Business owners, accountants, inventory managers, and operations staff who manage one or more businesses.

BizNex helps users register and manage businesses, customers, inventory, and related financial/operational data from a single modern web console.

## 2. Goals

- Allow users to register, authenticate, and manage multiple businesses under one account.
- Provide a clean dashboard that guides users to set up a business if none exists.
- Support full customer lifecycle: create, view, edit, ledger, purchases, statements, and per-customer dashboard.
- Support inventory operations including stock overview and stock adjustments.
- Maintain master data (categories, subcategories, industries, currencies, licenses, registration types).
- Deliver a fast, accessible, responsive UI built with modern React/Next.js patterns.

## 3. Target Users & Personas

| Persona | Needs |
|---------|--------|
| Business Owner | Quick setup, overview of all businesses, customer health |
| Accountant / Bookkeeper | Customer ledgers, statements, purchase history |
| Inventory Manager | Stock levels, adjustments, overview by item/location |
| Admin / Ops | Master data, branches, business configuration |

## 4. Core Modules & Features

### 4.1 Authentication
- Login / Register
- OTP verification
- Forgot password / Reset password
- Protected dashboard routes

### 4.2 Business Management
- Add new business (multi-step wizard: info, address, branches, bank details, documents)
- Manage existing businesses (list, view, edit)
- Add branch under a business
- All-businesses overview
- Empty-state guidance when no business is registered

### 4.3 Master Data (Business Setup → Masters)
- Category / Subcategory
- Industry
- Currency
- License
- Registration Type

### 4.4 Customers
- List all customers / customer overview
- Add customer
- Customer detail routes:
  - Customer dashboard
  - Edit
  - Ledger
  - Purchases
  - Statement

### 4.5 Inventory
- Inventory landing
- Stock overview (list + detail by id)
- Stock adjustment (create + detail by id)

### 4.6 Dashboard
- Business-aware home
- Prompt to register business when none exists
- Surface key metrics and quick links (as data becomes available)

### 4.7 Other
- Copyright / legal page

## 5. Non-Goals (Current Scope)

- Native mobile apps
- Full accounting/ERP (general ledger, payroll, tax filing)
- Marketplace / multi-vendor storefront
- Real-time collaboration features beyond basic data refresh

## 6. Success Metrics (Suggested)

- Time-to-first-business-setup < 5 minutes
- Successful auth completion rate
- % of users who add at least one customer and one stock adjustment within first session
- Page load and interaction performance on mid-range devices

## 7. Tech Constraints (from codebase)

- Frontend: Next.js (App Router), React 19, TypeScript, Tailwind CSS 4, shadcn/ui
- State: Redux Toolkit
- Forms: React Hook Form + Zod
- Backend API via `NEXT_PUBLIC_API_URL` (localhost in development)
- PWA (online-first) via Serwist; offline + IndexedDB planned later with Dexie

## 8. Open Questions

- Exact API contracts and auth token strategy (JWT / session / cookies)
- Multi-currency display rules and base currency handling
- Role-based access control depth (owner vs staff vs viewer)
- Offline-first requirements vs online-only

---

*Last updated for BizNex Console scaffold.*
