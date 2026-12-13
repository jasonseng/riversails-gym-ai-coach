import React from 'react';
import {
  Activity,
  Cloud,
  CloudOff,
  Sparkles,
  Target,
  Trophy,
  X,
} from 'lucide-react';
import type { AICoachingFeedback } from '../types/gym';

interface PostWorkoutReviewModalProps {
  feedback: AICoachingFeedback | null;
  syncStatusMessage?: string;
  onClose: () => void;
}

export const PostWorkoutReviewModal: React.FC<PostWorkoutReviewModalProps> = ({
  feedback,
  syncStatusMessage,
  onClose,
}) => {
  if (!feedback) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/85 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-emerald-500/35 bg-[#0c141d] sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-slate-800 px-4 pb-3 pt-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
              <Sparkles className="h-3 w-3" /> {feedback.modelUsed}
            </div>
            <h3 className="mt-1.5 text-lg font-extrabold text-white">
              Post-Workout AI Coaching Review
            </h3>
            <p className="text-xs text-slate-400">
              {feedback.split.toUpperCase()} Session · Saved locally & queued for AI_Feedback tab
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-800 text-slate-300"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-3.5 overflow-y-auto p-4">
          {syncStatusMessage && (
            <div
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs ${
                feedback.synced
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : 'border-amber-500/30 bg-amber-500/10 text-amber-200'
              }`}
            >
              {feedback.synced ? (
                <Cloud className="h-4 w-4 shrink-0" />
              ) : (
                <CloudOff className="h-4 w-4 shrink-0" />
              )}
              <span>{syncStatusMessage}</span>
            </div>
          )}

          {/* 1. Volume & PR Summary */}
          <section className="rounded-2xl border border-emerald-500/25 bg-emerald-950/20 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
              <Trophy className="h-4 w-4" /> 1. Volume & PR Summary
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
              {feedback.volumeAndPrSummary}
            </p>
          </section>

          {/* 2. Performance & Fatigue Critique */}
          <section className="rounded-2xl border border-amber-500/25 bg-amber-950/15 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
              <Activity className="h-4 w-4" /> 2. Performance & Fatigue Critique
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
              {feedback.performanceAndFatigueCritique}
            </p>
          </section>

          {/* 3. Next Session Targets */}
          <section className="rounded-2xl border border-cyan-500/25 bg-cyan-950/20 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-300">
              <Target className="h-4 w-4" /> 3. Improvements & Next-Session Targets
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
              {feedback.improvementAndNextTargets}
            </p>

            {feedback.nextTargets.length > 0 && (
              <div className="mt-3 space-y-2">
                {feedback.nextTargets.map((t) => (
                  <div
                    key={t.exerciseName}
                    className="rounded-xl border border-slate-800 bg-slate-950/80 p-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white">{t.exerciseName}</span>
                      <span className="shrink-0 rounded-lg bg-emerald-500/20 px-2 py-0.5 text-[11px] font-extrabold text-emerald-300">
                        {t.nextWeightKg} kg · {t.nextRepTarget}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">{t.cue}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="border-t border-slate-800 p-3.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[46px] w-full rounded-2xl bg-emerald-500 text-sm font-extrabold text-slate-950"
          >
            Save & Return to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};
