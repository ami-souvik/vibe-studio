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

The UI should follow a **minimal, soft, and modern SaaS dashboard aesthetic**.

### Core Design Principles

- Clean, airy layout with **ample whitespace**
- Soft shadows and subtle depth
- Rounded corners (medium to large radius)
- Calm, non-distracting color palette
- Focus on usability over decoration

---

### 🌈 Colors

Use soft, muted tones:

- Background: `#F8F9FB` or very light gray
- Card Background: `#FFFFFF`
- Primary Text: `#1F2937`
- Secondary Text: `#6B7280`
- Accent Colors:
  - Purple (Work): soft lavender
  - Yellow (Campaign): muted amber
  - Blue (Research): light blue
  - Pink (Study): soft pink

Badges should be **pastel with low saturation**.

---

### 🧱 Layout

- Sidebar navigation on the left
- Main content area with card-based layout
- Use consistent spacing scale (8px grid system)
- Maintain visual hierarchy using typography and spacing

---

### 🔲 Components

#### Cards

- Rounded corners (12px–16px)
- Light shadow (not heavy)
- Subtle hover effect

#### Buttons

- Primary: solid with soft contrast
- Secondary: outline or ghost
- Rounded corners
- Smooth hover transitions

#### Tables / Lists

- Clean rows with subtle separators
- Hover highlight on rows
- Right-aligned actions (icons/menu)

#### Tags / Badges

- Rounded pill shape
- Soft background colors
- Small font size

---

### 🔤 Typography

- Use modern sans-serif (Inter preferred)
- Clear hierarchy:
  - Heading: bold, larger size
  - Subheading: medium weight
  - Body: regular

- Avoid overly large text blocks

---

### ✨ Interaction & UX

- Smooth transitions (150–250ms ease)
- Subtle hover states
- No aggressive animations
- Keep interactions predictable and fast

---

## ⚡ Performance Guidelines

- Use server-side rendering when beneficial
- Lazy load components
- Optimize images and assets
- Minimize bundle size
- Avoid unnecessary re-renders

---

## ✅ Code Quality Checklist

Before committing:

- Code passes ESLint
- Code is formatted with Prettier
- No unused imports or variables
- Components are reusable and clean
- UI matches design system
- No console logs or debug code

---

## 🚀 Summary

Write code that is:

- Clean
- Consistent
- Scalable
- Performant
- Visually minimal and elegant

Follow both **engineering discipline** and **design simplicity** at all times.
