# Folder Structure --- BizNex Console

High-level map of the project. Keep this updated when major folders
change.

------------------------------------------------------------------------

## Root

``` text
.
├── docs/                  # Project documentation
├── public/                # Static assets (icons, sw.js, images)
├── src/                   # Application source code
├── .env.example           # Environment variable template
├── next.config.ts         # Next.js + Serwist config
├── package.json
└── tsconfig.json
```

------------------------------------------------------------------------

## `src/` --- Main Application

``` text
src/
├── app/                       # Next.js App Router
│   ├── (auth)/                # Login, register, OTP, forgot/reset password
│   ├── (dashboard)/           # Authenticated app routes
│   ├── layout.tsx             # Root layout
│   ├── manifest.ts            # PWA manifest
│   └── globals.css
│
├── components/                # Shared UI components
│   ├── ui/                    # shadcn primitives
│   └── pwa/                   # PWA UI (NetworkStatus, UpdatePrompt)
│
├── modules/                   # Feature modules (domain logic)
│   ├── business/
│   ├── customers/
│   ├── inventory/
│   ├── sales/
│   └── vendor/
│
├── pwa/                       # PWA core logic
│   ├── config/
│   ├── core/
│   ├── registration/
│   ├── service-worker/
│   ├── updates/
│   ├── network/
│   ├── lifecycle/
│   ├── installation/
│   └── observability/
│
├── providers/                 # React context providers
│   ├── PwaProvider.tsx
│   ├── ReduxProvider.tsx
│   └── ToastProvider.tsx
│
├── store/                     # Redux store + hooks
├── lib/                       # Utilities, logger, helpers
├── hooks/                     # Shared React hooks
├── config/                    # Static app configuration
└── types/                     # Shared TypeScript types (optional)
```

------------------------------------------------------------------------

## `public/`

``` text
public/
├── icons/                     # PWA icons (192, 512, maskable, apple-touch)
├── images/                    # Static images
└── sw.js                      # Generated service worker (Serwist)
```

------------------------------------------------------------------------

## `docs/`

``` text
docs/
├── architecture.md
├── design.md
├── design-system.md
├── folder-structure.md        # This file
├── memory.md
├── prd.md
├── rules.md
├── tasks.md
└── tech-stack.md
```

------------------------------------------------------------------------

## Rules

1.  **Routes** → only inside `src/app/`
2.  **Feature / domain logic** → inside `src/modules/<feature>/`
3.  **Shared UI** → `src/components/`
4.  **PWA logic** → `src/pwa/`
5.  **Do not** put business logic inside `app/` page files --- keep
    pages thin

------------------------------------------------------------------------

*Update this file when you add or rename major folders.*
