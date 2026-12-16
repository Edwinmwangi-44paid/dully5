import React, { useState } from 'react';
import { CheckCircle2, CreditCard, Mail, Smartphone, Wallet } from 'lucide-react';
import type { PayoutMethodType, PayoutRecord } from '../types';

interface PayoutViewProps {
  balanceUsd: number;
  history: PayoutRecord[];
}

interface MethodOption {
  id: PayoutMethodType;
  name: string;
  inputType: 'phone' | 'email';
  placeholder: string;
  hint: string;
}

const PAYOUT_METHODS: MethodOption[] = [
  {
    id: 'mpesa',
    name: 'M-Pesa',
    inputType: 'phone',
    placeholder: '+254 712 345 678',
    hint: 'Enter your registered M-Pesa mobile number with country code.',
  },
  {
    id: 'paypal',
    name: 'PayPal',
    inputType: 'email',
    placeholder: 'contributor@example.com',
    hint: 'Enter the email address linked to your verified PayPal account.',
  },
  {
    id: 'payoneer',
    name: 'Payoneer',
    inputType: 'email',
    placeholder: 'payoneer@example.com',
    hint: 'Enter your Payoneer account email address.',
  },
  {
    id: 'gcash',
    name: 'GCash',
    inputType: 'phone',
    placeholder: '+63 917 123 4567',
    hint: 'Enter your registered GCash mobile number with country code.',
  },
];

function validateDestination(type: 'phone' | 'email', value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return type === 'phone' ? 'Phone number is required.' : 'Email address is required.';
  }
  if (type === 'email') {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmed)) {
      return 'Please enter a valid email address.';
    }
  } else {
    const digitsOnly = trimmed.replace(/[\s\-()]/g, '');
    if (!/^\+?\d{9,15}$/.test(digitsOnly)) {
      return 'Please enter a valid phone number (9–15 digits, optional +).';
    }
  }
  return null;
}

export const PayoutView: React.FC<PayoutViewProps> = ({ balanceUsd, history }) => {
  const [selectedMethod, setSelectedMethod] = useState<PayoutMethodType>('mpesa');
  const [destination, setDestination] = useState<string>('+254 712 345 678');
  const [autoBiWeekly, setAutoBiWeekly] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  const activeOption = PAYOUT_METHODS.find((m) => m.id === selectedMethod)!;

  const handleSelectMethod = (method: PayoutMethodType) => {
    setSelectedMethod(method);
    setDestination('');
    setError(null);
    setSavedMessage(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateDestination(activeOption.inputType, destination);
    if (validationError) {
      setError(validationError);
      setSavedMessage(null);
      return;
    }
    setError(null);
    setSavedMessage(
      `Saved ${activeOption.name} (${destination.trim()}) • Auto bi-weekly payouts ${
        autoBiWeekly ? 'enabled' : 'disabled'
      }.`
    );
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Payout Method Selector & Form */}
        <div className="rounded-xl border border-[#27272A] bg-[#111113] p-6 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-[20px] font-medium tracking-[-0.01em] text-white">
                Payout Method &amp; Settings
              </h3>
              <p className="mt-1 text-sm text-[#A1A1AA]">
                $0.00 minimum withdrawal threshold. Dispatched on the 1st &amp; 15th.
              </p>
            </div>
            <span className="font-mono-tabular rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
              $0.00 Minimum
            </span>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {PAYOUT_METHODS.map((method) => {
              const isSelected = method.id === selectedMethod;
              return (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => handleSelectMethod(method.id)}
                  className={`flex flex-col items-start gap-2 rounded-xl border p-3.5 text-left transition ${
                    isSelected
                      ? 'border-[#3898EC] bg-[#3898EC]/10 text-white'
                      : 'border-[#27272A] bg-[#09090B] text-[#A1A1AA] hover:border-[#3898EC]/40 hover:text-white'
                  }`}
                >
                  <CreditCard
                    className={`h-4 w-4 ${isSelected ? 'text-[#3898EC]' : 'text-[#A1A1AA]'}`}
                  />
                  <span className="text-sm font-medium">{method.name}</span>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSave} className="mt-5 space-y-5">
            <div>
              <label
                htmlFor="payout-destination"
                className="block text-xs font-medium uppercase tracking-[0.06em] text-[#A1A1AA]"
              >
                {activeOption.name}{' '}
                {activeOption.inputType === 'phone' ? 'Phone Number' : 'Account Email'}
              </label>
              <div className="relative mt-2">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#A1A1AA]">
                  {activeOption.inputType === 'phone' ? (
                    <Smartphone className="h-4 w-4" />
                  ) : (
                    <Mail className="h-4 w-4" />
                  )}
                </div>
                <input
                  id="payout-destination"
                  type={activeOption.inputType === 'email' ? 'email' : 'tel'}
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder={activeOption.placeholder}
                  className="w-full rounded-xl border border-[#27272A] bg-[#09090B] py-2.5 pl-10 pr-4 text-sm text-white placeholder-[#52525B] focus:border-[#3898EC] focus:outline-none"
                />
              </div>
              <p className="mt-1.5 text-xs text-[#A1A1AA]">{activeOption.hint}</p>
              {error && <p className="mt-1.5 text-xs text-rose-400">{error}</p>}
            </div>

            {/* Automatic Bi-Weekly Toggle */}
            <div className="flex items-center justify-between rounded-xl border border-[#27272A] bg-[#09090B] px-4 py-3">
              <div>
                <p className="text-sm font-medium text-white">
                  Automatic Bi-Weekly Payouts
                </p>
                <p className="text-xs text-[#A1A1AA]">
                  Automatically transfer your balance on the 1st and 15th of each month.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={autoBiWeekly}
                onClick={() => setAutoBiWeekly((prev) => !prev)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border border-transparent transition-colors ${
                  autoBiWeekly ? 'bg-[#3898EC]' : 'bg-[#27272A]'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white transition ${
                    autoBiWeekly ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {savedMessage && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{savedMessage}</span>
              </div>
            )}

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#3898EC] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#3444DA]"
            >
              Save Payout Settings
            </button>
          </form>
        </div>

        {/* Summary Card */}
        <div className="rounded-xl border border-[#27272A] bg-[#111113] p-6">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.06em] text-[#A1A1AA]">
            <Wallet className="h-4 w-4 text-[#3898EC]" />
            <span>Next Scheduled Payout</span>
          </div>
          <div className="font-mono-tabular mt-3 text-[36px] font-semibold leading-none text-white">
            ${balanceUsd.toFixed(2)}
          </div>
          <p className="mt-2 text-xs text-[#A1A1AA]">
            Scheduled for the 1st of next month via {activeOption.name}.
          </p>
          <div className="mt-6 space-y-2.5 border-t border-[#27272A] pt-4 text-xs">
            <div className="flex justify-between">
              <span className="text-[#A1A1AA]">Minimum threshold</span>
              <span className="font-mono-tabular font-medium text-emerald-400">
                $0.00 (None)
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#A1A1AA]">Transfer fee</span>
              <span className="font-mono-tabular font-medium text-white">$0.00</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#A1A1AA]">Auto-payout</span>
              <span className="font-medium text-white">
                {autoBiWeekly ? 'Enabled' : 'Manual'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Payout History Table */}
      <div className="overflow-hidden rounded-xl border border-[#27272A] bg-[#111113]">
        <div className="border-b border-[#27272A] px-6 py-4">
          <h3 className="text-[20px] font-medium tracking-[-0.01em] text-white">
            Payout Transaction History
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#27272A] bg-[#09090B] text-xs font-medium uppercase tracking-[0.06em] text-[#A1A1AA]">
              <tr>
                <th className="px-5 py-3">Transaction ID</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Method</th>
                <th className="px-5 py-3">Destination</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#27272A]">
              {history.map((entry) => (
                <tr key={entry.id} className="hover:bg-[#09090B]/50">
                  <td className="font-mono-tabular whitespace-nowrap px-5 py-3.5 text-xs text-[#A1A1AA]">
                    {entry.id}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-[#A1A1AA]">
                    {entry.date}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 font-medium text-white">
                    {entry.method}
                  </td>
                  <td className="font-mono-tabular whitespace-nowrap px-5 py-3.5 text-xs text-[#A1A1AA]">
                    {entry.destination}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5">
                    <span className="inline-flex rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
                      {entry.status}
                    </span>
                  </td>
                  <td className="font-mono-tabular whitespace-nowrap px-5 py-3.5 text-right font-medium text-emerald-400">
                    ${entry.amountUsd.toFixed(2)}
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
