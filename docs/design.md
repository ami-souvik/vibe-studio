# AOS Frontend Redesign — Design Specification

## Overview

A full frontend redesign of the Atelier Operating System (AOS) dashboard. The visual language is
inspired by modern SaaS tools (clean layout, data-dense tables, split-panel editors) but executed
entirely in a **dark theme**. No light/dark toggle — dark is the only mode.

---

## Design Principles

1. **Dark, not gloomy** — use layered dark surfaces (not a single flat black) to create depth
2. **Data-first** — tables and lists are primary; chrome stays minimal so content reads fast
3. **Consistent elevation** — background → surface → card → modal, each one step lighter
4. **Accent restraint** — one blue accent for primary actions, colored only for status badges
5. **Generous whitespace** — padding and line-height that let dense data breathe

---

## Color Palette

### Surfaces (dark scale)

| Token         | Hex       | Usage                                         |
| ------------- | --------- | --------------------------------------------- |
| `bg-base`     | `#0C0E14` | Page / canvas background                      |
| `bg-surface`  | `#13161F` | Sidebar, top bar                              |
| `bg-card`     | `#1A1D2B` | Main content cards, table containers          |
| `bg-elevated` | `#212436` | Hover rows, input fields, dropdown panels     |
| `bg-overlay`  | `#272A3D` | Modal backgrounds, popovers, tooltip surfaces |

### Borders

| Token             | Hex       | Usage                                |
| ----------------- | --------- | ------------------------------------ |
| `border-subtle`   | `#2A2D3E` | Card edges, table dividers           |
| `border-default`  | `#363A52` | Input borders, section separators    |
| `border-emphasis` | `#4A4F6A` | Focused inputs, active sidebar items |

### Text

| Token            | Hex       | Usage                                       |
| ---------------- | --------- | ------------------------------------------- |
| `text-primary`   | `#F0F2FA` | Page titles, table cell primary content     |
| `text-secondary` | `#9498B8` | Sub-labels, column headers, meta info       |
| `text-muted`     | `#5C6080` | Placeholder text, disabled states, captions |

### Accent — Blue

| Token            | Hex       | Usage                                          |
| ---------------- | --------- | ---------------------------------------------- |
| `accent-default` | `#3D6FFF` | Primary buttons, active nav indicator, links   |
| `accent-hover`   | `#5480FF` | Button hover, link hover                       |
| `accent-subtle`  | `#1E2E6B` | Subtle accent tints (tab underline bg, badges) |
| `accent-text`    | `#7FA3FF` | Inline accent text on dark backgrounds         |

### Status Badge Colors

| Status      | Background | Text      | Usage                          |
| ----------- | ---------- | --------- | ------------------------------ |
| Open        | `#1B2F52`  | `#5CA8FF` | Active/open invoices, leads    |
| Paid        | `#172E22`  | `#4ADE80` | Paid invoices, completed items |
| Past Due    | `#2E1A1A`  | `#F87171` | Overdue payments               |
| Draft       | `#252530`  | `#A1A3B8` | Draft items                    |
| In Progress | `#2A2218`  | `#FBBF24` | Active tasks, ongoing projects |
| Confirmed   | `#1A2B1E`  | `#34D399` | Confirmed projects             |
| Dropped     | `#2A1A1A`  | `#EF4444` | Dropped/rejected               |

---

## Typography

- **Font family**: `Inter` (primary), `Geist Mono` (numeric values, IDs, code)
- **Base size**: 14px
- **Scale**:

| Role            | Size | Weight | Color                                         |
| --------------- | ---- | ------ | --------------------------------------------- |
| Page title      | 28px | 700    | `text-primary`                                |
| Section heading | 18px | 600    | `text-primary`                                |
| Table header    | 12px | 500    | `text-secondary` (uppercase, 0.05em tracking) |
| Body / cell     | 14px | 400    | `text-primary`                                |
| Meta / caption  | 12px | 400    | `text-muted`                                  |
| Monospace ID    | 13px | 500    | `text-secondary` (Geist Mono)                 |

---

## Layout Structure

```
┌─────────────────────────────────────────────────────────┐
│  Sidebar (260px fixed)  │  Top Bar (full width, 64px h) │
│                         ├───────────────────────────────┤
│                         │  Page Content Area             │
│                         │  (padding: 32px)               │
│                         │                               │
│                         │                               │
└─────────────────────────────────────────────────────────┘
```

### Sidebar

- **Width**: 260px, fixed
- **Background**: `bg-surface` (`#13161F`)
- **Right border**: 1px `border-subtle`
- **Structure**:
  - Logo area: 64px height, logo mark + "RYV" wordmark
  - Section label: uppercase 10px `text-muted`, 16px left padding, 24px vertical spacing
  - Nav items: 44px height, 12px left padding, 14px text, icon (20px) + label
  - Active state: `bg-elevated` background, left 3px `accent-default` bar, `text-primary`
  - Hover state: `bg-elevated` background, `text-primary`
  - Inactive: `text-secondary` icon + label
  - Bottom: user avatar chip, 48px height

### Top Bar

- **Height**: 64px
- **Background**: `bg-surface`
- **Bottom border**: 1px `border-subtle`
- **Contents**:
  - Left: Global search bar (400px, `bg-elevated`, rounded-lg, `border-default`, shortcut badge)
  - Right: notification bell icon, user avatar + name + chevron dropdown

### Page Content Area

- **Background**: `bg-base`
- **Padding**: 32px all sides
- **Max width**: unconstrained (fills available width)

---

## Component Specifications

### Page Header

```
[Page Title ▾]                              [+ Primary Action Button]
─────────────────────────────────────────────────────────────────────
[Tab: All 20]  [Tab: Draft 5]  [Tab: Open 5]  ...    [Search]  [⋮]
```

- Title: 28px 700 `text-primary`, with optional dropdown chevron
- Primary button: `accent-default` background, white text, 14px 500, `rounded-xl`, 40px height, 16px h-padding
- Tab bar: `border-subtle` bottom border; active tab has `accent-default` 2px bottom indicator and `text-primary`; inactive tabs `text-secondary`
- Count pill on tabs: 10px mono text, `bg-elevated` rounded-full, `text-muted`

### Data Table

- Container: `bg-card` rounded-2xl, 1px `border-subtle`
- Header row: `bg-elevated`, 40px height, 12px uppercase `text-secondary`, 0.06em letter-spacing
- Body row: 56px height, `border-subtle` bottom border
- Hover row: `bg-elevated` background transition 100ms
- Columns: left-aligned by default; amount/numeric right-aligned; status badge center-aligned
- Actions column: 3-dot menu icon, visible on row hover only

**Avatar + Name cell pattern:**

- 32px circular avatar (image or initials fallback with hashed bg color)
- Name in 14px `text-primary`, sub-line (email/phone) in 12px `text-muted`

**Email cell pattern:**

- Email text + `📋 Copy` link underneath (12px `accent-text`)

**Amount cell:**

- Geist Mono, 14px, `text-primary`

**Pagination:**

- Bottom row: "Items Per Page" dropdown left, page number buttons right
- Page buttons: 32px square, `bg-elevated` active, `text-primary`; inactive `text-secondary`

### Status Badge

- `rounded-full`, 6px h-padding, 2px v-padding
- 12px 500 weight
- Colors defined in status table above
- No border — background-only treatment

### Card Grid (Client/Lead view)

- 4-column responsive grid (3 at 1280px, 2 at 900px)
- Each card: `bg-card` rounded-2xl, 1px `border-subtle`, 20px padding
- Card structure:
  - Header: avatar (40px) + name + email + 3-dot menu
  - Divider: `border-subtle`
  - Footer: phone icon + number left, "See details ›" `accent-text` right

### Split-Panel Editor (Quotation / Invoice create)

```
┌──────────────────────────┬───────────────────────────┐
│  Form Panel (left 45%)   │  Preview Panel (right 55%)│
│  bg-base                 │  bg-card                  │
│                          │  ┌─────────────────────┐  │
│  [Accordion sections]    │  │  Document Preview   │  │
│                          │  │  (invoice/quotation)│  │
│                          │  └─────────────────────┘  │
└──────────────────────────┴───────────────────────────┘
```

- Top bar spans full width: back link, "Create New" title | Preview/PDF/Email tabs | Save button
- Left panel: scrollable, 48px padding, `bg-base`
- Right panel: sticky, `bg-card`, 24px padding, document rendered on `#FFFFFF` card (the only white surface — it represents a real paper document)
- Preview tab switcher: `bg-elevated` pill group, selected tab `bg-overlay` with `text-primary`

**Accordion sections** (My Details / Client Details / Invoice Details…):

- 56px header: label `text-primary` 14px 500, chevron right
- `border-subtle` bottom when collapsed
- Expanded: reveals form fields with 16px gap, 24px bottom padding
- Background stays `bg-base` — no fill change on expand

### Form Inputs

- Height: 40px
- Background: `bg-elevated`
- Border: 1px `border-default`, `border-emphasis` on focus
- Border-radius: 10px
- Text: 14px `text-primary`
- Placeholder: `text-muted`
- Label: 12px 500 `text-secondary`, 6px below
- Focus ring: 2px `accent-default` at 40% opacity (outer glow)

### Buttons

| Variant     | Background       | Text             | Border               | Hover          |
| ----------- | ---------------- | ---------------- | -------------------- | -------------- |
| Primary     | `accent-default` | `#FFFFFF`        | none                 | `accent-hover` |
| Secondary   | `bg-elevated`    | `text-primary`   | 1px `border-default` | `bg-overlay`   |
| Destructive | `#3D1515`        | `#F87171`        | 1px `#5C2020`        | `#4D1A1A`      |
| Ghost       | transparent      | `text-secondary` | none                 | `bg-elevated`  |

All buttons: `rounded-xl`, 14px 500, 40px height, 14px h-padding.

Split primary button (Save + dropdown chevron):

- Main segment + 1px divider + chevron-only segment, both `accent-default`

### Task Table

Groups rows under collapsible section headers:

- Section header: 36px, `text-secondary` 12px uppercase, collapse chevron + task count badge
- Priority dot + label: colored dot (green/yellow/red) + 12px label in matching color
- Members: stacked avatar group (24px each, -6px overlap), `+N` overflow chip
- Milestone: `text-secondary` 13px

---

## Iconography

- Library: **Lucide React** (consistent stroke-width: 1.5)
- Size: 18px default in tables/nav, 16px in badges/chips, 20px in empty states
- Color: inherits from text context (`text-secondary` in nav inactive, `text-primary` in active)

---

## Spacing System

| Token   | Value | Common usage                       |
| ------- | ----- | ---------------------------------- |
| `sp-1`  | 4px   | Icon gap, tight inline spacing     |
| `sp-2`  | 8px   | Badge padding, label-to-input gap  |
| `sp-3`  | 12px  | Chip padding, row internal spacing |
| `sp-4`  | 16px  | Card internal padding (compact)    |
| `sp-5`  | 20px  | Card padding default               |
| `sp-6`  | 24px  | Section gaps, form field gaps      |
| `sp-8`  | 32px  | Page content padding               |
| `sp-10` | 40px  | Large section separation           |

---

## Border Radius

| Token         | Value | Usage                                   |
| ------------- | ----- | --------------------------------------- |
| `rounded-sm`  | 6px   | Badges, small chips, pagination buttons |
| `rounded-md`  | 10px  | Inputs, dropdowns, small cards          |
| `rounded-lg`  | 14px  | Search bar, medium panels               |
| `rounded-xl`  | 16px  | Buttons, tab containers                 |
| `rounded-2xl` | 20px  | Main content cards, sidebar sections    |
| `rounded-3xl` | 24px  | Large modal dialogs, preview documents  |

---

## Motion & Transitions

- Default transition: `150ms ease-out` on `background-color`, `border-color`, `color`, `opacity`
- Accordion open/close: `200ms ease-in-out` height + opacity
- Modal enter: `scale(0.97) → scale(1)` + opacity `0 → 1`, `180ms ease-out`
- Row hover: instant (no delay), `100ms` background fade
- No decorative animations — transitions serve orientation only

---

## Shared Package Component Updates

The following components in `packages/shared/src/components/` need dark-theme variants:

| Component    | Changes                                                          |
| ------------ | ---------------------------------------------------------------- |
| `PageLayout` | `bg-base` body, `bg-surface` sidebar, `border-subtle` dividers   |
| `Button`     | New variants: primary/secondary/destructive/ghost per spec above |
| `Card`       | `bg-card` + `border-subtle` + `rounded-2xl`                      |
| `Table`      | `bg-card` container, `bg-elevated` header, hover rows            |
| `Badge`      | Map existing status strings to new color tokens                  |
| `Input`      | `bg-elevated` field, focus ring, dark placeholder                |
| `Dialog`     | `bg-overlay` surface, `border-subtle` border, backdrop blur      |

---

## Page-by-Page Scope

### Dashboard (`/`)

- KPI stat cards in 4-column grid: `bg-card`, large metric number, trend indicator
- Recent activity table below

### Leads (`/leads`)

- List view: table with avatar, name, phone, status badge, source, date
- Card view toggle: grid layout like Clients screenshot

### Projects (`/projects`)

- Table with project name, client, status, supervisor, created date
- Status pipeline view (kanban) as secondary tab

### Quotations (`/quotation`)

- List: table with #ID, project, version, total, status, date
- New/Edit: full split-panel editor (left form + right live preview)
- Preview card renders on white `#FFFFFF` — the only white surface in the app

### Payments (`/payments`)

- Table with milestone, project, amount, due date, status

### Tasks (`/tasks`)

- Grouped table (Ongoing / Completed sections)
- Table + Calendar tab switcher

### Vendors (`/vendors`)

- Table with name, category, contact, GST, phone

### Finance (`/finance`)

- Transactions table: type, category, amount, date
- Summary cards: income vs expense vs net

### Site Visit (`/site-visit`)

- Form heavy: accordion sections for property info, measurements, preferences, media upload

---

## Implementation Notes

1. Replace all `bg-white`, `bg-gray-*`, `bg-slate-*` Tailwind classes with the dark token equivalents
2. Add CSS custom properties to `globals.css` mapping the token names to hex values
3. TailwindCSS 4 arbitrary values should use `bg-[#1A1D2B]` syntax until a `tailwind.config` theme extension is wired up
4. The shared package's `styles/` directory should export a single `dark-theme.css` with all custom properties at `:root`
5. `next-themes` ThemeProvider can be kept but lock `defaultTheme="dark"` and `forcedTheme="dark"` — no system preference override
