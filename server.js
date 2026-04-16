const express = require('express');
const fs = require('fs');
const path = require('path');
const os = require('os');

const app = express();
const PORT = 3738;

const PROJECTS_DIR = path.join(os.homedir(), '.claude', 'projects');

const PRICING = {
  'claude-opus-4-7':           { input: 15.00, output: 75.00, cache_write: 18.75, cache_read: 1.50 },
  'claude-sonnet-4-6':         { input: 3.00,  output: 15.00, cache_write: 3.75,  cache_read: 0.30 },
  'claude-haiku-4-5-20251001': { input: 0.80,  output: 4.00,  cache_write: 1.00,  cache_read: 0.08 },
  'default':                   { input: 3.00,  output: 15.00, cache_write: 3.75,  cache_read: 0.30 },
};

function getPrice(model) {
  return PRICING[model] || PRICING['default'];
}

function calcCost(usage, model) {
  const p = getPrice(model);
  const M = 1_000_000;
  return (
    (usage.input_tokens || 0) * p.input / M +
    (usage.output_tokens || 0) * p.output / M +
    (usage.cache_creation_input_tokens || 0) * p.cache_write / M +
    (usage.cache_read_input_tokens || 0) * p.cache_read / M
  );
}

function parseAllSessions() {
  const sessions = [];
  if (!fs.existsSync(PROJECTS_DIR)) return sessions;

  for (const projectDir of fs.readdirSync(PROJECTS_DIR)) {
    const projectPath = path.join(PROJECTS_DIR, projectDir);
    if (!fs.statSync(projectPath).isDirectory()) continue;

    for (const file of fs.readdirSync(projectPath).filter(f => f.endsWith('.jsonl'))) {
      const sessionId = file.replace('.jsonl', '');
      const session = {
        sessionId,
        projectDir,
        cwd: null,
        model: null,
        startTime: null,
        endTime: null,
        usage: { input_tokens: 0, output_tokens: 0, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 },
        cost: 0,
        turns: 0,
      };

      try {
        const lines = fs.readFileSync(path.join(projectPath, file), 'utf8').split('\n').filter(Boolean);
        for (const line of lines) {
          let entry;
          try { entry = JSON.parse(line); } catch { continue; }

          if (!session.startTime || entry.timestamp < session.startTime) session.startTime = entry.timestamp;
          if (!session.endTime || entry.timestamp > session.endTime) session.endTime = entry.timestamp;
          if (entry.cwd && !session.cwd) session.cwd = entry.cwd;

          if (entry.type === 'assistant' && entry.message?.usage) {
            const u = entry.message.usage;
            const model = entry.message.model || 'default';
            if (!session.model) session.model = model;

            session.usage.input_tokens += u.input_tokens || 0;
            session.usage.output_tokens += u.output_tokens || 0;
            session.usage.cache_creation_input_tokens += u.cache_creation_input_tokens || 0;
            session.usage.cache_read_input_tokens += u.cache_read_input_tokens || 0;
            session.cost += calcCost(u, model);
            session.turns++;
          }
        }
        if (session.turns > 0) sessions.push(session);
      } catch {}
    }
  }
  return sessions;
}

function emptyPeriod() {
  return { input: 0, output: 0, cache_write: 0, cache_read: 0, cost: 0, sessions: 0, turns: 0 };
}

function addSessionToPeriod(period, session) {
  period.input += session.usage.input_tokens;
  period.output += session.usage.output_tokens;
  period.cache_write += session.usage.cache_creation_input_tokens;
  period.cache_read += session.usage.cache_read_input_tokens;
  period.cost += session.cost;
  period.sessions++;
  period.turns += session.turns;
}

function getWeekBounds(date) {
  const d = new Date(date);
  const day = d.getUTCDay();
  const monday = new Date(d);
  monday.setUTCDate(d.getUTCDate() - ((day + 6) % 7));
  monday.setUTCHours(0, 0, 0, 0);
  const sunday = new Date(monday);
  sunday.setUTCDate(monday.getUTCDate() + 6);
  sunday.setUTCHours(23, 59, 59, 999);
  return { start: monday.toISOString(), end: sunday.toISOString() };
}

function buildComparison(sessions) {
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const yesterday = new Date(now);
  yesterday.setUTCDate(now.getUTCDate() - 1);
  const yesterdayStr = yesterday.toISOString().slice(0, 10);

  const thisWeek = getWeekBounds(now);
  const lastWeekDate = new Date(now);
  lastWeekDate.setUTCDate(now.getUTCDate() - 7);
  const lastWeek = getWeekBounds(lastWeekDate);

  const today = emptyPeriod();
  const yesterdayP = emptyPeriod();
  const thisWeekP = emptyPeriod();
  const lastWeekP = emptyPeriod();

  for (const s of sessions) {
    if (!s.startTime) continue;
    const dateStr = s.startTime.slice(0, 10);

    if (dateStr === todayStr) addSessionToPeriod(today, s);
    if (dateStr === yesterdayStr) addSessionToPeriod(yesterdayP, s);
    if (s.startTime >= thisWeek.start && s.startTime <= thisWeek.end) addSessionToPeriod(thisWeekP, s);
    if (s.startTime >= lastWeek.start && s.startTime <= lastWeek.end) addSessionToPeriod(lastWeekP, s);
  }

  return {
    dayOverDay: { current: today, previous: yesterdayP },
    weekOverWeek: { current: thisWeekP, previous: lastWeekP },
  };
}

function aggregateStats(sessions) {
  const totals = {
    input_tokens: 0, output_tokens: 0,
    cache_creation_input_tokens: 0, cache_read_input_tokens: 0,
    cost: 0, sessions: sessions.length, turns: 0,
  };

  const byDay = {}, byProject = {}, byModel = {};

  for (const s of sessions) {
    totals.input_tokens += s.usage.input_tokens;
    totals.output_tokens += s.usage.output_tokens;
    totals.cache_creation_input_tokens += s.usage.cache_creation_input_tokens;
    totals.cache_read_input_tokens += s.usage.cache_read_input_tokens;
    totals.cost += s.cost;
    totals.turns += s.turns;

    const day = s.startTime ? s.startTime.slice(0, 10) : 'unknown';
    if (!byDay[day]) byDay[day] = { input: 0, output: 0, cache_write: 0, cache_read: 0, cost: 0, sessions: 0, turns: 0 };
    byDay[day].input += s.usage.input_tokens;
    byDay[day].output += s.usage.output_tokens;
    byDay[day].cache_write += s.usage.cache_creation_input_tokens;
    byDay[day].cache_read += s.usage.cache_read_input_tokens;
    byDay[day].cost += s.cost;
    byDay[day].sessions++;
    byDay[day].turns += s.turns;

    const projName = s.cwd ? path.basename(s.cwd) : s.projectDir;
    if (!byProject[projName]) byProject[projName] = { input: 0, output: 0, cache_write: 0, cache_read: 0, cost: 0, sessions: 0, turns: 0, fullPath: s.cwd || s.projectDir };
    byProject[projName].input += s.usage.input_tokens;
    byProject[projName].output += s.usage.output_tokens;
    byProject[projName].cache_write += s.usage.cache_creation_input_tokens;
    byProject[projName].cache_read += s.usage.cache_read_input_tokens;
    byProject[projName].cost += s.cost;
    byProject[projName].sessions++;
    byProject[projName].turns += s.turns;

    const model = s.model || 'unknown';
    if (!byModel[model]) byModel[model] = { input: 0, output: 0, cache_write: 0, cache_read: 0, cost: 0, sessions: 0, turns: 0 };
    byModel[model].input += s.usage.input_tokens;
    byModel[model].output += s.usage.output_tokens;
    byModel[model].cache_write += s.usage.cache_creation_input_tokens;
    byModel[model].cache_read += s.usage.cache_read_input_tokens;
    byModel[model].cost += s.cost;
    byModel[model].sessions++;
    byModel[model].turns += s.turns;
  }

  const totalCtx = totals.input_tokens + totals.cache_creation_input_tokens + totals.cache_read_input_tokens;
  const cacheHitRate = totalCtx > 0 ? (totals.cache_read_input_tokens / totalCtx * 100) : 0;

  return {
    totals: { ...totals, cacheHitRate },
    daily: Object.entries(byDay).sort(([a], [b]) => a.localeCompare(b)).map(([date, d]) => ({ date, ...d })),
    projects: Object.entries(byProject).sort(([, a], [, b]) => b.cost - a.cost).map(([name, d]) => ({ name, ...d })),
    models: Object.entries(byModel).sort(([, a], [, b]) => b.cost - a.cost).map(([model, d]) => ({ model, ...d })),
  };
}

app.get('/api/data', (req, res) => {
  try {
    const sessions = parseAllSessions();
    const stats = aggregateStats(sessions);
    const comparison = buildComparison(sessions);
    const recentSessions = sessions
      .sort((a, b) => (b.startTime || '').localeCompare(a.startTime || ''))
      .slice(0, 50)
      .map(s => ({
        sessionId: s.sessionId,
        project: s.cwd ? path.basename(s.cwd) : s.projectDir,
        model: s.model,
        startTime: s.startTime,
        turns: s.turns,
        input_tokens: s.usage.input_tokens,
        output_tokens: s.usage.output_tokens,
        cache_creation_input_tokens: s.usage.cache_creation_input_tokens,
        cache_read_input_tokens: s.usage.cache_read_input_tokens,
        cost: s.cost,
      }));
    res.json({ ...stats, recentSessions, comparison });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.use(express.static(path.join(__dirname, 'public')));

app.listen(PORT, () => {
  console.log(`API server → http://localhost:${PORT}/api/data`);
  console.log(`Static files served from /public`);
});
