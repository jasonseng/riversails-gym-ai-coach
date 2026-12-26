import React, { useEffect, useRef, useState } from 'react';
import { Minus, Plus, Timer, X } from 'lucide-react';
import type { PersistedRestTimer } from '../services/storage';

interface RestTimerBarProps {
  timer: PersistedRestTimer | null;
  soundEnabled: boolean;
  compactForKeyboard?: boolean;
  onAdjust: (deltaSeconds: number) => void;
  onDismiss: () => void;
}

function playFinishBeep() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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

function computeRemaining(endAtMs: number): number {
  return Math.max(0, Math.ceil((endAtMs - Date.now()) / 1000));
}

/**
 * Isolated, drift-free rest timer driven by an absolute endAtMs timestamp (Fixes P2-16).
 * Survives screen locking, background tab suspension, and page reloads without re-rendering App.tsx every second.
 */
export const RestTimerBar: React.FC<RestTimerBarProps> = ({
  timer,
  soundEnabled,
  compactForKeyboard = false,
  onAdjust,
  onDismiss,
}) => {
  const [remainingSeconds, setRemainingSeconds] = useState<number>(() =>
    timer ? computeRemaining(timer.endAtMs) : 0
  );
  const beepedEndAtRef = useRef<number | null>(null);

  useEffect(() => {
    if (!timer || timer.totalSeconds <= 0) {
      setRemainingSeconds(0);
      return;
    }

    const syncNow = () => {
      const rem = computeRemaining(timer.endAtMs);
      setRemainingSeconds(rem);
      if (rem === 0 && soundEnabled && beepedEndAtRef.current !== timer.endAtMs) {
        beepedEndAtRef.current = timer.endAtMs;
        playFinishBeep();
      }
    };

    syncNow();
    const interval = window.setInterval(syncNow, 500);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') syncNow();
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', syncNow);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', syncNow);
    };
  }, [timer, soundEnabled]);

  if (!timer || timer.totalSeconds <= 0) return null;

  const mins = Math.floor(remainingSeconds / 60);
  const secs = remainingSeconds % 60;
  const pct = Math.max(
    0,
    Math.min(100, (remainingSeconds / Math.max(1, timer.totalSeconds)) * 100)
  );
  const done = remainingSeconds === 0;

  return (
    <div
      className={`fixed inset-x-0 z-40 mx-auto max-w-md px-3 transition-all ${
        compactForKeyboard
          ? 'bottom-2 sm:bottom-[76px]'
          : 'bottom-[calc(76px+env(safe-area-inset-bottom))]'
      }`}
      role="status"
      aria-live="polite"
    >
      <div
        className={`overflow-hidden rounded-2xl border shadow-2xl backdrop-blur-md transition ${
          done
            ? 'border-emerald-400 bg-emerald-950/95'
            : 'border-slate-700 bg-[#101824]/95'
        }`}
      >
        <div className="h-1 w-full bg-slate-800">
          <div
            className={`h-full transition-all duration-500 ${
              done ? 'bg-emerald-400' : 'bg-cyan-400'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <div
          className={`flex items-center justify-between gap-2 px-3 ${
            compactForKeyboard ? 'py-1.5 sm:py-2' : 'py-2'
          }`}
        >
          <div className="flex min-w-0 items-center gap-2">
            <div
              className={`flex shrink-0 items-center justify-center rounded-xl ${
                compactForKeyboard ? 'h-8 w-8 sm:h-10 sm:w-10' : 'h-10 w-10'
              } ${done ? 'bg-emerald-400 text-slate-950' : 'bg-cyan-500/20 text-cyan-300'}`}
            >
              <Timer className={compactForKeyboard ? 'h-4 w-4 sm:h-5 sm:w-5' : 'h-5 w-5'} />
            </div>
            <div className="min-w-0">
              <div className="flex items-baseline gap-1.5">
                <span
                  className={`font-mono font-extrabold text-white ${
                    compactForKeyboard ? 'text-base sm:text-lg' : 'text-lg'
                  }`}
                >
                  {done ? 'GO!' : `${mins}:${secs.toString().padStart(2, '0')}`}
                </span>
                <span className="text-[11px] font-semibold text-slate-400">
                  {done ? 'Rest complete' : 'Rest'}
                </span>
              </div>
              {!compactForKeyboard && (
                <div className="truncate text-[11px] text-slate-400">{timer.exerciseName}</div>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => onAdjust(-15)}
              aria-label="Subtract 15 seconds"
              className={`flex items-center gap-0.5 rounded-xl bg-slate-800 px-2.5 text-xs font-bold text-slate-200 active:scale-95 ${
                compactForKeyboard ? 'min-h-[36px] sm:min-h-[44px]' : 'min-h-[44px]'
              }`}
            >
              <Minus className="h-3.5 w-3.5" />
              15s
            </button>
            <button
              type="button"
              onClick={() => onAdjust(15)}
              aria-label="Add 15 seconds"
              className={`flex items-center gap-0.5 rounded-xl bg-slate-800 px-2.5 text-xs font-bold text-slate-200 active:scale-95 ${
                compactForKeyboard ? 'min-h-[36px] sm:min-h-[44px]' : 'min-h-[44px]'
              }`}
            >
              <Plus className="h-3.5 w-3.5" />
              15s
            </button>
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss rest timer"
              className={`flex items-center justify-center rounded-xl bg-slate-800/80 text-slate-300 active:scale-95 ${
                compactForKeyboard ? 'h-9 w-9 sm:h-11 sm:w-11' : 'h-11 w-11'
              }`}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
