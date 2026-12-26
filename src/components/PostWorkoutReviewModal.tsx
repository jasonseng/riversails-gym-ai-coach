import React from 'react';
import {
  Activity,
  Award,
  BarChart3,
  CalendarCheck2,
  Cloud,
  CloudOff,
  HeartPulse,
  Info,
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

  const verdictStyle = (verdict: string) => {
    if (verdict.includes('Progress')) return 'bg-cyan-500/20 text-cyan-300';
    if (verdict.includes('Safety') || verdict.includes('Trim')) return 'bg-rose-500/20 text-rose-300';
    if (verdict.includes('Partial')) return 'bg-amber-500/20 text-amber-300';
    return 'bg-emerald-500/20 text-emerald-300';
  };

  const gradeIsPartial = feedback.sessionGrade === 'Partial';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/85 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-emerald-500/35 bg-[#0c141d] pb-[env(safe-area-inset-bottom)] sm:rounded-3xl sm:pb-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-slate-800 px-4 pb-3 pt-4">
          <div className="min-w-0 pr-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
              <Sparkles className="h-3 w-3" /> {feedback.modelUsed}
            </div>
            <h3 className="mt-1.5 text-lg font-extrabold text-white">
              Post-Workout Coaching Review
            </h3>
            <p className="text-xs text-slate-400">
              {feedback.split.toUpperCase()} Session · Saved locally
              {feedback.prescribedSets
                ? ` · ${feedback.totalSets ?? 0}/${feedback.prescribedSets} sets (${
                    feedback.completionRatePct ?? 100
                  }%)`
                : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close review modal"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-slate-300"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-3.5 overflow-y-auto p-4">
          {/* 10-Second Executive Takeaway */}
          {feedback.keyTakeaway && (
            <div
              className={`rounded-2xl border p-3.5 ${
                gradeIsPartial
                  ? 'border-amber-500/40 bg-amber-950/25'
                  : 'border-emerald-500/35 bg-emerald-950/25'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                  10-Second Takeaway
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                    gradeIsPartial
                      ? 'bg-amber-500/25 text-amber-200'
                      : 'bg-emerald-500/25 text-emerald-200'
                  }`}
                >
                  {feedback.totalSets ?? 0}
                  {feedback.prescribedSets ? ` / ${feedback.prescribedSets}` : ''} sets
                </span>
              </div>
              <p className="mt-1.5 text-xs font-semibold leading-relaxed text-white">
                {feedback.keyTakeaway}
              </p>
              {feedback.nextRecommendedSplit && (
                <div className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-slate-950/80 px-2.5 py-1 text-[11px] font-bold text-cyan-300">
                  <CalendarCheck2 className="h-3.5 w-3.5" />
                  Next up: {feedback.nextRecommendedSplit}
                </div>
              )}
            </div>
          )}

          {/* Visible Offline/Fallback Reason */}
          {feedback.fallbackReason && (
            <div className="flex items-start gap-2 rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-[11px] text-slate-300">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400" />
              <span>{feedback.fallbackReason}</span>
            </div>
          )}

          {/* Executive Scorecard (Separates Lifting Tonnage vs Cardio Minutes!) */}
          <div className="grid grid-cols-4 gap-2">
            <div
              className={`rounded-2xl border p-2.5 text-center ${
                gradeIsPartial
                  ? 'border-amber-500/35 bg-amber-950/25'
                  : 'border-emerald-500/30 bg-emerald-950/25'
              }`}
            >
              <div className="flex items-center justify-center gap-0.5 text-[9px] font-bold uppercase text-emerald-300">
                <Award className="h-3 w-3" /> Status
              </div>
              <div className="mt-0.5 text-base font-extrabold text-white">
                {feedback.sessionGrade ?? 'B+'}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-2.5 text-center">
              <div className="text-[9px] font-bold uppercase text-slate-400">
                {(feedback.totalCardioMinutes ?? 0) > 0 && (feedback.totalVolumeKg ?? 0) === 0
                  ? 'Cardio'
                  : 'Tonnage'}
              </div>
              <div className="mt-0.5 text-sm font-extrabold text-emerald-300">
                {(feedback.totalCardioMinutes ?? 0) > 0 && (feedback.totalVolumeKg ?? 0) === 0
                  ? `${feedback.totalCardioMinutes} min`
                  : `${(feedback.totalVolumeKg ?? 0).toLocaleString()} kg`}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-2.5 text-center">
              <div className="text-[9px] font-bold uppercase text-slate-400">Sets</div>
              <div className="mt-0.5 text-base font-extrabold text-white">
                {feedback.totalSets ?? '—'}
                {feedback.prescribedSets ? `/${feedback.prescribedSets}` : ''}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-2.5 text-center">
              <div className="text-[9px] font-bold uppercase text-slate-400">Avg RPE</div>
              <div className="mt-0.5 text-base font-extrabold text-amber-300">
                {feedback.avgRpe ?? '—'}
              </div>
            </div>
          </div>

          {(feedback.totalCardioMinutes ?? 0) > 0 && (feedback.totalVolumeKg ?? 0) > 0 && (
            <div className="rounded-xl border border-cyan-500/20 bg-cyan-950/15 px-3 py-1.5 text-center text-[11px] font-semibold text-cyan-200">
              Cardio logged separately: {feedback.totalCardioMinutes} min (excluded from lifting tonnage)
            </div>
          )}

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

          {/* 1. What Improved / Volume & PRs */}
          <section className="rounded-2xl border border-emerald-500/25 bg-emerald-950/20 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
              <Trophy className="h-4 w-4" /> 1. Volume &amp; Progress
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
              {feedback.volumeAndPrSummary}
            </p>
          </section>

          {/* 2. What Needs Attention / Performance & Fatigue */}
          <section className="rounded-2xl border border-amber-500/25 bg-amber-950/15 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
              <Activity className="h-4 w-4" /> 2. Effort &amp; Fatigue Critique
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
              {feedback.performanceAndFatigueCritique}
            </p>
          </section>

          {/* 3. Lift-by-Lift Breakdown */}
          {feedback.exerciseBreakdown && feedback.exerciseBreakdown.length > 0 && (
            <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-200">
                <BarChart3 className="h-4 w-4 text-cyan-400" /> 3. Lift-by-Lift Review
              </div>
              <div className="mt-2.5 space-y-2.5">
                {feedback.exerciseBreakdown.map((item) => (
                  <div
                    key={item.exerciseId || item.exerciseName}
                    className="rounded-xl border border-slate-800 bg-slate-950/80 p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs font-extrabold text-white">{item.exerciseName}</div>
                        <div className="mt-0.5 text-[10px] text-slate-400">
                          {item.setsCompleted}
                          {item.prescribedSets ? `/${item.prescribedSets}` : ''} sets · Top:{' '}
                          {item.topSetSummary} · Avg RPE {item.avgRpe}
                        </div>
                      </div>
                      <span
                        className={`shrink-0 rounded-lg px-2 py-0.5 text-[10px] font-bold ${verdictStyle(
                          item.weightVerdict
                        )}`}
                      >
                        {item.weightVerdict}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
                      {item.analysis}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 4. Next Session Exact Targets (Unified with Daily Planner!) */}
          <section className="rounded-2xl border border-cyan-500/25 bg-cyan-950/20 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-300">
              <Target className="h-4 w-4" /> 4. Exact Next-Session Targets
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
              {feedback.improvementAndNextTargets}
            </p>

            {feedback.nextTargets.length > 0 && (
              <div className="mt-3 space-y-2">
                {feedback.nextTargets.map((t) => (
                  <div
                    key={t.exerciseId || t.exerciseName}
                    className="rounded-xl border border-slate-800 bg-slate-950/80 p-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white">{t.exerciseName}</span>
                      <span className="shrink-0 rounded-lg bg-emerald-500/20 px-2 py-0.5 text-[11px] font-extrabold text-emerald-300">
                        {t.nextWeightKg} kg · {t.nextRepTarget}
                      </span>
                    </div>
                    {t.loadingCue && (
                      <div className="mt-0.5 text-[10px] font-semibold text-cyan-300">
                        {t.loadingCue}
                      </div>
                    )}
                    <p className="mt-1 text-[11px] text-slate-400">{t.cue}</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 5. Cooldown & Next Split */}
          {feedback.recoveryAndMobilityAdvice && (
            <section className="rounded-2xl border border-purple-500/25 bg-purple-950/15 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-purple-300">
                <HeartPulse className="h-4 w-4" /> 5. Recovery &amp; Next Session
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                {feedback.recoveryAndMobilityAdvice}
              </p>
            </section>
          )}
        </div>

        <div className="border-t border-slate-800 p-3.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[48px] w-full rounded-2xl bg-emerald-500 text-sm font-extrabold text-slate-950"
          >
            Done · Return to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};
