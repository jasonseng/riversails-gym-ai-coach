import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Clock,
  Flame,
  Gauge,
  Loader2,
  Scale,
  Sparkles,
  Target,
} from 'lucide-react';
import type { PreWorkoutBrief } from '../engine/dailyPlanner';
import { getAiPreWorkoutNote } from '../services/geminiCoach';
import type {
  LoggedSet,
  ReadinessFeel,
  SessionDurationMinutes,
  SplitType,
} from '../types/gym';

interface PreWorkoutBriefCardProps {
  split: SplitType;
  brief: PreWorkoutBrief;
  plannedForAi: Array<{ name: string; weightKg: number; repRange: [number, number]; note: string }>;
  recentLogs: LoggedSet[];
  geminiApiKey: string;
  geminiModel: string;
  sessionDurationMinutes: SessionDurationMinutes;
  onChangeDuration: (mins: SessionDurationMinutes) => void;
  readinessFeel: ReadinessFeel;
  onChangeReadinessFeel: (feel: ReadinessFeel) => void;
  defaultExpanded?: boolean;
}

const DURATION_OPTIONS: SessionDurationMinutes[] = [20, 35, 50, 65];
const FEEL_OPTIONS: Array<{ id: ReadinessFeel; label: string }> = [
  { id: 'fresh', label: 'Fresh' },
  { id: 'normal', label: 'Normal' },
  { id: 'tired', label: 'Tired' },
];

export const PreWorkoutBriefCard: React.FC<PreWorkoutBriefCardProps> = ({
  split,
  brief,
  plannedForAi,
  recentLogs,
  geminiApiKey,
  geminiModel,
  sessionDurationMinutes,
  onChangeDuration,
  readinessFeel,
  onChangeReadinessFeel,
  defaultExpanded = false,
}) => {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [aiLoading, setAiLoading] = useState(false);
  const [customMinsDraft, setCustomMinsDraft] = useState(() => String(sessionDurationMinutes));
  const [aiBrief, setAiBrief] = useState<{
    coachNote: string;
    topFocus: string;
    weightSelectionTip: string;
  } | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    setCustomMinsDraft(String(sessionDurationMinutes));
  }, [sessionDurationMinutes]);

  // Cancel in-flight Gemini brief & clear stale brief whenever split changes
  useEffect(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setAiBrief(null);
    setAiLoading(false);
  }, [split]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const handleGenerateAiBrief = async () => {
    if (!geminiApiKey.trim()) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setAiLoading(true);
    try {
      const res = await getAiPreWorkoutNote({
        split,
        plannedExercises: plannedForAi,
        recentLogs,
        apiKey: geminiApiKey,
        model: geminiModel,
        signal: controller.signal,
      });
      if (!controller.signal.aborted && res) {
        setAiBrief(res);
      }
    } finally {
      if (!controller.signal.aborted) {
        setAiLoading(false);
      }
    }
  };

  return (
    <section className="overflow-hidden rounded-3xl border border-cyan-500/25 bg-[#101824]">
      {/* Compact Session Controls (Duration + Custom Minutes + Readiness Feel) */}
      <div className="space-y-2.5 border-b border-slate-800/80 px-3.5 py-3">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3 text-cyan-400" /> Time Available
              </span>
              <span className="font-mono text-cyan-300">{sessionDurationMinutes}m</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="grid flex-1 grid-cols-4 gap-1">
                {DURATION_OPTIONS.map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => onChangeDuration(mins)}
                    className={`min-h-[38px] rounded-xl text-[11px] font-extrabold transition ${
                      sessionDurationMinutes === mins
                        ? 'bg-cyan-400 text-slate-950'
                        : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
              </div>
              <input
                type="text"
                inputMode="numeric"
                aria-label="Custom session minutes"
                value={customMinsDraft}
                onFocus={(e) => e.currentTarget.select()}
                onChange={(e) => {
                  const raw = e.target.value.replace(/[^\d]/g, '');
                  setCustomMinsDraft(raw);
                  const parsed = Number(raw);
                  if (raw && !Number.isNaN(parsed) && parsed >= 10 && parsed <= 180) {
                    onChangeDuration(parsed);
                  }
                }}
                onBlur={() => {
                  const parsed = Number(customMinsDraft);
                  const clamped =
                    !customMinsDraft || Number.isNaN(parsed)
                      ? sessionDurationMinutes
                      : Math.min(180, Math.max(10, Math.round(parsed)));
                  setCustomMinsDraft(String(clamped));
                  if (clamped !== sessionDurationMinutes) onChangeDuration(clamped);
                }}
                placeholder="min"
                className="min-h-[38px] w-14 rounded-xl border border-slate-700 bg-slate-950 px-1.5 text-center font-mono text-base font-bold text-cyan-200 placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <Gauge className="h-3 w-3 text-emerald-400" /> How You Feel
            </div>
            <div className="grid grid-cols-3 gap-1">
              {FEEL_OPTIONS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => onChangeReadinessFeel(f.id)}
                  className={`min-h-[38px] rounded-xl text-[11px] font-extrabold transition ${
                    readinessFeel === f.id
                      ? f.id === 'tired'
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Collapsible Warm-Up & Weight Strategy Accordion */}
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        className="flex min-h-[52px] w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left"
      >
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
            <ClipboardList className="h-3.5 w-3.5" /> Warm-Up &amp; Coaching Brief
          </div>
          <p className="mt-0.5 line-clamp-1 text-xs font-semibold text-slate-300">
            {brief.headline}
          </p>
        </div>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-800/80 text-cyan-300">
          {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </div>
      </button>

      {expanded && (
        <div className="space-y-3 border-t border-slate-800/80 px-3.5 pb-4 pt-3 text-xs">
          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
            <div className="text-[11px] font-bold text-white">{brief.sessionObjective}</div>
            <p className="mt-1 leading-relaxed text-slate-300">{brief.readinessSummary}</p>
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

          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-950/15 p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              <Flame className="h-3.5 w-3.5" /> 5-Min Warm-Up Protocol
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

          <div className="rounded-2xl border border-amber-500/20 bg-amber-950/15 p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
              <Scale className="h-3.5 w-3.5" /> Weight Selection &amp; Safety Strategy
            </div>
            <ul className="mt-2 space-y-1.5">
              {brief.rpeAndWeightStrategy.map((tip) => (
                <li key={tip} className="text-[11px] leading-relaxed text-slate-200">
                  • {tip}
                </li>
              ))}
            </ul>
          </div>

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

          {geminiApiKey.trim() && (
            <div>
              {aiBrief ? (
                <div className="space-y-1.5 rounded-2xl border border-cyan-400/35 bg-cyan-950/30 p-3">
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
                  className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 text-xs font-bold text-cyan-300 transition hover:bg-cyan-500/20 disabled:opacity-50"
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
