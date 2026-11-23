# Design — BizNex Console

## 1. Product Design Principles

1. **Clarity over density** — Prefer clear hierarchy and breathing room; avoid packing every metric on one screen.
2. **Guided empty states** — When a user has no business or no data, show a single clear next action (e.g. “Register your business”).
3. **Consistent patterns** — List → detail → edit flows, same button placement, same loading/error treatment across modules.
4. **Business-first navigation** — Once a business is selected/registered, most actions assume that context.
5. **Progressive disclosure** — Wizards and multi-step flows for complex setup (business registration); simple forms for day-to-day tasks.

## 2. Information Architecture

```
Auth
├── Login
├── Register
├── Verify OTP
├── Forgot Password
└── Reset Password

App Shell (after auth)
├── Dashboard
├── All Businesses
├── Business Setup
│   ├── Add Business (wizard)
│   ├── Manage Business (list / view / edit / add branch)
│   └── Masters
│       ├── Category / Subcategory
│       ├── Industry
│       ├── Currency
│       ├── License
│       └── Registration Type
├── Customers
│   ├── Overview / All Customers
│   ├── Add Customer
│   └── Customer Detail
│       ├── Dashboard
│       ├── Edit
│       ├── Ledger
│       ├── Purchases
│       └── Statement
├── Inventory
│   ├── Overview
│   ├── Stock Overview
│   └── Stock Adjustment
└── Copyright
```

## 3. Key User Flows

### 3.1 First-time user
1. Register → OTP verify → Login
2. Land on Dashboard → empty-state dialog → “Register your business”
3. Complete Business Setup Wizard
4. Return to Dashboard with business context

### 3.2 Add & manage customer
1. Customers → Add
2. Fill form → save
3. Open customer → use sub-routes (ledger, purchases, statement, dashboard)

### 3.3 Stock adjustment
1. Inventory → Stock Adjustment → Create
2. Select items / quantities / reason → submit
3. View adjustment detail by id

## 4. Interaction Patterns

| Pattern | Usage |
|---------|--------|
| Dialog / Modal | Confirmations, first-time “set up business” prompt |
| Wizard (multi-step) | Business setup |
| Data tables | Customers, businesses, stock lists (TanStack Table) |
| Detail + tabs/sub-nav | Customer detail sections |
| Toast | Success / error feedback (react-hot-toast) |
| Empty state cards | No data + primary CTA |

## 5. Responsive Behavior

- Desktop-first dashboard layouts; stack and collapse side content on smaller breakpoints.
- Tables should remain usable on tablet (horizontal scroll or prioritized columns).
- Auth pages centered and full-height; good mobile keyboard experience.

## 6. Accessibility Baseline

- Semantic headings and labels
- Focus-visible rings on interactive elements
- Loading and error states announced where possible (`role="alert"`)
- Icon-only buttons include `aria-label`

## 7. Content Tone

- Friendly and direct (“Set up your business”, “Try again”)
- Avoid jargon unless in master-data or accounting contexts
- Error messages should suggest the next action when possible

---

*Pair this document with `design-system.md` for visual tokens and component rules.*
