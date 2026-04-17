# Claude Usage Dashboard

A local web dashboard that reads Claude Code session logs and visualises token usage and API costs in real time — no cloud, no tracking, no API key required.

---

## Preview

![Claude Usage Dashboard](docs/preview.png)

---

## Features

- **Zero config** — reads `~/.claude/projects/` directly; no API key, no account
- **Cost breakdown** by session, project, model, and day
- **Cache efficiency** — tracks cache write vs. cache read hit rate
- **Budget limits** — set daily and monthly spend caps with progress bars
- **Day-over-day / week-over-week** comparison cards with % delta
- **Daily chart** — toggle between token volume and cost view
- **Model breakdown** — see spend split across Opus / Sonnet / Haiku
- **Fully local** — data never leaves your machine

---

## Quick start

**Prerequisites:** Node.js 18+

```bash
# 1. Clone
git clone https://github.com/ProductPope/claude-usage-monitoring.git
cd claude-usage-monitoring

# 2. Install server dependencies
npm install

# 3. Start
npm start
```

Open **http://localhost:3738**

> The dashboard reads `~/.claude/projects/` on your machine automatically.
> Data refreshes on each page load or when you click **Refresh**.

**Tip — one-click launch on Windows:** create a `.bat` file on your desktop:

```bat
@echo off
cd /d C:\path\to\claude-usage-monitoring
start http://localhost:3738
npm start
```

Double-click it to start the server and open the dashboard in your browser automatically.

---

## Dev mode (hot reload)

```bash
# Install client dependencies
cd client && npm install && cd ..

# Run API server + Vite dev server concurrently
npm run dev
```

| Process | URL |
|---------|-----|
| API     | http://localhost:3738/api/data |
| UI (dev)| http://localhost:5173 |

---

## How it works

```
~/.claude/projects/
  └── <project-hash>/
        └── <session-id>.jsonl   ← Claude Code writes these
```

`server.js` parses every `.jsonl` file, extracts `assistant` messages with `usage` fields, and aggregates token counts and costs using the current Anthropic pricing table. The React frontend polls `/api/data` and renders the result.

---

## Pricing table (built-in)

| Model | Input | Output | Cache write | Cache read |
|-------|------:|-------:|------------:|-----------:|
| claude-opus-4-7 | $15.00 | $75.00 | $18.75 | $1.50 |
| claude-sonnet-4-6 | $3.00 | $15.00 | $3.75 | $0.30 |
| claude-haiku-4-5 | $0.80 | $4.00 | $1.00 | $0.08 |

Prices are per 1M tokens. Update `PRICING` in `server.js` if Anthropic changes rates.

---

## Stack

- **Backend** — Node.js + Express (zero build step)
- **Frontend** — React 18 + TypeScript + Vite
- **UI** — Tailwind CSS + shadcn/ui components + Recharts

---

## Lessons learned: AI-generated UI and the accessibility blind spot

This was my first UI project built almost entirely with Claude Code.

The experience was fast — components appeared in seconds, the chart worked on the first try, the layout came together without much friction. But when I stepped back and looked at what was actually generated, I noticed something that bothered me.

Claude had built a functioning dashboard. It had not built an accessible one.

Buttons were missing `aria-pressed`. Form inputs had no programmatic label association — just a visual `<label>` sitting next to an `<input>` with no `htmlFor`. The loading state was invisible to screen readers. Decorative icons were announced. Color was used as the only way to distinguish token types in the breakdown bar. None of this was intentional — it was just the default output when accessibility wasn't part of the prompt.

The pattern is predictable: you ask for a component, Claude generates something that looks right and works with a mouse. Accessibility is never on the critical path, so it never appears unless you ask for it explicitly — and even then, you have to know what to ask.

The fix isn't to audit the output afterward. That's remediation — you're bolting a ramp onto a staircase. The fix is to make accessibility a constraint at generation time, before any code is written.

That's what I built next: **[wcag-for-claude-code](https://github.com/ProductPope/claude-code-wcag)** — a Claude Code `UserPromptSubmit` hook that detects UI context in your prompt and injects the relevant WCAG 2.2 rules before Claude responds. React prompt gets focus management and ARIA rules. CSS prompt gets contrast and motion rules. Python script gets nothing. Zero config, zero runtime dependencies, zero tokens when no UI context is detected.

This dashboard now runs with that hook active. The accessibility issues above are fixed. More importantly, they won't reappear silently in the next component.
