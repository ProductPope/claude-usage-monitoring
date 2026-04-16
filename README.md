# Claude Usage Dashboard

A local web dashboard that reads Claude Code session logs and visualises token usage and API costs in real time — no cloud, no tracking, no API key required.

---

## Preview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ ⬡ Claude Usage Dashboard                          Updated: 9:41 AM  Refresh │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐                        │
│  │ All-time Cost│ │  Cost Today  │ │ Cache hit rate│                        │
│  │   $12.47     │ │    $1.83     │ │    68.4%     │                        │
│  │  34 sessions │ │   12 turns   │ │ cache / total│                        │
│  │              │ │ ↑ +14.2% vs  │ │              │                        │
│  │              │ │   yesterday  │ │              │                        │
│  └──────────────┘ └──────────────┘ └──────────────┘                        │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐                        │
│  │Output All-time│ │ Tokens Today │ │   Sessions   │                        │
│  │   2.1M       │ │   847.3K     │ │      34      │                        │
│  │gen. tokens   │ │  all types   │ │ 218 turns tot│                        │
│  └──────────────┘ └──────────────┘ └──────────────┘                        │
│                                                                             │
│  Token Breakdown (all-time)                                                 │
│  ████████████████░░░░░░░░▒▒▒▒▒▒▒▒▒▒▒░░░░                                   │
│  Fresh Input 41.2%  Cache Write 8.3%  Cache Read 38.6%  Output 11.9%       │
│                                                                             │
│  ┌────────────────────┐ ┌────────────────────┐ ┌────────────────────┐      │
│  │   Budget Limits  ⚙ │ │   Day over day     │ │  Week over week    │      │
│  │                    │ │  Yesterday → Today  │ │  Previous → This   │      │
│  │ Today              │ │ Cost   $1.60  $1.83 │ │ Cost  $8.20 $12.47│      │
│  │ $1.83 / $5.00 (36%)│ │ Tokens 720K  847K  │ │ Tokens 3.1M  5.8M │      │
│  │ ████████░░░░░░░░░░ │ │ Sessions  8    12  │ │ Sessions 22   34  │      │
│  │                    │ │ Turns    51    78  │ │ Turns   142  218  │      │
│  │ Burn rate: $1.8/day│ │                    │ │                    │      │
│  │ Monthly forecast:  │ └────────────────────┘ └────────────────────┘      │
│  │   $54.00           │                                                     │
│  └────────────────────┘                                                     │
│                                                                             │
│  Usage over time                                [Tokens] [Cost]             │
│                                                                             │
│  2M ┤                                   ▄▄▄                                │
│  1M ┤              ▄▄▄        ▄▄▄   ▄▄▄█████                               │
│   0 ┼──────────────███────────███───███████████──                           │
│     Apr 10      Apr 12      Apr 14  Apr 15  Apr 16                          │
│                                                                             │
│  Projects (5)   Sessions (34)   Models (2)                                  │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │ Project            Sessions  Turns  Cache Read  Output   Cost  Share  │  │
│  │ claude-code             18     120    890.2K    312.4K  $7.82  ████  │  │
│  │ my-saas-app              9      61    421.0K    148.1K  $3.10  ███   │  │
│  │ data-pipeline            4      24    198.3K     71.2K  $1.22  ██    │  │
│  │ scripts                  2      10     44.1K     18.5K  $0.21  █     │  │
│  │ dotfiles                 1       3      9.8K      4.1K  $0.12  ▌     │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘
```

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
