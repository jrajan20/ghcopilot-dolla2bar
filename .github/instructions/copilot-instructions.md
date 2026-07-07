---
description: "Use when working on the Dolla2Bar budget tracker. Covers Bootstrap 5, vanilla JS, CSS naming conventions, and code style."
applyTo: "dolla2bar/**/*.{html,css,js}"
---

# Dolla2Bar — Project Conventions

## Bootstrap 5

- Use Bootstrap 5.3.3 via CDN (`https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/...`).
- Include Bootstrap Icons (`bootstrap-icons@1.11.3`) for all icons — use `<i class="bi bi-...">` elements.
- Prefer Bootstrap utility classes (`fw-semibold`, `mb-3`, `py-3`, `container-lg`, etc.) over custom CSS for spacing, typography, and layout.
- Use Bootstrap's native components (tabs, tables, modals, etc.) rather than building equivalents from scratch.

## JavaScript

- Vanilla JS only — no frameworks, no bundlers, no npm imports.
- Use `document.getElementById` / `document.createElement` for DOM manipulation.
- Declare module-level constants in ALL_CAPS (e.g., `MONTHS`).
- Keep logic in named functions; avoid anonymous inline functions for non-trivial logic.
- Use `Intl.NumberFormat` for currency formatting.

## CSS Naming

- Prefix all custom classes with `d2b-` (e.g., `d2b-header`, `d2b-input`, `d2b-subtitle`).
- Never add custom classes for things Bootstrap utilities already handle.
- Define custom classes in `styles.css` only — no inline `style` attributes.

## Key Patterns

## UI Elements

All buttons must be a pink color.

## Code Style

- Open every logical section with a banner comment:
  c // ── Section Name ────────────────────────────────────────────────────
  ````
  Or in CSS:
  ```css
  /* ── Section Name ─────────────────────────────────────────────────── */
  ````
- Group CSS rules by component (Header, Tabs, Inputs, Net cells, …).
- Align similar property values vertically when it aids readability.
- Include `aria-label` on all interactive elements (inputs, buttons) that lack visible text labels.
