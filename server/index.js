const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const STORE_PATH = path.join(__dirname, 'data', 'store.json');

app.use(cors());
app.use(express.json());

function ensureStore() {
  const dir = path.dirname(STORE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initialData = {
      users: {
        'contrib-8492': {
          id: 'contrib-8492',
          email: 'edumwas4735@gmail.com',
          tier: 'Advanced',
          hourlyRate: 0.5,
          timezoneLabel: 'UTC days • East Africa Time',
          activeSession: null,
          periods: {
            'Dec 15 – 31': {
              days: [
                { day: 15, hours: 5.13 },
                { day: 16, hours: 7.22, active: true },
                { day: 17, hours: 0 },
                { day: 18, hours: 0 },
                { day: 19, hours: 0 },
                { day: 20, hours: 0 },
                { day: 21, hours: 0 },
                { day: 22, hours: 0 },
                { day: 23, hours: 0 },
                { day: 24, hours: 0 },
                { day: 25, hours: 0 },
                { day: 26, hours: 0 },
                { day: 27, hours: 0 },
                { day: 28, hours: 0 },
                { day: 29, hours: 0 },
                { day: 30, hours: 0 },
                { day: 31, hours: 0 }
              ],
              todayLabel: 'Today • Dec 16 (UTC)',
              sessions: [
                { id: 's-1', range: '09:20 PM – 10:20 PM', duration: '1h 0m 20s', durationSeconds: 3620 },
                { id: 's-2', range: '08:14 PM – 09:15 PM', duration: '1h 1m 5s', durationSeconds: 3665 },
                { id: 's-3', range: '06:25 PM – 07:31 PM', duration: '1h 6m 19s', durationSeconds: 3979 },
                { id: 's-4', range: '04:59 PM – 06:00 PM', duration: '1h 1m 16s', durationSeconds: 3676 },
                { id: 's-5', range: '03:04 PM – 04:05 PM', duration: '1h 1m 10s', durationSeconds: 3670 },
                { id: 's-6', range: '02:58 PM – 03:03 PM', duration: '5m 50s', durationSeconds: 350 }
              ]
            },
            'Dec 1 – 14': {
              days: Array.from({ length: 14 }, (_, i) => ({
                day: i + 1,
                hours: i === 11 ? 4.5 : i === 12 ? 6.0 : 0,
                active: i === 12
              })),
              todayLabel: 'Dec 13 (UTC)',
              sessions: [
                { id: 's-prev-1', range: '02:00 PM – 08:00 PM', duration: '6h 0m 0s', durationSeconds: 21600 }
              ]
            }
          }
        }
      }
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initialData, null, 2));
  }
}

function readStore() {
  ensureStore();
  return JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
}

function writeStore(data) {
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2));
}

function formatDuration(totalSeconds) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) return `${h}h ${m}m ${s}s`;
  return `${m}m ${s}s`;
}

function formatTime12h(date) {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'dully5-server', timestamp: new Date().toISOString() });
});

app.get('/api/contributors', (_req, res) => {
  const store = readStore();
  const contributors = Object.values(store.users).map((u) => ({
    id: u.id,
    email: u.email,
    tier: u.tier,
    hourlyRate: u.hourlyRate,
  }));
  res.json(contributors);
});

app.get('/api/contributors/:id/dashboard', (req, res) => {
  const store = readStore();
  const user = store.users[req.params.id];
  if (!user) {
    return res.status(404).json({ error: 'Contributor not found' });
  }

  const periodKey = req.query.period || 'Dec 15 – 31';
  const period = user.periods[periodKey] || user.periods['Dec 15 – 31'];
  const totalHours = period.days.reduce((sum, d) => sum + d.hours, 0);
  const estPayoutUsd = Number((totalHours * user.hourlyRate).toFixed(2));
  const todaySeconds = period.sessions.reduce((sum, s) => sum + s.durationSeconds, 0);
  const todayHours = Math.floor(todaySeconds / 3600);
  const todayMinutes = Math.floor((todaySeconds % 3600) / 60);

  let activeElapsedSeconds = 0;
  if (user.activeSession && user.activeSession.startedAt) {
    activeElapsedSeconds = Math.max(
      0,
      Math.floor((Date.now() - new Date(user.activeSession.startedAt).getTime()) / 1000)
    );
  }

  res.json({
    user: {
      id: user.id,
      email: user.email,
      tier: user.tier,
      hourlyRate: user.hourlyRate,
      timezoneLabel: user.timezoneLabel,
    },
    periodKey,
    availablePeriods: Object.keys(user.periods),
    estPayoutUsd,
    totalHoursText: `${Math.floor(totalHours)}h ${Math.round((totalHours % 1) * 60)}m`,
    todayLabel: period.todayLabel,
    todayTotalText: `${todayHours}h ${todayMinutes}m`,
    days: period.days,
    sessions: period.sessions,
    isRecording: Boolean(user.activeSession),
    activeElapsedSeconds,
  });
});

app.post('/api/sessions/start', (req, res) => {
  const { contributorId = 'contrib-8492' } = req.body || {};
  const store = readStore();
  const user = store.users[contributorId];
  if (!user) {
    return res.status(404).json({ error: 'Contributor not found' });
  }

  if (!user.activeSession) {
    user.activeSession = {
      sessionId: `ses-${Date.now()}`,
      startedAt: new Date().toISOString(),
    };
    writeStore(store);
  }

  res.json({
    isRecording: true,
    activeSession: user.activeSession,
  });
});

app.post('/api/sessions/stop', (req, res) => {
  const { contributorId = 'contrib-8492' } = req.body || {};
  const store = readStore();
  const user = store.users[contributorId];
  if (!user) {
    return res.status(404).json({ error: 'Contributor not found' });
  }

  if (user.activeSession) {
    const start = new Date(user.activeSession.startedAt);
    const end = new Date();
    const durationSeconds = Math.max(1, Math.floor((end.getTime() - start.getTime()) / 1000));
    const period = user.periods['Dec 15 – 31'];

    const newSession = {
      id: user.activeSession.sessionId,
      range: `${formatTime12h(start)} – ${formatTime12h(end)}`,
      duration: formatDuration(durationSeconds),
      durationSeconds,
    };

    period.sessions.unshift(newSession);
    const activeDay = period.days.find((d) => d.active) || period.days[1];
    if (activeDay) {
      activeDay.hours = Number((activeDay.hours + durationSeconds / 3600).toFixed(2));
    }

    user.activeSession = null;
    writeStore(store);
  }

  res.json({ isRecording: false });
});

app.listen(PORT, () => {
  ensureStore();
  console.log(`dully5 Express backend running on http://localhost:${PORT}`);
});
