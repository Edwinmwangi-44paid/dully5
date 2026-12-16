import React from 'react';
import { Activity, Home, LayoutDashboard, Monitor, Wallet } from 'lucide-react';
import type { ActiveView } from '../types';

interface TopNavProps {
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  balanceUsd: number;
  tierLabel: string;
}

const NAV_ITEMS: {
  id: ActiveView;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'landing', label: 'Overview', icon: Home },
  { id: 'recorder', label: 'Recorder Companion', icon: Monitor },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'payouts', label: 'Payouts', icon: Wallet },
];

export const TopNav: React.FC<TopNavProps> = ({
  activeView,
  onSelectView,
  balanceUsd,
  tierLabel,
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-[#27272A] bg-[#09090B]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onSelectView('landing')}
            className="flex items-center gap-3 text-left"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#3898EC]/30 bg-[#3898EC]/10 text-[#3898EC]">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-semibold tracking-[-0.02em] text-white">
                  Loggy3
                </span>
                <span className="font-mono-tabular rounded-full border border-[#27272A] bg-[#111113] px-2.5 py-0.5 text-[11px] font-medium text-[#A1A1AA]">
                  {tierLabel}
                </span>
              </div>
              <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#A1A1AA]">
                Computer-Use Network
              </p>
            </div>
          </button>

          <div className="flex items-center gap-2 rounded-xl border border-[#27272A] bg-[#111113] px-3 py-1.5 lg:hidden">
            <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#A1A1AA]">
              Balance
            </span>
            <span className="font-mono-tabular text-sm font-semibold text-emerald-400">
              ${balanceUsd.toFixed(2)}
            </span>
          </div>
        </div>

        <nav className="flex items-center gap-1 overflow-x-auto rounded-xl border border-[#27272A] bg-[#111113] p-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeView === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectView(id)}
                className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#27272A] text-white'
                    : 'text-[#A1A1AA] hover:bg-[#18181B] hover:text-white'
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${isActive ? 'text-[#3898EC]' : 'text-[#A1A1AA]'}`}
                />
                {label}
              </button>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <div className="flex items-center gap-2.5 rounded-xl border border-[#27272A] bg-[#111113] px-3.5 py-1.5">
            <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#A1A1AA]">
              Balance
            </span>
            <span className="font-mono-tabular text-sm font-semibold text-emerald-400">
              ${balanceUsd.toFixed(2)}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onSelectView('dashboard')}
            className="rounded-xl bg-[#3898EC] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#3444DA]"
          >
            Open Dashboard
          </button>
        </div>
      </div>
    </header>
  );
};
