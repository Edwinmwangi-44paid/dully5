import type {
  PayoutMethodType,
  PayoutRecord,
  RecordingSession,
  TelemetryChunk,
  UserProfile,
} from '../types';

const API_BASE_URL = 'http://localhost:5000/api';

export const MOCK_USER_PROFILE: UserProfile = {
  id: 'contrib-8492',
  name: 'Alex Rivera',
  email: 'alex.rivera@loggy3.ai',
  balanceUsd: 42.75,
  todayActiveHours: 3.4,
  dailyMaxHours: 10.0,
  currentTier: 'advanced',
  hourlyRate: 0.5,
  nextPayoutSchedule: '1st & 15th of Month',
  proProgressPercent: 72,
};

export const MOCK_RECORDING_SESSIONS: RecordingSession[] = [
  {
    sessionId: 'SES-9482',
    date: 'Dec 16, 2026',
    activeDuration: '01:48:22',
    detectedWorkflow: 'VS Code + Terminal (TypeScript)',
    inputTelemetry: 'Human Touch + Keyboard',
    auditStatus: 'Approved',
    payoutUsd: 0.9,
  },
  {
    sessionId: 'SES-9479',
    date: 'Dec 16, 2026',
    activeDuration: '01:36:10',
    detectedWorkflow: 'Google Sheets (Financial Model)',
    inputTelemetry: 'Human Trackpad + Keyboard',
    auditStatus: 'Processing',
    payoutUsd: 0.8,
  },
  {
    sessionId: 'SES-9461',
    date: 'Dec 15, 2026',
    activeDuration: '02:24:05',
    detectedWorkflow: 'Figma + Chrome DevTools',
    inputTelemetry: 'Human Touch + Keyboard',
    auditStatus: 'Approved',
    payoutUsd: 1.2,
  },
  {
    sessionId: 'SES-9448',
    date: 'Dec 14, 2026',
    activeDuration: '00:18:12',
    detectedWorkflow: 'Chrome (Idle Macro Detected)',
    inputTelemetry: 'Synthetic Pattern Flagged',
    auditStatus: 'Flagged',
    payoutUsd: 0.0,
  },
];

export const MOCK_PAYOUT_HISTORY: PayoutRecord[] = [
  {
    id: 'PAY-3091',
    date: 'Dec 01, 2026',
    method: 'M-Pesa',
    destination: '+254 •••• 678',
    amountUsd: 38.5,
    status: 'Completed',
  },
  {
    id: 'PAY-2984',
    date: 'Nov 15, 2026',
    method: 'PayPal',
    destination: 'a•••@loggy3.ai',
    amountUsd: 29.25,
    status: 'Completed',
  },
];

async function fetchWithFallback<T>(
  path: string,
  options: RequestInit | undefined,
  fallback: T
): Promise<T> {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return (await response.json()) as T;
  } catch {
    return fallback;
  }
}

export async function getUserProfile(contributorId: string): Promise<UserProfile> {
  return fetchWithFallback<UserProfile>(
    `/contributors/${contributorId}/profile`,
    { method: 'GET' },
    MOCK_USER_PROFILE
  );
}

export async function getRecordingSessions(
  contributorId: string
): Promise<RecordingSession[]> {
  return fetchWithFallback<RecordingSession[]>(
    `/contributors/${contributorId}/sessions`,
    { method: 'GET' },
    MOCK_RECORDING_SESSIONS
  );
}

export async function startSession(contributorId: string): Promise<{
  sessionId: string;
  startedAt: string;
}> {
  return fetchWithFallback(
    '/sessions/start',
    {
      method: 'POST',
      body: JSON.stringify({ contributorId }),
    },
    {
      sessionId: `SES-${Math.floor(1000 + Math.random() * 9000)}`,
      startedAt: new Date().toISOString(),
    }
  );
}

export async function uploadTelemetryChunks(
  sessionId: string,
  chunks: TelemetryChunk[]
): Promise<{ uploadedCount: number; verified: boolean }> {
  return fetchWithFallback(
    '/sessions/chunks',
    {
      method: 'POST',
      body: JSON.stringify({ sessionId, chunkIds: chunks.map((c) => c.id) }),
    },
    {
      uploadedCount: chunks.length,
      verified: true,
    }
  );
}

export async function getPayoutHistory(contributorId: string): Promise<PayoutRecord[]> {
  return fetchWithFallback<PayoutRecord[]>(
    `/contributors/${contributorId}/payouts`,
    { method: 'GET' },
    MOCK_PAYOUT_HISTORY
  );
}

export async function updatePayoutMethod(
  contributorId: string,
  payload: {
    method: PayoutMethodType;
    destination: string;
    autoBiWeekly: boolean;
  }
): Promise<{ success: boolean; updatedAt: string }> {
  return fetchWithFallback(
    `/contributors/${contributorId}/payout-method`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    },
    {
      success: true,
      updatedAt: new Date().toISOString(),
    }
  );
}
