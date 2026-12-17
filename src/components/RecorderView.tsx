import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Eye,
  Film,
  Pause,
  Play,
  ShieldCheck,
  Square,
  Timer,
  Trash2,
  UploadCloud,
  VideoOff,
  X,
} from 'lucide-react';
import type { RecordingStatus, TelemetryChunk } from '../types';

interface RecorderViewProps {
  hourlyRate: number;
  onUploadComplete: (uploadedSeconds: number, earnedUsd: number) => void;
}

const INITIAL_CHUNKS: TelemetryChunk[] = [
  {
    id: 'chunk-1',
    filename: 'clip_01_vscode.mp4',
    durationSeconds: 252, // 04:12
    sizeMb: 18.4,
    capturedAt: 'Today, 14:12',
    workflowTag: 'VS Code + Terminal',
  },
  {
    id: 'chunk-2',
    filename: 'clip_02_sheets.mp4',
    durationSeconds: 345, // 05:45
    sizeMb: 24.9,
    capturedAt: 'Today, 14:18',
    workflowTag: 'Google Sheets',
  },
];

function formatHMS(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return [hrs, mins, secs].map((v) => String(v).padStart(2, '0')).join(':');
}

function formatMMSS(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const RecorderView: React.FC<RecorderViewProps> = ({
  hourlyRate,
  onUploadComplete,
}) => {
  const [status, setStatus] = useState<RecordingStatus>('ready');
  const [activeSeconds, setActiveSeconds] = useState<number>(0);
  const [totalSeconds, setTotalSeconds] = useState<number>(0);
  const [idleCountdown, setIdleCountdown] = useState<number | null>(null);
  const [chunks, setChunks] = useState<TelemetryChunk[]>(INITIAL_CHUNKS);
  const [previewChunk, setPreviewChunk] = useState<TelemetryChunk | null>(null);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);

  useEffect(() => {
    if (status === 'ready') return;

    const interval = window.setInterval(() => {
      setTotalSeconds((prev) => prev + 1);
      if (status === 'recording') {
        setActiveSeconds((prev) => prev + 1);
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [status]);

  useEffect(() => {
    if (idleCountdown === null) return;
    if (idleCountdown <= 0) {
      setStatus('idle_paused');
      setIdleCountdown(null);
      return;
    }

    const timer = window.setTimeout(() => {
      setIdleCountdown((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [idleCountdown]);

  const handleStart = () => {
    setUploadNotice(null);
    setIdleCountdown(null);
    setStatus('recording');
  };

  const handlePause = () => {
    setIdleCountdown(null);
    setStatus('idle_paused');
  };

  const handleEndAndReview = () => {
    setIdleCountdown(null);
    if (activeSeconds > 0) {
      const nextIndex = chunks.length + 1;
      const newChunk: TelemetryChunk = {
        id: `chunk-${Date.now()}`,
        filename: `clip_${String(nextIndex).padStart(2, '0')}_session.mp4`,
        durationSeconds: activeSeconds,
        sizeMb: Number(Math.max(0.4, activeSeconds * 0.072).toFixed(1)),
        capturedAt: 'Just now',
        workflowTag: 'Desktop Capture',
      };
      setChunks((prev) => [newChunk, ...prev]);
    }
    setStatus('ready');
    setActiveSeconds(0);
    setTotalSeconds(0);
  };

  const handleSimulateIdle = () => {
    if (status !== 'recording') {
      setStatus('recording');
    }
    setIdleCountdown(10);
  };

  const handleDeleteChunk = (id: string) => {
    setChunks((prev) => prev.filter((chunk) => chunk.id !== id));
    if (previewChunk?.id === id) {
      setPreviewChunk(null);
    }
  };

  const handleUploadSession = () => {
    if (chunks.length === 0) return;
    const totalUploadedSeconds = chunks.reduce((sum, c) => sum + c.durationSeconds, 0);
    const earned = Number(((totalUploadedSeconds / 3600) * hourlyRate).toFixed(2));
    onUploadComplete(totalUploadedSeconds, earned);
    setChunks([]);
    setUploadNotice(
      `Uploaded ${chunks.length} verified clip(s). +$${earned.toFixed(2)} credited to your balance.`
    );
  };

  const statusConfig = {
    recording: {
      label: 'RECORDING ACTIVE',
      pillClass: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400',
      dotClass: 'bg-emerald-400 animate-pulse',
    },
    idle_paused: {
      label: 'AUTO-PAUSED: IDLE',
      pillClass: 'border-amber-500/40 bg-amber-500/10 text-amber-400',
      dotClass: 'bg-amber-400',
    },
    ready: {
      label: 'READY',
      pillClass: 'border-[#27272A] bg-[#18181B] text-[#A1A1AA]',
      dotClass: 'bg-[#A1A1AA]',
    },
  }[status];

  return (
    <div className="mx-auto max-w-3xl">
      <div className="overflow-hidden rounded-xl border border-[#27272A] bg-[#111113] shadow-2xl">
        {/* Simulated Electron Window Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#27272A] bg-[#09090B] px-5 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#27272A]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#27272A]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#27272A]" />
            </div>
            <span className="text-xs font-medium uppercase tracking-[0.06em] text-[#A1A1AA]">
              Loggy3 Desktop Companion v2.1
            </span>
          </div>

          <div
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium uppercase tracking-[0.06em] ${statusConfig.pillClass}`}
          >
            <span className={`h-2 w-2 rounded-full ${statusConfig.dotClass}`} />
            {statusConfig.label}
          </div>
        </div>

        <div className="space-y-6 p-6">
          {/* Dual Monospace Timers - Timers*/}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-[#27272A] bg-[#09090B] p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-[0.06em] text-[#A1A1AA]">
                  Active Paid Time
                </span>
                <Timer className="h-4 w-4 text-emerald-400" />
              </div>
              <div className="font-mono-tabular mt-2 text-[36px] font-semibold leading-none text-white sm:text-[42px]">
                {formatHMS(activeSeconds)}
              </div>
              <p className="font-mono-tabular mt-2 text-xs text-emerald-400">
                +${hourlyRate.toFixed(2)}/hr rate active
              </p>
            </div>

            <div className="rounded-xl border border-[#27272A] bg-[#09090B] p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-[0.06em] text-[#A1A1AA]">
                  Total Elapsed Session
                </span>
                <Clock className="h-4 w-4 text-[#A1A1AA]" />
              </div>
              <div className="font-mono-tabular mt-2 text-[36px] font-semibold leading-none text-[#A1A1AA] sm:text-[42px]">
                {formatHMS(totalSeconds)}
              </div>
              <p className="mt-2 text-xs text-[#A1A1AA]">
                {idleCountdown !== null
                  ? `No input detected — pausing in ${idleCountdown}s`
                  : 'Includes active & idle-paused intervals'}
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleStart}
              disabled={status === 'recording'}
              className="inline-flex items-center gap-2 rounded-xl bg-[#3898EC] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#3444DA] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Play className="h-4 w-4 fill-current" />
              {status === 'idle_paused' ? 'Resume Session' : 'Start Session'}
            </button>

            <button
              type="button"
              onClick={handlePause}
              disabled={status !== 'recording'}
              className="inline-flex items-center gap-2 rounded-xl border border-[#27272A] bg-[#09090B] px-4 py-2.5 text-sm font-medium text-white transition hover:border-amber-500/40 hover:text-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Pause className="h-4 w-4" />
              Pause
            </button>

            <button
              type="button"
              onClick={handleEndAndReview}
              disabled={status === 'ready'}
              className="inline-flex items-center gap-2 rounded-xl border border-[#27272A] bg-[#09090B] px-4 py-2.5 text-sm font-medium text-white transition hover:border-rose-500/40 hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Square className="h-4 w-4 fill-current" />
              End &amp; Review
            </button>

            <button
              type="button"
              onClick={handleSimulateIdle}
              className="ml-auto inline-flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs font-medium text-amber-300 transition hover:bg-amber-500/20"
            >
              Simulate 10s Idle
            </button>
          </div>

          {/* Hardware & Input Telemetry Strip - Telemetry */}
          <div className="grid grid-cols-1 gap-2 rounded-xl border border-[#27272A] bg-[#09090B] p-3.5 text-xs sm:grid-cols-3">
            <div className="flex items-center gap-2 text-emerald-400">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>Input Source: Touchscreen / Trackpad Verified</span>
            </div>
            <div className="flex items-center gap-2 text-emerald-400 sm:justify-center">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Injected Bot Filter: Clean</span>
            </div>
            <div className="flex items-center gap-2 text-[#A1A1AA] sm:justify-end">
              <VideoOff className="h-4 w-4 shrink-0" />
              <span>Mic &amp; Webcam: Hardware Disabled</span>
            </div>
          </div>

          {/* Pre-Upload Privacy Review Queue privacy queue containsa all  the privacy queues */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[20px] font-medium tracking-[-0.01em] text-white">
                  Pre-Upload Privacy Review Queue
                </h3>
                <p className="text-sm text-[#A1A1AA]">
                  Inspect encrypted local clips and remove sensitive moments before upload.
                </p>
              </div>
              <span className="font-mono-tabular rounded-lg border border-[#27272A] bg-[#09090B] px-2.5 py-1 text-xs text-[#A1A1AA]">
                {chunks.length} {chunks.length === 1 ? 'clip' : 'clips'}
              </span>
            </div>

            {uploadNotice && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{uploadNotice}</span>
              </div>
            )}

            {chunks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#27272A] bg-[#09090B]/60 px-4 py-8 text-center text-sm text-[#A1A1AA]">
                No local clips in queue. Start and end a session to capture a new clip.
              </div>
            ) : (
              <ul className="divide-y divide-[#27272A] overflow-hidden rounded-xl border border-[#27272A] bg-[#09090B]">
                {chunks.map((chunk) => (
                  <li
                    key={chunk.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#27272A] bg-[#111113] text-[#3898EC]">
                        <Film className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-mono-tabular text-sm font-medium text-white">
                          {chunk.filename}{' '}
                          <span className="text-[#A1A1AA]">
                            • {formatMMSS(chunk.durationSeconds)} • {chunk.sizeMb} MB
                          </span>
                        </p>
                        <p className="text-xs text-[#A1A1AA]">
                          {chunk.workflowTag} • {chunk.capturedAt}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewChunk(chunk)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#27272A] bg-[#111113] px-3 py-1.5 text-xs font-medium text-white transition hover:border-[#3898EC]/50"
                      >
                        <Eye className="h-3.5 w-3.5 text-[#3898EC]" />
                        Preview
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteChunk(chunk.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-400 transition hover:bg-rose-500/20"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete Clip
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <button
              type="button"
              onClick={handleUploadSession}
              disabled={chunks.length === 0}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#3898EC] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#3444DA] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <UploadCloud className="h-4 w-4" />
              Upload Verified Session
            </button>
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      {previewChunk && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg overflow-hidden rounded-xl border border-[#27272A] bg-[#111113] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#27272A] px-5 py-3.5">
              <div>
                <p className="font-mono-tabular text-sm font-medium text-white">
                  {previewChunk.filename}
                </p>
                <p className="text-xs text-[#A1A1AA]">
                  Local Encrypted Preview • {formatMMSS(previewChunk.durationSeconds)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewChunk(null)}
                className="rounded-lg border border-[#27272A] bg-[#09090B] p-1.5 text-[#A1A1AA] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5">
              <div className="flex aspect-video flex-col items-center justify-center rounded-xl border border-[#27272A] bg-[#09090B] p-6 text-center">
                <Film className="h-10 w-10 text-[#3898EC]" />
                <p className="mt-3 text-sm font-medium text-white">
                  {previewChunk.workflowTag}
                </p>
                <p className="mt-1 text-xs text-[#A1A1AA]">
                  Screen &amp; input telemetry stream ({previewChunk.sizeMb} MB)
                </p>
              </div>

              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => handleDeleteChunk(previewChunk.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs font-medium text-rose-400 hover:bg-rose-500/20"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete Clip
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewChunk(null)}
                  className="rounded-xl bg-[#3898EC] px-4 py-2 text-xs font-medium text-white hover:bg-[#3444DA]"
                >
                  Close Preview
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
