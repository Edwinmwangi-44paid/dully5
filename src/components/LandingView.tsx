import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Download,
  Lock,
  Monitor,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { ActiveView, TierInfo } from '../types';

interface LandingViewProps {
  onNavigate: (view: ActiveView) => void;
}

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Install Lightweight Client',
    description:
      'Run the native Windows or macOS companion in the background. Zero webcam or microphone permissions requested.',
    icon: Monitor,
  },
  {
    step: '02',
    title: 'Work Naturally',
    description:
      'Code, build spreadsheets, design in Figma, or browse. Idle detection automatically pauses paid time when you step away.',
    icon: Cpu,
  },
  {
    step: '03',
    title: 'Review & Get Paid',
    description:
      'Inspect local encrypted clips, delete any sensitive moments, and receive automatic bi-weekly payouts with $0.00 minimum.',
    icon: ShieldCheck,
  },
];

const TIERS: TierInfo[] = [
  {
    id: 'basic',
    name: 'Basic',
    ratePerHour: 0.1,
    description: 'General web browsing and simple UI navigation.',
    workflows: 'Chrome, Safari, File Explorer',
  },
  {
    id: 'apprentice',
    name: 'Apprentice',
    ratePerHour: 0.25,
    description: 'Everyday productivity suites, docs, and email.',
    workflows: 'Notion, Google Docs, Slack',
  },
  {
    id: 'advanced',
    name: 'Advanced',
    ratePerHour: 0.5,
    description: 'Structured data workflows, spreadsheets, and CRM.',
    workflows: 'Excel, Google Sheets, Salesforce',
  },
  {
    id: 'pro',
    name: 'Pro',
    ratePerHour: 1.0,
    description: 'Complex multi-app engineering and design workflows.',
    workflows: 'VS Code, Terminal, Figma, Blender',
  },
];

export const LandingView: React.FC<LandingViewProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-20 pb-12">
      {/* Hero Section */}
      <section className="pt-8 text-center sm:pt-12">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#27272A] bg-[#111113] px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.06em] text-[#3898EC]">
          <Sparkles className="h-3.5 w-3.5" />
          AI Computer-Use Training Network
        </div>

        <h1 className="mx-auto mt-6 max-w-4xl text-[36px] font-semibold leading-[1.08] tracking-[-0.03em] text-white sm:text-[56px]">
          Get paid hourly for your everyday computer workflows.
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-[1.6] text-[#A1A1AA] sm:text-lg">
          Record screen and input telemetry while you code, analyze data, or browse. Help
          frontier AI labs build safer, smarter desktop agents.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => onNavigate('recorder')}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#3898EC] px-6 py-3.5 text-sm font-medium text-white transition hover:bg-[#3444DA] sm:w-auto"
          >
            <Download className="h-4 w-4" />
            Download Desktop Client (Windows &amp; macOS)
          </button>
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#27272A] bg-[#111113] px-6 py-3.5 text-sm font-medium text-white transition hover:border-[#3898EC]/50 sm:w-auto"
          >
            Launch Contributor Portal
            <ArrowRight className="h-4 w-4 text-[#A1A1AA]" />
          </button>
        </div>

        <div className="mx-auto mt-8 flex max-w-3xl flex-wrap items-center justify-center gap-x-6 gap-y-2 rounded-xl border border-[#27272A] bg-[#111113]/70 px-5 py-3 text-xs font-medium text-[#A1A1AA]">
          <span className="inline-flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5 text-emerald-400" />
            No webcam
          </span>
          <span>•</span>
          <span>No microphone</span>
          <span>•</span>
          <span>Local pre-upload clip review</span>
          <span>•</span>
          <span>Bi-weekly payouts</span>
        </div>
      </section>

      {/* How It Works this is how it works*/}
      <section className="space-y-8">
        <div className="text-center">
          <p className="text-xs font-medium uppercase tracking-[0.06em] text-[#3898EC]">
            How It Works
          </p>
          <h2 className="mt-2 text-[28px] font-semibold leading-[1.15] tracking-[-0.02em] text-white sm:text-[36px]">
            Three steps to verified earnings
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {HOW_IT_WORKS.map(({ step, title, description, icon: Icon }) => (
            <div
              key={step}
              className="rounded-xl border border-[#27272A] bg-[#111113] p-6"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#27272A] bg-[#09090B] text-[#3898EC]">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="font-mono-tabular text-xs font-medium text-[#A1A1AA]">
                  STEP {step}
                </span>
              </div>
              <h3 className="mt-5 text-[20px] font-medium tracking-[-0.01em] text-white">
                {title}
              </h3>
              <p className="mt-2 text-base leading-[1.6] text-[#A1A1AA]">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Hourly Tiers -  this hourly tier*/}
      <section className="space-y-8">
        <div className="text-center">
          <p className="text-xs font-medium uppercase tracking-[0.06em] text-[#3898EC]">
            Hourly Tiers
          </p>
          <h2 className="mt-2 text-[28px] font-semibold leading-[1.15] tracking-[-0.02em] text-white sm:text-[36px]">
            Higher-complexity workflows earn more
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TIERS.map((tier) => (
            <div
              key={tier.id}
              className="flex flex-col justify-between rounded-xl border border-[#27272A] bg-[#111113] p-5 transition hover:border-[#3898EC]/50"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium uppercase tracking-[0.06em] text-[#A1A1AA]">
                    {tier.name}
                  </span>
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                </div>
                <div className="font-mono-tabular mt-3 text-2xl font-semibold text-white">
                  ${tier.ratePerHour.toFixed(2)}
                  <span className="text-sm font-normal text-[#A1A1AA]">/hr</span>
                </div>
                <p className="mt-2 text-sm leading-[1.6] text-[#A1A1AA]">
                  {tier.description}
                </p>
              </div>
              <div className="mt-4 border-t border-[#27272A] pt-3 text-xs text-[#A1A1AA]">
                <span className="font-medium text-white">Apps:</span> {tier.workflows}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
