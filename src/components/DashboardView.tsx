import React from 'react';
import {
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import type { AuditStatus, RecordingSession, TierInfo, UserProfile } from '../types';

interface DashboardViewProps {
  profile: UserProfile;
  sessions: RecordingSession[];
}

const TIERS: TierInfo[] = [
  {
    id: 'basic',
    name: 'Basic',
    ratePerHour: 0.1,
    description: 'Web browsing & simple UI navigation',
    workflows: 'Chrome, Safari',
  },
  {
    id: 'apprentice',
    name: 'Apprentice',
    ratePerHour: 0.25,
    description: 'Productivity suites, docs & email',
    workflows: 'Notion, Docs, Slack',
  },
  {
    id: 'advanced',
    name: 'Advanced',
    ratePerHour: 0.5,
    description: 'Spreadsheets, data analysis & CRM',
    workflows: 'Excel, Sheets, Salesforce',
  },
  {
    id: 'pro',
    name: 'Pro',
    ratePerHour: 1.0,
    description: 'Coding IDEs, Figma design & multi-app workflows',
    workflows: 'VS Code, Terminal, Figma',
  },
];

const STATUS_BADGE: Record<AuditStatus, string> = {
  Approved: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
  Processing: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
  Flagged: 'border-rose-500/30 bg-rose-500/10 text-rose-400',
};

export const DashboardView: React.FC<DashboardViewProps> = ({ profile, sessions }) => {
  const currentTierIndex = TIERS.findIndex((t) => t.id === profile.currentTier);

  return (
    <div className="space-y-8">
      {/* 4 KPI Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#27272A] bg-[#111113] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-[0.06em] text-[#A1A1AA]">
              Available Balance
            </span>
            <DollarSign className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="font-mono-tabular mt-3 text-[28px] font-semibold leading-none text-white">
            ${profile.balanceUsd.toFixed(2)}
          </div>
          <p className="mt-2 text-xs text-emerald-400">$0.00 minimum withdrawal</p>
        </div>

        <div className="rounded-xl border border-[#27272A] bg-[#111113] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-[0.06em] text-[#A1A1AA]">
              Today&apos;s Active Time
            </span>
            <Clock className="h-4 w-4 text-[#3898EC]" />
          </div>
          <div className="font-mono-tabular mt-3 text-[28px] font-semibold leading-none text-white">
            {profile.todayActiveHours.toFixed(1)}{' '}
            <span className="text-sm font-normal text-[#A1A1AA]">
              / {profile.dailyMaxHours.toFixed(1)} hrs
            </span>
          </div>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#09090B]">
            <div
              className="h-full rounded-full bg-[#3898EC]"
              style={{
                width: `${Math.min(100, (profile.todayActiveHours / profile.dailyMaxHours) * 100)}%`,
              }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-[#27272A] bg-[#111113] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-[0.06em] text-[#A1A1AA]">
              Current Tier
            </span>
            <Award className="h-4 w-4 text-[#3898EC]" />
          </div>
          <div className="font-mono-tabular mt-3 text-[28px] font-semibold leading-none text-white">
            ${profile.hourlyRate.toFixed(2)}
            <span className="text-sm font-normal text-[#A1A1AA]">/hr</span>
          </div>
          <p className="mt-2 text-xs capitalize text-[#A1A1AA]">
            {profile.currentTier} • ${profile.hourlyRate.toFixed(2)}/hr
          </p>
        </div>

        <div className="rounded-xl border border-[#27272A] bg-[#111113] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-[0.06em] text-[#A1A1AA]">
              Next Payout
            </span>
            <Calendar className="h-4 w-4 text-[#A1A1AA]" />
          </div>
          <div className="font-mono-tabular mt-3 text-[22px] font-semibold leading-tight text-white">
            {profile.nextPayoutSchedule}
          </div>
          <p className="mt-2 text-xs text-[#A1A1AA]">Automatic bi-weekly cycle</p>
        </div>
      </div>

      {/* Tier Progression Card */}
      <div className="rounded-xl border border-[#27272A] bg-[#111113] p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-[20px] font-medium tracking-[-0.01em] text-white">
              Tier Progression toward Pro ($1.00/hr)
            </h3>
            <p className="mt-1 text-sm text-[#A1A1AA]">
              Verified high-skill workflows (coding, spreadsheets, design, data analysis)
              accelerate your tier unlock.
            </p>
          </div>
          <span className="font-mono-tabular rounded-lg border border-[#27272A] bg-[#09090B] px-3 py-1.5 text-xs font-medium text-[#3898EC]">
            {profile.proProgressPercent}% to Pro
          </span>
        </div>

        <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-[#09090B]">
          <div
            className="h-full rounded-full bg-[#3898EC] transition-all duration-300"
            style={{ width: `${profile.proProgressPercent}%` }}
          />
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {TIERS.map((tier, idx) => {
            const isCurrent = tier.id === profile.currentTier;
            const isUnlocked = idx <= currentTierIndex;
            return (
              <div
                key={tier.id}
                className={`rounded-xl border p-4 ${isCurrent
                    ? 'border-[#3898EC]/60 bg-[#3898EC]/10'
                    : isUnlocked
                      ? 'border-[#27272A] bg-[#09090B]'
                      : 'border-[#27272A]/60 bg-[#09090B]/50 opacity-75'
                  }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-tabular text-sm font-semibold text-white">
                    {tier.name} (${tier.ratePerHour.toFixed(2)}/hr)
                  </span>
                  {isCurrent ? (
                    <span className="rounded bg-[#3898EC] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-white">
                      Current
                    </span>
                  ) : isUnlocked ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  ) : null}
                </div>
                <p className="mt-2 text-xs leading-[1.5] text-[#A1A1AA]">
                  {tier.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Session & Integrity Audit Log Table intergrity - the  intergrity*/}
      <div className="overflow-hidden rounded-xl border border-[#27272A] bg-[#111113]">
        <div className="border-b border-[#27272A] px-6 py-4">
          <h3 className="text-[20px] font-medium tracking-[-0.01em] text-white">
            Session &amp; Integrity Audit Log
          </h3>
          <p className="mt-0.5 text-sm text-[#A1A1AA]">
            Automated human-input verification and workflow classification
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#27272A] bg-[#09090B] text-xs font-medium uppercase tracking-[0.06em] text-[#A1A1AA]">
              <tr>
                <th className="px-5 py-3">Session ID</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Active Duration</th>
                <th className="px-5 py-3">Detected Workflow</th>
                <th className="px-5 py-3">Input Telemetry</th>
                <th className="px-5 py-3">Audit Status</th>
                <th className="px-5 py-3 text-right">Payout</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#27272A]">
              {sessions.map((session) => (
                <tr key={session.sessionId} className="hover:bg-[#09090B]/50">
                  <td className="font-mono-tabular whitespace-nowrap px-5 py-3.5 text-xs text-[#A1A1AA]">
                    {session.sessionId}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-[#A1A1AA]">
                    {session.date}
                  </td>
                  <td className="font-mono-tabular whitespace-nowrap px-5 py-3.5 text-xs text-white">
                    {session.activeDuration}
                  </td>
                  <td className="px-5 py-3.5 font-medium text-white">
                    {session.detectedWorkflow}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center gap-1.5 text-xs text-[#A1A1AA]">
                      {session.auditStatus === 'Flagged' ? (
                        <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />
                      ) : (
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                      )}
                      {session.inputTelemetry}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE[session.auditStatus]}`}
                    >
                      {session.auditStatus}
                    </span>
                  </td>
                  <td className="font-mono-tabular whitespace-nowrap px-5 py-3.5 text-right font-medium text-emerald-400">
                    ${session.payoutUsd.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
