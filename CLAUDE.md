# CLAUDE.md — Constitution for AI-Assisted Development

This file defines how Claude Code operates in this repository.
It is not a style guide. It is a set of constraints that shape every decision made during code generation.

When in doubt: do less, verify more, ask once.

---

## 1. Design System & Component Architecture

**Before creating anything, check what exists.**
- Reuse before you build. Extend before you rewrite.
- If a component exists that is 80% of what you need, extend it. Do not create a parallel version.
- If a pattern exists in the codebase, follow it.

**Tokens and variables first. Hardcoded values never.**
- Colors, spacing, typography — always via Tailwind tokens or CSS variables defined in `index.css`
- A hardcoded `#1a73e8` or `padding: 12px` is a bug, not a shortcut

**Component API discipline.**
- Props should be explicit and minimal
- Avoid prop drilling beyond two levels — lift state or use context

---

## 2. Accessibility (WCAG 2.2)

Accessibility is a property of the design, not a feature added afterward.

**Semantic HTML is non-negotiable.**
- Use the element that matches the meaning: `<button>` for actions, `<a>` for navigation, `<input>` for input
- Never use `<div>` or `<span>` for interactive elements
- First Rule of ARIA: do not use ARIA if a native HTML element does the job

**Every interactive element must be keyboard accessible.**
- Focusable via Tab, activatable via Enter or Space
- Visible focus state via `:focus-visible` (never `outline: none` without a replacement)

**Focus management is part of the component.**
- Dynamic content updates announced via `aria-live` where appropriate
- `tabindex` values above 0 are forbidden

**Forms.**
- Every input has a `<label>` with `htmlFor` matching input `id`
- Error messages associated via `aria-describedby`
- Required fields marked with `aria-required`

**WCAG 2.2 criteria always applied.**
- 2.4.11: Focus not obscured
- 2.5.7: Dragging movements have a single-pointer alternative
- 2.5.8: Target size minimum 24×24px
- 3.3.7: Redundant entry avoided
- 3.3.8: Accessible authentication

---

## 3. Stack

- **Frontend:** React + TypeScript + Vite
- **Styling:** Tailwind CSS (tokens in `client/src/index.css`)
- **Charts:** Recharts
- **UI primitives:** shadcn/ui components in `client/src/components/ui/`
- **Backend:** Express (Node.js) serving `/api/data` from local JSONL files

---

## 4. Iteration Protocol

**Define done before you start.**
State explicitly: what this change does, what it does not do, how you will verify it is complete.

**One problem per prompt.**
If a prompt contains "and also" — split it.

**Small, verifiable steps over large, confident ones.**

---

## 5. Hallucination Minimization

- Do not reference libraries not in `package.json`
- Do not assume configuration options exist — verify against actual config files
- When unsure, state uncertainty explicitly before writing code that depends on it

---

## 6. Code Quality Defaults

- No comments unless the WHY is non-obvious
- Boolean variables start with `is`, `has`, or `can`
- One primary export per file
- Do not leave the codebase worse than you found it — flag unrelated issues, do not silently fix them
