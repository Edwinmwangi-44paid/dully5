export type ActiveView = 'landing' | 'recorder' | 'dashboard' | 'payouts';

export type RecordingStatus = 'ready' | 'recording' | 'idle_paused';

export type TierId = 'basic' | 'apprentice' | 'advanced' | 'pro';

export interface TierInfo {
  id: TierId;
  name: string;
  ratePerHour: number;
  description: string;
  workflows: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  balanceUsd: number;
  todayActiveHours: number;
  dailyMaxHours: number;
  currentTier: TierId;
  hourlyRate: number;
  nextPayoutSchedule: string;
  proProgressPercent: number;
}

export interface TelemetryChunk {
  id: string;
  filename: string;
  durationSeconds: number;
  sizeMb: number;
  capturedAt: string;
  workflowTag: string;
}

export type AuditStatus = 'Approved' | 'Processing' | 'Flagged';

export interface RecordingSession {
  sessionId: string;
  date: string;
  activeDuration: string;
  detectedWorkflow: string;
  inputTelemetry: string;
  auditStatus: AuditStatus;
  payoutUsd: number;
}

export type PayoutMethodType = 'mpesa' | 'paypal' | 'payoneer' | 'gcash';

export interface PayoutRecord {
  id: string;
  date: string;
  method: string;
  destination: string;
  amountUsd: number;
  status: 'Completed' | 'Processing';
}
