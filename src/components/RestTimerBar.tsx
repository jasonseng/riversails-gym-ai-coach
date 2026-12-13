import React, { useEffect } from 'react';
import { Minus, Plus, Timer, X } from 'lucide-react';

interface RestTimerBarProps {
  remainingSeconds: number;
  totalSeconds: number;
  exerciseName: string;
  soundEnabled: boolean;
  onAdjust: (delta: number) => void;
  onDismiss: () => void;
}

function playFinishBeep() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.setValueAtTime(1174.66, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.14, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.36);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.38);
  } catch {
    // Ignore autoplay restriction if user has muted audio
  }
}

export const RestTimerBar: React.FC<RestTimerBarProps> = ({
  remainingSeconds,
  totalSeconds,
  exerciseName,
  soundEnabled,
  onAdjust,
  onDismiss,
}) => {
  useEffect(() => {
    if (remainingSeconds === 0 && totalSeconds > 0 && soundEnabled) {
      playFinishBeep();
    }
  }, [remainingSeconds, totalSeconds, soundEnabled]);

  if (totalSeconds <= 0) return null;

  const mins = Math.floor(remainingSeconds / 60);
  const secs = remainingSeconds % 60;
  const pct = Math.max(0, Math.min(100, (remainingSeconds / Math.max(1, totalSeconds)) * 100));
  const done = remainingSeconds === 0;

  return (
    <div className="fixed inset-x-0 bottom-[74px] z-40 mx-auto max-w-md px-3">
      <div
        className={`overflow-hidden rounded-2xl border shadow-2xl backdrop-blur-md transition ${
          done
            ? 'border-emerald-400 bg-emerald-950/95'
            : 'border-slate-700 bg-[#101824]/95'
        }`}
      >
        <div className="h-1 w-full bg-slate-800">
          <div
            className={`h-full transition-all duration-1000 ${
              done ? 'bg-emerald-400' : 'bg-cyan-400'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="flex items-center justify-between gap-2 px-3 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                done ? 'bg-emerald-400 text-slate-950' : 'bg-cyan-500/20 text-cyan-300'
              }`}
            >
              <Timer className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-baseline gap-1.5">
                <span className="font-mono text-lg font-extrabold text-white">
                  {done ? 'GO!' : `${mins}:${secs.toString().padStart(2, '0')}`}
                </span>
                <span className="text-[11px] font-semibold text-slate-400">
                  {done ? 'Rest complete' : 'Rest Timer'}
                </span>
              </div>
              <div className="truncate text-[11px] text-slate-400">{exerciseName}</div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => onAdjust(-15)}
              className="flex h-9 items-center gap-0.5 rounded-xl bg-slate-800 px-2 text-xs font-bold text-slate-200 active:scale-95"
            >
              <Minus className="h-3 w-3" />
              15s
            </button>
            <button
              type="button"
              onClick={() => onAdjust(15)}
              className="flex h-9 items-center gap-0.5 rounded-xl bg-slate-800 px-2 text-xs font-bold text-slate-200 active:scale-95"
            >
              <Plus className="h-3 w-3" />
              15s
            </button>
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Skip rest timer"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-800/80 text-slate-300 active:scale-95"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
