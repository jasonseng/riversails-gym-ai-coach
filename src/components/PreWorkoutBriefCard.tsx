import React, { useState } from 'react';
import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Flame,
  Loader2,
  Scale,
  Sparkles,
  Target,
} from 'lucide-react';
import type { PreWorkoutBrief } from '../engine/dailyPlanner';
import { getAiPreWorkoutNote } from '../services/geminiCoach';
import type { LoggedSet, SplitType } from '../types/gym';

interface PreWorkoutBriefCardProps {
  split: SplitType;
  brief: PreWorkoutBrief;
  todaysSetCount: number;
  plannedForAi: Array<{ name: string; weightKg: number; repRange: [number, number]; note: string }>;
  recentLogs: LoggedSet[];
  geminiApiKey: string;
  geminiModel: string;
}

export const PreWorkoutBriefCard: React.FC<PreWorkoutBriefCardProps> = ({
  split,
  brief,
  todaysSetCount,
  plannedForAi,
  recentLogs,
  geminiApiKey,
  geminiModel,
}) => {
  // Expanded by default before the first set is logged; easy to collapse once lifting
  const [expanded, setExpanded] = useState(todaysSetCount === 0);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiBrief, setAiBrief] = useState<{
    coachNote: string;
    topFocus: string;
    weightSelectionTip: string;
  } | null>(null);

  const handleGenerateAiBrief = async () => {
    if (!geminiApiKey.trim()) return;
    setAiLoading(true);
    try {
      const res = await getAiPreWorkoutNote({
        split,
        plannedExercises: plannedForAi,
        recentLogs,
        apiKey: geminiApiKey,
        model: geminiModel,
      });
      if (res) setAiBrief(res);
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <section className="overflow-hidden rounded-3xl border border-cyan-500/30 bg-[#101824]">
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        className="flex w-full items-center justify-between gap-2 px-4 py-3.5 text-left"
      >
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
            <ClipboardList className="h-3.5 w-3.5" /> Start-of-Workout Coach Brief
          </div>
          <div className="mt-0.5 text-sm font-extrabold text-white">{brief.sessionObjective}</div>
          <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-400">{brief.headline}</p>
        </div>
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-800/80 text-cyan-300">
          {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </div>
      </button>

      {expanded && (
        <div className="space-y-3 border-t border-slate-800/80 px-4 pb-4 pt-3 text-xs">
          {/* Readiness & Objective */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
            <p className="leading-relaxed text-slate-200">{brief.readinessSummary}</p>
            {brief.synergistWatchouts.length > 0 && (
              <div className="mt-2.5 space-y-1 border-t border-slate-800/80 pt-2">
                <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  <AlertCircle className="h-3 w-3" /> 72h Fatigue Watchouts
                </div>
                {brief.synergistWatchouts.map((w) => (
                  <p key={w} className="text-[11px] text-amber-200/90">
                    • {w}
                  </p>
                ))}
              </div>
            )}
          </div>

          {/* 5-Min Riversails Warm-Up Protocol */}
          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-950/15 p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              <Flame className="h-3.5 w-3.5" /> 5-Min Riversails Warm-Up Protocol
            </div>
            <ol className="mt-2 space-y-1.5">
              {brief.warmupProtocol.map((step, i) => (
                <li key={step} className="flex gap-2 text-[11px] leading-relaxed text-slate-200">
                  <span className="font-extrabold text-emerald-400">{i + 1}.</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* How to Select Weights Across Sets Today */}
          <div className="rounded-2xl border border-amber-500/20 bg-amber-950/15 p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
              <Scale className="h-3.5 w-3.5" /> Weight Selection &amp; RPE Strategy
            </div>
            <ul className="mt-2 space-y-1.5">
              {brief.rpeAndWeightStrategy.map((tip) => (
                <li key={tip} className="text-[11px] leading-relaxed text-slate-200">
                  • {tip}
                </li>
              ))}
            </ul>
          </div>

          {/* Key Lift Loading Preview */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
              <Target className="h-3.5 w-3.5" /> Priority Lifts &amp; Exact Loading
            </div>
            <div className="mt-2 space-y-2">
              {brief.priorityHighlights.map((h) => (
                <div
                  key={h.exerciseName}
                  className="rounded-xl border border-slate-800/80 bg-slate-900/70 p-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white">{h.exerciseName}</span>
                    <span className="shrink-0 text-[11px] font-extrabold text-emerald-300">
                      {h.targetLine}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] font-semibold text-cyan-300">
                    Load: {h.loadingCue}
                  </div>
                  <div className="mt-0.5 text-[10px] text-slate-400">{h.why}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Optional Live Gemini AI Briefing Boost */}
          {geminiApiKey.trim() && (
            <div>
              {aiBrief ? (
                <div className="rounded-2xl border border-cyan-400/35 bg-cyan-950/30 p-3 space-y-1.5">
                  <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                    <Sparkles className="h-3 w-3" /> {geminiModel} Personalized Game Plan
                  </div>
                  <p className="text-xs leading-relaxed text-slate-100">{aiBrief.coachNote}</p>
                  <p className="text-[11px] text-emerald-300">
                    <strong>Top Focus:</strong> {aiBrief.topFocus}
                  </p>
                  <p className="text-[11px] text-amber-200">
                    <strong>Weight Tip:</strong> {aiBrief.weightSelectionTip}
                  </p>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={aiLoading}
                  onClick={() => void handleGenerateAiBrief()}
                  className="flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 text-xs font-bold text-cyan-300 transition hover:bg-cyan-500/20 disabled:opacity-50"
                >
                  {aiLoading ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" /> Generating {geminiModel} Brief...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" /> Personalize Brief with {geminiModel}
                    </>
                  )}
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
