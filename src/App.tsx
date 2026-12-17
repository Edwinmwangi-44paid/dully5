import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart2,
  ChevronLeft,
  ChevronRight,
  FileText,
  Film,
  HelpCircle,
  LogOut,
  Moon,
  PenTool,
  Play,
  Shield,
  Square,
  Sun,
  Terminal,
  User,
} from 'lucide-react';

type SidebarTab = 'sessions' | 'terms' | 'privacy' | 'agreement' | 'faq' | 'logs';
type ThemeMode = 'light' | 'dark';

interface DayBar {
  day: number;
  hours: number;
  active?: boolean;
}

interface SessionItem {
  id: string;
  range: string;
  duration: string;
}

interface DashboardPayload {
  user: {
    id: string;
    email: string;
    tier: string;
    hourlyRate: number;
    timezoneLabel: string;
  };
  periodKey: string;
  availablePeriods: string[];
  estPayoutUsd: number;
  totalSeconds: number;
  totalHoursText: string;
  todayLabel: string;
  todaySeconds: number;
  todayTotalText: string;
  days: DayBar[];
  sessions: SessionItem[];
  isRecording: boolean;
  activeElapsedSeconds: number;
}

const API_BASE = 'http://localhost:5000/api';
const TOKEN_KEY = 'dully5_auth_token';
const THEME_KEY = 'dully5_theme';

function formatHMS(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return [hrs, mins, secs].map((v) => String(v).padStart(2, '0')).join(':');
}

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  });

  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<SidebarTab>('sessions');
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [periodIndex, setPeriodIndex] = useState<number>(0);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const fetchDashboard = useCallback(async (authToken: string) => {
    try {
      const res = await fetch(`${API_BASE}/dashboard`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.status === 401) {
        localStorage.removeItem(TOKEN_KEY);
        setToken(null);
        setData(null);
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json: DashboardPayload = await res.json();
      setData(json);
      setElapsedSeconds(json.activeElapsedSeconds);
      setApiError(null);
    } catch {
      setApiError('Backend offline — start server on http://localhost:5000');
    }
  }, []);

  useEffect(() => {
    if (!token) return;
    fetchDashboard(token);
  }, [token, fetchDashboard]);

  useEffect(() => {
    if (!data?.isRecording) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [data?.isRecording]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const endpoint = authMode === 'login' ? '/auth/login' : '/auth/register';
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAuthError(json.error || 'Authentication failed');
        setAuthLoading(false);
        return;
      }
      localStorage.setItem(TOKEN_KEY, json.token);
      setToken(json.token);
      setEmail('');
      setPassword('');
    } catch {
      setAuthError('Cannot reach backend on http://localhost:5000');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setData(null);
    setElapsedSeconds(0);
  };

  const handleToggleRecording = async () => {
    if (!data || !token) return;
    const endpoint = data.isRecording ? '/sessions/stop' : '/sessions/start';
    try {
      await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      await fetchDashboard(token);
    } catch {
      setApiError('Failed to reach backend on http://localhost:5000');
    }
  };

  const handleTierChange = async (tier: string) => {
    if (!token) return;
    try {
      await fetch(`${API_BASE}/user/tier`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ tier }),
      });
      await fetchDashboard(token);
    } catch {
      setApiError('Failed to update tier');
    }
  };

  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F4F5] px-4 text-[#09090B] dark:bg-[#09090B] dark:text-[#FAFAFA]">
        <div className="w-full max-w-sm rounded-xl border border-[#E4E4E7] bg-white p-6 shadow-sm dark:border-[#27272A] dark:bg-[#111113]">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#2563EB]/10 text-xs font-semibold text-[#2563EB] dark:bg-[#3898EC]/15 dark:text-[#3898EC]">
                d5
              </div>
              <span className="text-base font-semibold tracking-[-0.02em] text-[#09090B] dark:text-white">
                dully5
              </span>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="rounded-lg border border-[#E4E4E7] bg-[#F4F4F5] p-1.5 text-[#52525B] hover:text-[#09090B] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA] dark:hover:text-white"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
          </div>

          <h1 className="text-xl font-semibold tracking-[-0.02em] text-[#09090B] dark:text-white">
            {authMode === 'login' ? 'Sign in to dully5' : 'Create your account'}
          </h1>
          <p className="mt-1 text-xs text-[#71717A] dark:text-[#A1A1AA]">
            {authMode === 'login'
              ? 'Access your live sessions and payouts.'
              : 'Start recording real sessions with live tracking.'}
          </p>

          <form onSubmit={handleAuthSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-[11px] font-medium uppercase tracking-[0.06em] text-[#71717A] dark:text-[#A1A1AA]">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2 text-sm text-[#09090B] placeholder-[#A1A1AA] focus:border-[#2563EB] focus:outline-none dark:border-[#27272A] dark:bg-[#09090B] dark:text-white dark:placeholder-[#52525B] dark:focus:border-[#3898EC]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium uppercase tracking-[0.06em] text-[#71717A] dark:text-[#A1A1AA]">
                Password
              </label>
              <input
                type="password"
                required
                minLength={4}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1.5 w-full rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2 text-sm text-[#09090B] placeholder-[#A1A1AA] focus:border-[#2563EB] focus:outline-none dark:border-[#27272A] dark:bg-[#09090B] dark:text-white dark:placeholder-[#52525B] dark:focus:border-[#3898EC]"
              />
            </div>

            {authError && <p className="text-xs text-rose-500">{authError}</p>}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full rounded-lg bg-[#2563EB] py-2.5 text-sm font-medium text-white transition hover:bg-[#1D4ED8] disabled:opacity-50 dark:bg-[#3898EC] dark:hover:bg-[#3444DA]"
            >
              {authLoading
                ? 'Please wait...'
                : authMode === 'login'
                  ? 'Sign In'
                  : 'Create Account'}
            </button>
          </form>

          <div className="mt-4 text-center text-xs text-[#71717A] dark:text-[#A1A1AA]">
            {authMode === 'login' ? (
              <>
                No account yet?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setAuthError(null);
                  }}
                  className="font-medium text-[#2563EB] hover:underline dark:text-[#3898EC]"
                >
                  Create one
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError(null);
                  }}
                  className="font-medium text-[#2563EB] hover:underline dark:text-[#3898EC]"
                >
                  Sign in
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  const periods = data?.availablePeriods ?? [];
  const currentPeriod = periods[periodIndex] ?? data?.periodKey ?? '';

  const liveOffset = data?.isRecording ? elapsedSeconds : 0;
  const liveTotalSeconds = (data?.totalSeconds ?? 0) + liveOffset;
  const liveTodaySeconds = (data?.todaySeconds ?? 0) + liveOffset;
  const livePayoutUsd = ((liveTotalSeconds / 3600) * (data?.user.hourlyRate ?? 0));
  const liveTotalHoursText = `${Math.floor(liveTotalSeconds / 3600)}h ${Math.floor((liveTotalSeconds % 3600) / 60)}m`;
  const liveTodayTotalText = `${Math.floor(liveTodaySeconds / 3600)}h ${Math.floor((liveTodaySeconds % 3600) / 60)}m`;

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#09090B] dark:bg-[#09090B] dark:text-[#FAFAFA]">
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar */}
        <aside className="flex w-56 shrink-0 flex-col border-r border-[#E4E4E7] bg-[#F4F4F5] px-3 py-4 dark:border-[#27272A] dark:bg-[#111113]">
          <div className="mb-5 flex items-center gap-2.5 px-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-[#2563EB]/10 text-xs font-semibold text-[#2563EB] dark:bg-[#3898EC]/15 dark:text-[#3898EC]">
              d5
            </div>
            <span className="text-sm font-semibold tracking-[-0.02em] text-[#09090B] dark:text-white">
              dully5
            </span>
          </div>

          {/* Account */}
          <div className="space-y-2 border-b border-[#E4E4E7] pb-4 dark:border-[#27272A]">
            <p className="px-2 text-[11px] font-medium uppercase tracking-[0.06em] text-[#71717A]">
              Account
            </p>
            <div className="flex items-center gap-2 px-2 text-xs text-[#27272A] dark:text-[#E4E4E7]">
              <User className="h-3.5 w-3.5 shrink-0 text-[#71717A]" />
              <span className="truncate">{data?.user.email ?? '—'}</span>
            </div>
            <div className="flex items-center gap-2 px-2">
              <BarChart2 className="h-3.5 w-3.5 shrink-0 text-[#2563EB] dark:text-[#3898EC]" />
              <select
                value={data?.user.tier ?? 'Basic'}
                onChange={(e) => handleTierChange(e.target.value)}
                className="rounded-md border border-[#E4E4E7] bg-white px-2 py-0.5 text-[11px] font-medium text-[#09090B] focus:border-[#2563EB] focus:outline-none dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#E4E4E7] dark:focus:border-[#3898EC]"
              >
                <option value="Basic">Basic ($0.10/hr)</option>
                <option value="Apprentice">Apprentice ($0.25/hr)</option>
                <option value="Advanced">Advanced ($0.50/hr)</option>
                <option value="Pro">Pro ($1.00/hr)</option>
              </select>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-[#52525B] transition hover:bg-[#E4E4E7]/60 hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:bg-[#18181B] dark:hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>

          {/* Recordings */}
          <div className="mt-4 space-y-1">
            <p className="px-2 text-[11px] font-medium uppercase tracking-[0.06em] text-[#71717A]">
              Recordings
            </p>
            <button
              type="button"
              onClick={() => setActiveTab('sessions')}
              className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition ${
                activeTab === 'sessions'
                  ? 'bg-[#2563EB] text-white dark:bg-[#3898EC]'
                  : 'text-[#52525B] hover:bg-[#E4E4E7]/60 hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:bg-[#18181B] dark:hover:text-white'
              }`}
            >
              <Film className="h-3.5 w-3.5" />
              Sessions
            </button>
          </div>

          {/* Legal */}
          <div className="mt-5 space-y-1">
            <p className="px-2 text-[11px] font-medium uppercase tracking-[0.06em] text-[#71717A]">
              Legal
            </p>
            {[
              { id: 'terms' as const, label: 'Terms', icon: FileText },
              { id: 'privacy' as const, label: 'Privacy', icon: Shield },
              { id: 'agreement' as const, label: 'Agreement', icon: PenTool },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs transition ${
                  activeTab === id
                    ? 'bg-[#E4E4E7] text-[#09090B] dark:bg-[#27272A] dark:text-white'
                    : 'text-[#52525B] hover:bg-[#E4E4E7]/60 hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:bg-[#18181B] dark:hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>

          {/* Help */}
          <div className="mt-5 space-y-1">
            <p className="px-2 text-[11px] font-medium uppercase tracking-[0.06em] text-[#71717A]">
              Help
            </p>
            {[
              { id: 'faq' as const, label: 'FAQ', icon: HelpCircle },
              { id: 'logs' as const, label: 'Logs', icon: Terminal },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs transition ${
                  activeTab === id
                    ? 'bg-[#E4E4E7] text-[#09090B] dark:bg-[#27272A] dark:text-white'
                    : 'text-[#52525B] hover:bg-[#E4E4E7]/60 hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:bg-[#18181B] dark:hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex flex-1 flex-col overflow-y-auto bg-white dark:bg-[#09090B]">
          {/* Top Bar */}
          <div className="flex items-center justify-between border-b border-[#E4E4E7] px-6 py-3 dark:border-[#27272A]">
            <h1 className="text-sm font-medium capitalize text-[#09090B] dark:text-white">
              {activeTab}
            </h1>
            <div className="flex items-center gap-3 text-xs text-[#71717A] dark:text-[#A1A1AA]">
              <span>{data?.user.timezoneLabel ?? ''}</span>
              <span className="rounded-md border border-[#E4E4E7] bg-[#F4F4F5] px-2.5 py-1 text-[11px] font-medium text-[#27272A] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#E4E4E7]">
                Pay period
              </span>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle theme"
                className="rounded-lg border border-[#E4E4E7] bg-[#F4F4F5] p-1.5 text-[#52525B] transition hover:text-[#09090B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA] dark:hover:text-white"
              >
                {theme === 'light' ? (
                  <Moon className="h-3.5 w-3.5" />
                ) : (
                  <Sun className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>

          {apiError && (
            <div className="mx-6 mt-4 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs text-amber-700 dark:text-amber-300">
              {apiError}
            </div>
          )}

          {activeTab === 'sessions' ? (
            <div className="mx-auto w-full max-w-4xl space-y-6 px-6 py-6">
              {/* Summary & Period Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-baseline gap-4">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono-tabular text-[34px] font-semibold tracking-[-0.03em] text-[#09090B] dark:text-white">
                      ${livePayoutUsd.toFixed(2)}
                    </span>
                    <span className="text-xs leading-tight text-[#71717A]">
                      est.
                      <br />
                      payout
                    </span>
                  </div>
                  <div className="h-6 w-px bg-[#E4E4E7] dark:bg-[#27272A]" />
                  <div className="font-mono-tabular text-[26px] font-medium tracking-[-0.02em] text-[#71717A] dark:text-[#A1A1AA]">
                    {liveTotalHoursText}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setPeriodIndex((prev) => Math.min(periods.length - 1, prev + 1))
                    }
                    className="rounded-lg border border-[#E4E4E7] bg-[#F4F4F5] p-1.5 text-[#52525B] hover:text-[#09090B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA] dark:hover:text-white"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="font-mono-tabular min-w-[100px] text-center text-xs font-medium text-[#27272A] dark:text-[#E4E4E7]">
                    {currentPeriod || '—'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPeriodIndex((prev) => Math.max(0, prev - 1))}
                    className="rounded-lg border border-[#E4E4E7] bg-[#F4F4F5] p-1.5 text-[#52525B] hover:text-[#09090B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA] dark:hover:text-white"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Daily Bar Chart */}
              <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-5 dark:border-[#27272A] dark:bg-[#111113]">
                <div className="flex items-end gap-2">
                  <div className="font-mono-tabular flex h-32 flex-col justify-between pr-2 text-[10px] text-[#71717A]">
                    <span>8h</span>
                    <span>4h</span>
                    <span>0</span>
                  </div>
                  <div
                    className="grid flex-1 items-end gap-1.5 border-b border-[#E4E4E7] pb-2 dark:border-[#27272A]"
                    style={{
                      gridTemplateColumns: `repeat(${(data?.days ?? []).length || 17}, minmax(0, 1fr))`,
                    }}
                  >
                    {(data?.days ?? []).map((d) => {
                      const liveHours = d.active ? d.hours + liveOffset / 3600 : d.hours;
                      const heightPct = Math.min(100, (liveHours / 8) * 100);
                      return (
                        <div key={d.day} className="flex flex-col items-center gap-1.5">
                          <div className="flex h-28 w-full items-end justify-center">
                            <div
                              className={`w-full max-w-[14px] rounded-t-sm transition-all ${
                                liveHours === 0
                                  ? 'h-0.5 bg-[#E4E4E7] dark:bg-[#27272A]'
                                  : d.active
                                    ? 'min-h-[4px] bg-[#2563EB] dark:bg-[#3898EC]'
                                    : 'min-h-[4px] bg-[#2563EB]/35 dark:bg-[#3898EC]/35'
                              }`}
                              style={liveHours > 0 ? { height: `${heightPct}%` } : undefined}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div
                  className="font-mono-tabular mt-2 grid gap-1.5 pl-6 text-center text-[10px] text-[#71717A]"
                  style={{
                    gridTemplateColumns: `repeat(${(data?.days ?? []).length || 17}, minmax(0, 1fr))`,
                  }}
                >
                  {(data?.days ?? []).map((d) => (
                    <span
                      key={d.day}
                      className={
                        d.active
                          ? 'font-semibold text-[#2563EB] dark:text-[#3898EC]'
                          : undefined
                      }
                    >
                      {d.day}
                    </span>
                  ))}
                </div>
              </div>

              {/* Today's Sessions List */}
              <div>
                <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-3 dark:border-[#27272A]">
                  <h2 className="text-sm font-medium text-[#09090B] dark:text-white">
                    {data?.todayLabel ?? 'Sessions'}
                  </h2>
                  <span className="font-mono-tabular text-sm font-medium text-[#09090B] dark:text-white">
                    {liveTodayTotalText}
                  </span>
                </div>

                {(data?.sessions ?? []).length === 0 ? (
                  <p className="py-6 text-center text-xs text-[#71717A]">
                    No sessions recorded today yet. Click Start below to record your first session.
                  </p>
                ) : (
                  <ul className="divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
                    {(data?.sessions ?? []).map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between py-3 text-sm"
                      >
                        <span className="font-mono-tabular text-xs text-[#52525B] dark:text-[#A1A1AA]">
                          {item.range}
                        </span>
                        <span className="font-mono-tabular text-xs font-medium text-[#09090B] dark:text-[#E4E4E7]">
                          {item.duration}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ) : (
            <div className="mx-auto w-full max-w-4xl px-6 py-8">
              <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-6 dark:border-[#27272A] dark:bg-[#111113]">
                <h2 className="text-lg font-medium capitalize text-[#09090B] dark:text-white">
                  {activeTab}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                  dully5 contributor {activeTab} details are synced with your SQLite
                  account.
                </p>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Bottom Recording Bar */}
      <footer className="flex items-center justify-between border-t border-[#E4E4E7] bg-[#F4F4F5] px-4 py-2.5 dark:border-[#27272A] dark:bg-[#111113]">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={handleToggleRecording}
            disabled={!data}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-1.5 text-xs font-medium text-white transition disabled:opacity-40 ${
              data?.isRecording
                ? 'bg-[#EF4444] hover:bg-[#DC2626]'
                : 'bg-[#2563EB] hover:bg-[#1D4ED8] dark:bg-[#3898EC] dark:hover:bg-[#3444DA]'
            }`}
          >
            {data?.isRecording ? (
              <>
                <Square className="h-3 w-3 fill-current" />
                Stop
              </>
            ) : (
              <>
                <Play className="h-3 w-3 fill-current" />
                Start
              </>
            )}
          </button>

          <div className="flex items-center gap-2 text-xs">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                data?.isRecording ? 'animate-pulse bg-[#EF4444]' : 'bg-[#A1A1AA] dark:bg-[#71717A]'
              }`}
            />
            <span className="font-medium text-[#09090B] dark:text-white">
              {data?.isRecording ? 'Recording' : 'Ready'}
            </span>
            <span className="text-[#A1A1AA] dark:text-[#71717A]">•</span>
            <span className="font-mono-tabular text-[#52525B] dark:text-[#A1A1AA]">
              ${(data?.user.hourlyRate ?? 0).toFixed(2)}/hour
            </span>
          </div>
        </div>

        <div className="font-mono-tabular text-sm font-medium text-[#09090B] dark:text-white">
          {formatHMS(elapsedSeconds)}
        </div>
      </footer>
    </div>
  );
}

export default App;
