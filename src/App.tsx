import { useEffect, useState } from 'react';
import {
  BarChart2,
  ChevronLeft,
  ChevronRight,
  FileText,
  Film,
  HelpCircle,
  LogOut,
  PenTool,
  Play,
  Shield,
  Square,
  Terminal,
  User,
} from 'lucide-react';

type SidebarTab = 'sessions' | 'terms' | 'privacy' | 'agreement' | 'faq' | 'logs';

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

const PAY_PERIOD_DAYS: DayBar[] = [
  { day: 15, hours: 5.1 },
  { day: 16, hours: 7.2, active: true },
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
  { day: 31, hours: 0 },
];

const TODAY_SESSIONS: SessionItem[] = [
  { id: '1', range: '09:20 PM – 10:20 PM', duration: '1h 0m 20s' },
  { id: '2', range: '08:14 PM – 09:15 PM', duration: '1h 1m 5s' },
  { id: '3', range: '06:25 PM – 07:31 PM', duration: '1h 6m 19s' },
  { id: '4', range: '04:59 PM – 06:00 PM', duration: '1h 1m 16s' },
  { id: '5', range: '03:04 PM – 04:05 PM', duration: '1h 1m 10s' },
  { id: '6', range: '02:58 PM – 03:03 PM', duration: '5m 50s' },
];

function formatHMS(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return [hrs, mins, secs].map((v) => String(v).padStart(2, '0')).join(':');
}

export function App() {
  const [activeTab, setActiveTab] = useState<SidebarTab>('sessions');
  const [isRecording, setIsRecording] = useState<boolean>(true);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(3349); // 00:55:49
  const [periodIndex, setPeriodIndex] = useState<number>(0);

  const periods = ['Dec 15 – 31', 'Dec 1 – 14', 'Nov 15 – 30'];

  useEffect(() => {
    if (!isRecording) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRecording]);

  return (
    <div className="flex min-h-screen flex-col bg-[#09090B] text-[#FAFAFA]">
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar */}
        <aside className="flex w-56 shrink-0 flex-col border-r border-[#27272A] bg-[#111113] px-3 py-4">
          <div className="mb-5 flex items-center gap-2.5 px-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-[#3898EC]/15 text-xs font-semibold text-[#3898EC]">
              d5
            </div>
            <span className="text-sm font-semibold tracking-[-0.02em] text-white">
              dully5
            </span>
          </div>

          {/* Account */}
          <div className="space-y-2 border-b border-[#27272A] pb-4">
            <p className="px-2 text-[11px] font-medium uppercase tracking-[0.06em] text-[#71717A]">
              Account
            </p>
            <div className="flex items-center gap-2 px-2 text-xs text-[#E4E4E7]">
              <User className="h-3.5 w-3.5 shrink-0 text-[#71717A]" />
              <span className="truncate">edumwas4735@g...</span>
            </div>
            <div className="flex items-center gap-2 px-2">
              <BarChart2 className="h-3.5 w-3.5 shrink-0 text-[#3898EC]" />
              <span className="rounded-md border border-[#27272A] bg-[#18181B] px-2 py-0.5 text-[11px] font-medium text-[#E4E4E7]">
                Advanced
              </span>
            </div>
            <button
              type="button"
              className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-[#A1A1AA] transition hover:bg-[#18181B] hover:text-white"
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
                  ? 'bg-[#3898EC] text-white'
                  : 'text-[#A1A1AA] hover:bg-[#18181B] hover:text-white'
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
                    ? 'bg-[#27272A] text-white'
                    : 'text-[#A1A1AA] hover:bg-[#18181B] hover:text-white'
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
                    ? 'bg-[#27272A] text-white'
                    : 'text-[#A1A1AA] hover:bg-[#18181B] hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex flex-1 flex-col overflow-y-auto bg-[#09090B]">
          {/* Top Bar */}
          <div className="flex items-center justify-between border-b border-[#27272A] px-6 py-3">
            <h1 className="text-sm font-medium text-white capitalize">{activeTab}</h1>
            <div className="flex items-center gap-3 text-xs text-[#A1A1AA]">
              <span>UTC days • East Africa Time</span>
              <span className="rounded-md border border-[#27272A] bg-[#111113] px-2.5 py-1 text-[11px] font-medium text-[#E4E4E7]">
                Pay period
              </span>
            </div>
          </div>

          {activeTab === 'sessions' ? (
            <div className="mx-auto w-full max-w-4xl space-y-6 px-6 py-6">
              {/* Summary & Period Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-baseline gap-4">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono-tabular text-[34px] font-semibold tracking-[-0.03em] text-white">
                      $6.18
                    </span>
                    <span className="text-xs leading-tight text-[#71717A]">
                      est.
                      <br />
                      payout
                    </span>
                  </div>
                  <div className="h-6 w-px bg-[#27272A]" />
                  <div className="font-mono-tabular text-[26px] font-medium tracking-[-0.02em] text-[#A1A1AA]">
                    12<span className="text-base text-[#71717A]">h</span> 21
                    <span className="text-base text-[#71717A]">m</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setPeriodIndex((prev) => Math.min(periods.length - 1, prev + 1))
                    }
                    className="rounded-lg border border-[#27272A] bg-[#111113] p-1.5 text-[#A1A1AA] hover:text-white"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="font-mono-tabular min-w-[100px] text-center text-xs font-medium text-[#E4E4E7]">
                    {periods[periodIndex]}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPeriodIndex((prev) => Math.max(0, prev - 1))}
                    className="rounded-lg border border-[#27272A] bg-[#111113] p-1.5 text-[#A1A1AA] hover:text-white"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Daily Bar Chart */}
              <div className="rounded-xl border border-[#27272A] bg-[#111113] p-5">
                <div className="flex items-end gap-2">
                  <div className="font-mono-tabular flex h-32 flex-col justify-between pr-2 text-[10px] text-[#71717A]">
                    <span>8h</span>
                    <span>4h</span>
                    <span>0</span>
                  </div>
                  <div className="grid flex-1 grid-cols-17 items-end gap-1.5 border-b border-[#27272A] pb-2">
                    {PAY_PERIOD_DAYS.map((d) => {
                      const heightPct = Math.min(100, (d.hours / 8) * 100);
                      return (
                        <div key={d.day} className="flex flex-col items-center gap-1.5">
                          <div className="flex h-28 w-full items-end justify-center">
                            <div
                              className={`w-full max-w-[14px] rounded-t-sm transition-all ${
                                d.hours === 0
                                  ? 'h-0.5 bg-[#27272A]'
                                  : d.active
                                    ? 'bg-[#3898EC]'
                                    : 'bg-[#3898EC]/35'
                              }`}
                              style={d.hours > 0 ? { height: `${heightPct}%` } : undefined}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="font-mono-tabular mt-2 grid grid-cols-17 gap-1.5 pl-6 text-center text-[10px] text-[#71717A]">
                  {PAY_PERIOD_DAYS.map((d) => (
                    <span
                      key={d.day}
                      className={d.active ? 'font-semibold text-[#3898EC]' : undefined}
                    >
                      {d.day}
                    </span>
                  ))}
                </div>
              </div>

              {/* Today's Sessions List */}
              <div>
                <div className="flex items-center justify-between border-b border-[#27272A] pb-3">
                  <h2 className="text-sm font-medium text-white">
                    Today • Dec 16 (UTC)
                  </h2>
                  <span className="font-mono-tabular text-sm font-medium text-white">
                    7h 13m
                  </span>
                </div>

                <ul className="divide-y divide-[#27272A]">
                  {TODAY_SESSIONS.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between py-3 text-sm"
                    >
                      <span className="font-mono-tabular text-xs text-[#A1A1AA]">
                        {item.range}
                      </span>
                      <span className="font-mono-tabular text-xs font-medium text-[#E4E4E7]">
                        {item.duration}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="mx-auto w-full max-w-4xl px-6 py-8">
              <div className="rounded-xl border border-[#27272A] bg-[#111113] p-6">
                <h2 className="text-lg font-medium capitalize text-white">
                  {activeTab}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                  dully5 contributor {activeTab} details and local diagnostics are
                  synced with your account.
                </p>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Bottom Recording Bar */}
      <footer className="flex items-center justify-between border-t border-[#27272A] bg-[#111113] px-4 py-2.5">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setIsRecording((prev) => !prev)}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-1.5 text-xs font-medium text-white transition ${
              isRecording
                ? 'bg-[#EF4444] hover:bg-[#DC2626]'
                : 'bg-[#3898EC] hover:bg-[#3444DA]'
            }`}
          >
            {isRecording ? (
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
                isRecording ? 'animate-pulse bg-[#EF4444]' : 'bg-[#71717A]'
              }`}
            />
            <span className="font-medium text-white">
              {isRecording ? 'Recording' : 'Ready'}
            </span>
            <span className="text-[#71717A]">•</span>
            <span className="font-mono-tabular text-[#A1A1AA]">$0.50/hour</span>
          </div>
        </div>

        <div className="font-mono-tabular text-sm font-medium text-white">
          {formatHMS(elapsedSeconds)}
        </div>
      </footer>
    </div>
  );
}

export default App;
