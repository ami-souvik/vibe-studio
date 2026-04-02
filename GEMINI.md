# GEMINI.md

## Purpose

This document defines coding standards, formatting rules, linting guidelines, and UI styling principles for the project. All generated and written code MUST follow these rules.

---

## 🧹 Code Formatting (Prettier)

All code must strictly adhere to the following Prettier configuration:

```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": false,
  "printWidth": 100,
  "tabWidth": 2,
  "useTabs": false
}
```

### Rules

- Always use **semicolons**.
- Use **double quotes** for strings.
- Include trailing commas where valid in ES5 (objects, arrays, etc.).
- Maximum line width is **100 characters**.
- Use **2 spaces** for indentation (no tabs).
- Keep code clean, consistent, and readable.

---

## 📏 ESLint Rules (Next.js)

Follow Next.js recommended ESLint configuration:

### Base Config

- `next/core-web-vitals`

### General Rules

- No unused variables (`no-unused-vars`)
- Prefer `const` over `let` when possible
- Avoid `any` in TypeScript (use strict types)
- Use arrow functions for components and callbacks
- Ensure accessibility rules (`jsx-a11y`) are followed
- No console logs in production code

### React / Next.js Rules

- Use **functional components only**
- Use **React hooks properly** (no conditional hooks)
- Prefer **server components** when possible
- Use **dynamic imports** for heavy components
- Optimize images using `next/image`
- Use `next/link` for navigation
- Avoid inline styles; prefer Tailwind or CSS modules

---

## 🧩 Project Structure Guidelines

- Use **feature-based folder structure**
- Separate:
  - `components/`
  - `features/`
  - `hooks/`
  - `lib/`
  - `services/`

- Keep components **small and reusable**
- Use proper naming conventions:
  - Components: `PascalCase`
  - Functions/variables: `camelCase`

---

## 🎨 UI & Design System (Based on Reference Images)

The UI follows a **modern, clean SaaS dashboard aesthetic** with a "card-on-canvas" layout.

### Core Design Principles

- **Canvas Background**: A subtle, light gray-blue background (`#F8F9FB`) that makes the content pop.
- **Content Card**: The main content resides in a large, white container with generous rounded corners (`rounded-[24px]`).
- **Sidebar**: A persistent left-aligned sidebar with a clear hierarchy.
- **Ample Whitespace**: Generous padding and margins to create an airy, premium feel.
- **Soft Shadows**: Use subtle shadows (`shadow-sm` or custom `shadow-[0_8px_30px_rgb(0,0,0,0.04)]`) for depth.

---

### 🌈 Colors

- **Background (Canvas)**: `#F8F9FB`
- **Surface (Card)**: `#FFFFFF`
- **Sidebar Background**: `#FFFFFF` or very subtle ivory.
- **Text Primary**: `#111827` (Dark Gray/Zinc-900)
- **Text Secondary**: `#6B7280` (Medium Gray/Zinc-500)
- **Text Muted**: `#9CA3AF` (Light Gray/Zinc-400)
- **Primary Action**: `#111827` (Deep Indigo/Dark Zinc)
- **Accent Colors (Status Badges)**:
  - **Work (Purple)**: BG `#F3E8FF`, Text `#7C3AED`, Dot `#7C3AED`
  - **Campaign (Yellow)**: BG `#FEF3C7`, Text `#D97706`, Dot `#D97706`
  - **Research (Blue)**: BG `#E0F2FE`, Text `#0284C7`, Dot `#0284C7`
  - **Study (Pink)**: BG `#FCE7F3`, Text `#DB2777`, Dot `#DB2777`

---

### 🧱 Layout

- **Sidebar**: Fixed width (`260px`), contains logo, "New Content" button, primary nav, and footer nav.
- **Main Content**: A flex-1 container with a large inner card.
- **Inner Card**: `bg-white rounded-[24px] shadow-sm border border-slate-100/50 m-6 p-10 min-h-[calc(100vh-48px)]`.

---

### 🔲 Components

#### Navigation Items

- **Default State**: Transparent background, `text-zinc-500`, `font-medium`.
- **Active State**: Light background (`bg-zinc-100`), `text-zinc-900`, bold/semibold weighting.
- **Hover State**: Subtle background change (`bg-zinc-50`).

#### Feature Cards

- **Container**: `bg-white border border-slate-100 rounded-[20px] p-6 hover:shadow-md transition-all`.
- **Icon/Image Area**: Centered artwork or icons with soft background blobs.

#### Tables / Lists

- **Header**: Subtle text, small font size, uppercase tracking.
- **Rows**: Large height, minimal borders, subtle hover effects.
- **Badges**: Rounded pill (`rounded-full`), small text, semi-bold.

#### Buttons

- **Primary**: `#111827` background, white text, `rounded-xl`, `px-6 py-3`.
- **Ghost**: Zinc text, no border, subtle hover.

---

### 🔤 Typography

- **Primary Font**: Inter or Geist Sans.
- **Headings**: `text-2xl` or `text-3xl`, `font-bold`, `tracking-tight`.
- **Body**: `text-sm` or `text-base`, `leading-relaxed`.

---

## ✅ Code Quality Checklist

- Code passes ESLint & Prettier.
- Components are small, reusable, and follow the design system.
- Responsive design is implemented (sidebar collapses or goes into drawer on mobile).
- No hardcoded colors outside the design system.
- Smooth transitions for hover and active states.
