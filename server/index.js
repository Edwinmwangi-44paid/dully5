const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const app = express();
const PORT = process.env.PORT || 5000;
const DB_PATH = path.join(__dirname, 'dully5.db');

app.use(cors());
app.use(express.json());

const db = new DatabaseSync(DB_PATH);

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    tier TEXT NOT NULL DEFAULT 'Basic',
    hourly_rate REAL NOT NULL DEFAULT 0.10,
    timezone_label TEXT NOT NULL DEFAULT 'UTC days • East Africa Time',
    active_session_id TEXT,
    active_started_at TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    started_at TEXT NOT NULL,
    ended_at TEXT NOT NULL,
    duration_seconds INTEGER NOT NULL,
    day_of_month INTEGER NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
`);

const tokens = new Map();

const TIERS = {
  Basic: 0.1,
  Apprentice: 0.25,
  Advanced: 0.5,
  Pro: 1.0,
};

function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

function createToken(userId) {
  const token = crypto.randomBytes(24).toString('hex');
  tokens.set(token, userId);
  return token;
}

function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token || !tokens.has(token)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  req.userId = tokens.get(token);
  next();
}

function formatDuration(totalSeconds) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) return `${h}h ${m}m ${s}s`;
  return `${m}m ${s}s`;
}

function formatTime12h(iso) {
  return new Date(iso).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'dully5-sqlite', timestamp: new Date().toISOString() });
});

app.post('/api/auth/register', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password || password.length < 4) {
    return res.status(400).json({ error: 'Valid email and password (4+ chars) required.' });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
  if (existing) {
    return res.status(409).json({ error: 'Account already exists. Please sign in.' });
  }

  const id = `usr-${crypto.randomUUID().slice(0, 8)}`;
  db.prepare(
    `INSERT INTO users (id, email, password_hash, tier, hourly_rate, created_at)
     VALUES (?, ?, ?, 'Advanced', 0.50, ?)`
  ).run(id, normalizedEmail, hashPassword(password), new Date().toISOString());

  const token = createToken(id);
  res.status(201).json({ token, userId: id, email: normalizedEmail });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const user = db
    .prepare('SELECT id, email, password_hash FROM users WHERE email = ?')
    .get(normalizedEmail);

  if (!user || user.password_hash !== hashPassword(password)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const token = createToken(user.id);
  res.json({ token, userId: user.id, email: user.email });
});

app.get('/api/dashboard', authMiddleware, (req, res) => {
  const user = db
    .prepare(
      'SELECT id, email, tier, hourly_rate, timezone_label, active_session_id, active_started_at FROM users WHERE id = ?'
    )
    .get(req.userId);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const rows = db
    .prepare(
      'SELECT id, started_at, ended_at, duration_seconds, day_of_month FROM sessions WHERE user_id = ? ORDER BY started_at DESC'
    )
    .all(user.id);

  const todayDay = new Date().getUTCDate();
  const days = Array.from({ length: 17 }, (_, i) => {
    const day = i + 15;
    const daySeconds = rows
      .filter((r) => r.day_of_month === day)
      .reduce((sum, r) => sum + r.duration_seconds, 0);
    return {
      day,
      hours: Number((daySeconds / 3600).toFixed(2)),
      active: day === todayDay,
    };
  });

  const totalSeconds = rows.reduce((sum, r) => sum + r.duration_seconds, 0);
  const totalHours = totalSeconds / 3600;
  const estPayoutUsd = Number((totalHours * user.hourly_rate).toFixed(2));

  const todayRows = rows.filter((r) => r.day_of_month === todayDay);
  const todaySeconds = todayRows.reduce((sum, r) => sum + r.duration_seconds, 0);

  let activeElapsedSeconds = 0;
  if (user.active_started_at) {
    activeElapsedSeconds = Math.max(
      0,
      Math.floor((Date.now() - new Date(user.active_started_at).getTime()) / 1000)
    );
  }

  res.json({
    user: {
      id: user.id,
      email: user.email,
      tier: user.tier,
      hourlyRate: user.hourly_rate,
      timezoneLabel: user.timezone_label,
    },
    periodKey: 'Dec 15 – 31',
    availablePeriods: ['Dec 15 – 31'],
    estPayoutUsd,
    totalSeconds,
    totalHoursText: `${Math.floor(totalSeconds / 3600)}h ${Math.floor((totalSeconds % 3600) / 60)}m`,
    todayLabel: `Today • Dec ${todayDay} (UTC)`,
    todaySeconds,
    todayTotalText: `${Math.floor(todaySeconds / 3600)}h ${Math.floor((todaySeconds % 3600) / 60)}m`,
    days,
    sessions: todayRows.map((r) => ({
      id: r.id,
      range: `${formatTime12h(r.started_at)} – ${formatTime12h(r.ended_at)}`,
      duration: formatDuration(r.duration_seconds),
    })),
    isRecording: Boolean(user.active_session_id),
    activeElapsedSeconds,
  });
});

app.post('/api/sessions/start', authMiddleware, (req, res) => {
  const user = db
    .prepare('SELECT active_session_id FROM users WHERE id = ?')
    .get(req.userId);

  if (!user) return res.status(404).json({ error: 'User not found' });

  if (!user.active_session_id) {
    const sessionId = `ses-${crypto.randomUUID().slice(0, 8)}`;
    const startedAt = new Date().toISOString();
    db.prepare(
      'UPDATE users SET active_session_id = ?, active_started_at = ? WHERE id = ?'
    ).run(sessionId, startedAt, req.userId);
  }

  res.json({ isRecording: true });
});

app.post('/api/sessions/stop', authMiddleware, (req, res) => {
  const user = db
    .prepare('SELECT active_session_id, active_started_at FROM users WHERE id = ?')
    .get(req.userId);

  if (!user) return res.status(404).json({ error: 'User not found' });

  if (user.active_session_id && user.active_started_at) {
    const end = new Date();
    const start = new Date(user.active_started_at);
    const durationSeconds = Math.max(1, Math.floor((end.getTime() - start.getTime()) / 1000));
    const dayOfMonth = end.getUTCDate();

    db.prepare(
      `INSERT INTO sessions (id, user_id, started_at, ended_at, duration_seconds, day_of_month)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(
      user.active_session_id,
      req.userId,
      user.active_started_at,
      end.toISOString(),
      durationSeconds,
      dayOfMonth
    );

    db.prepare(
      'UPDATE users SET active_session_id = NULL, active_started_at = NULL WHERE id = ?'
    ).run(req.userId);
  }

  res.json({ isRecording: false });
});

app.put('/api/user/tier', authMiddleware, (req, res) => {
  const { tier } = req.body || {};
  if (!tier || !(tier in TIERS)) {
    return res.status(400).json({ error: 'Invalid tier' });
  }
  const hourlyRate = TIERS[tier];
  db.prepare('UPDATE users SET tier = ?, hourly_rate = ? WHERE id = ?').run(
    tier,
    hourlyRate,
    req.userId
  );
  res.json({ tier, hourlyRate });
});

app.listen(PORT, () => {
  console.log(`dully5 SQLite + Auth backend running on http://localhost:${PORT}`);
});
