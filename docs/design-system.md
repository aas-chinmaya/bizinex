# Design System — BizNex Console

## 1. Foundations

### 1.1 Stack
- **Styling:** Tailwind CSS 4 + CSS variables
- **Components:** shadcn/ui (`base-nova` style)
- **Icons:** Lucide React
- **Fonts:** Geist (via `next/font`) — system fallbacks acceptable
- **Theme:** `next-themes` (light / dark support planned or present)

### 1.2 Color Tokens (conceptual)

Use semantic tokens rather than raw hex in components:

| Token | Role |
|-------|------|
| `primary` | Main CTAs, key highlights, brand accent |
| `secondary` | Secondary actions, subtle fills |
| `muted` / `muted-foreground` | Secondary text, placeholders |
| `border` | Dividers, input borders |
| `destructive` | Errors, delete actions |
| `background` / `foreground` | Page and text base |
| `card` | Elevated surfaces |

Gradients used sparingly for empty-state hero areas (e.g. primary/10 → white → blue-50).

### 1.3 Typography

- Page titles: `text-2xl` / `text-3xl` font-bold
- Section titles: `text-lg` / `text-xl` font-semibold
- Body: default `text-sm` / `text-base`
- Muted helper text: `text-sm text-muted` or `text-muted-foreground`

### 1.4 Spacing & Radius

- Prefer Tailwind spacing scale (4, 6, 8, …)
- Cards and major panels: `rounded-2xl` or `rounded-xl`
- Buttons / inputs: `rounded-lg` (or design-system default from shadcn)
- Consistent padding: `p-4` / `p-6` for cards

### 1.5 Elevation

- Soft shadows on primary CTAs (`shadow-lg shadow-primary/20`)
- Subtle card borders (`border border-border/60`) + light shadow

## 2. Component Guidelines

### Buttons
- Primary: filled primary color, strong label
- Outline / secondary for cancel or less important actions
- Icon + label preferred; icon-only only when space-constrained and labeled via `aria-label`
- Loading: show spinner and disable interaction

### Forms
- Label above input
- Zod + RHF error messages under field
- Group related fields; use clear section headings in long forms / wizards

### Tables
- TanStack Table
- Sticky header when useful
- Row actions via dropdown or explicit buttons
- Empty table → dedicated empty state, not blank grid

### Dialogs
- Clear title + short description
- Primary action bottom-right (or full-width on mobile)
- Destructive actions visually distinct

### Feedback
- Toasts for transient success/error
- Inline `role="alert"` for form or page-level errors
- Loading spinners centered in content areas with short status text

## 3. Layout Patterns

- **Auth layout:** centered form, optional branding image (e.g. `biz-ban-1.svg`)
- **Dashboard layout:** app shell with navigation + main content
- **Wizard:** left progress / steps + right content (or top stepper on small screens)
- **Detail pages:** back button + title + actions; sub-nav for customer sections

## 4. Do / Don’t

| Do | Don’t |
|----|--------|
| Use design tokens and shadcn primitives | Hard-code one-off colors that break theme |
| Keep primary CTAs visually dominant | Multiple competing primary buttons on one view |
| Provide empty + error + loading states | Leave blank white screens |
| Match existing page patterns before inventing new ones | Create unique layouts per feature without reason |

## 5. Assets

- Auth banner: `public/images/auth/biz-ban-1.svg`
- Other public SVGs for branding / placeholders as needed

---

*When adding new components, extend the shadcn set or document the exception here.*
