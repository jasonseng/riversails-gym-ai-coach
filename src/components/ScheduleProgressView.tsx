import React from 'react';
import {
  Activity,
  CalendarDays,
  Play,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { WEEKLY_SCHEDULE_PLAN } from '../engine/dailyPlanner';
import { computeSetVolumeKg } from '../services/storage';
import type {
  AICoachingFeedback,
  LoggedSet,
  MuscleRecoveryStatus,
  SplitType,
} from '../types/gym';

interface ScheduleProgressViewProps {
  recoveryList: MuscleRecoveryStatus[];
  logs: LoggedSet[];
  feedbackHistory: AICoachingFeedback[];
  activeSplit: SplitType;
  onStartSplit: (split: SplitType) => void;
  onViewFeedback: (fb: AICoachingFeedback) => void;
}

export const ScheduleProgressView: React.FC<ScheduleProgressViewProps> = ({
  recoveryList,
  logs,
  feedbackHistory,
  activeSplit,
  onStartSplit,
  onViewFeedback,
}) => {
  const activeLogs = logs.filter((l) => !l.deleted);
  const todayIdx = (new Date().getDay() + 6) % 7; // Mon=0 ... Sun=6
  const totalVolumeAllTime = Math.round(
    activeLogs.reduce((sum, s) => sum + computeSetVolumeKg(s), 0)
  );
  const uniqueSessions = new Set(activeLogs.map((l) => l.sessionId)).size;

  return (
    <div className="space-y-4 pb-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-2xl border border-slate-800 bg-[#121923] p-3 text-center">
          <div className="text-[10px] font-bold uppercase text-slate-400">Sessions</div>
          <div className="mt-0.5 text-xl font-extrabold text-white">{uniqueSessions}</div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-[#121923] p-3 text-center">
          <div className="text-[10px] font-bold uppercase text-slate-400">Logged Sets</div>
          <div className="mt-0.5 text-xl font-extrabold text-emerald-400">{activeLogs.length}</div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-[#121923] p-3 text-center">
          <div className="text-[10px] font-bold uppercase text-slate-400">Lifting (kg)</div>
          <div className="mt-0.5 text-xl font-extrabold text-cyan-300">
            {totalVolumeAllTime > 9999
              ? `${(totalVolumeAllTime / 1000).toFixed(1)}k`
              : totalVolumeAllTime.toLocaleString()}
          </div>
        </div>
      </div>

      {/* 72-Hour Estimated Readiness & 7-Day Hard Sets */}
      <section className="rounded-3xl border border-slate-800 bg-[#121923] p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
              <Activity className="h-4 w-4" /> Rolling 72h Estimated Readiness
            </div>
            <p className="mt-0.5 text-[11px] text-slate-400">
              Weighted by reps, relative load, RPE &amp; elapsed hours + 7-day hard sets
            </p>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          {recoveryList.map((item) => {
            const barColor =
              item.recoveryPercent >= 80
                ? 'bg-emerald-500'
                : item.recoveryPercent >= 55
                ? 'bg-amber-400'
                : 'bg-rose-500';
            return (
              <div
                key={item.muscle}
                className="rounded-xl border border-slate-800/80 bg-slate-950/70 p-2.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-200">{item.label}</span>
                  <span
                    className={`font-mono text-[11px] font-extrabold ${
                      item.recoveryPercent >= 80
                        ? 'text-emerald-300'
                        : item.recoveryPercent >= 55
                        ? 'text-amber-300'
                        : 'text-rose-400'
                    }`}
                  >
                    ~{item.recoveryPercent}%
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all ${barColor}`}
                    style={{ width: `${item.recoveryPercent}%` }}
                  />
                </div>
                <div className="mt-1 flex justify-between text-[10px] text-slate-500">
                  <span>{item.hardSets7d} hard/7d</span>
                  <span>
                    {item.hoursSinceTrained === null ? 'Fresh' : `${item.hoursSinceTrained}h ago`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Weekly Schedule View */}
      <section className="rounded-3xl border border-slate-800 bg-[#121923] p-4">
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-300">
          <CalendarDays className="h-4 w-4" /> Weekly Riversails Split Schedule
        </div>
        <div className="mt-3 space-y-2">
          {WEEKLY_SCHEDULE_PLAN.map((day, idx) => {
            const isToday = idx === todayIdx;
            const isActive = day.split !== 'rest' && day.split === activeSplit;
            return (
              <div
                key={day.dayName}
                className={`flex items-center justify-between gap-2 rounded-2xl border p-3 ${
                  isToday
                    ? 'border-emerald-500/45 bg-emerald-950/20'
                    : 'border-slate-800/80 bg-slate-950/60'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-extrabold text-white">{day.dayName}</span>
                    {isToday && (
                      <span className="rounded-full bg-emerald-500 px-2 py-0.5 text-[9px] font-extrabold uppercase text-slate-950">
                        Today
                      </span>
                    )}
                    {isActive && (
                      <span className="rounded-full bg-cyan-500/20 px-2 py-0.5 text-[9px] font-bold uppercase text-cyan-300">
                        Selected
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-slate-400">{day.focus}</p>
                </div>

                {day.split !== 'rest' ? (
                  <button
                    type="button"
                    onClick={() => onStartSplit(day.split as SplitType)}
                    className="flex min-h-[40px] shrink-0 items-center gap-1 rounded-xl bg-slate-800 px-3 text-[11px] font-bold text-emerald-300 hover:bg-slate-700"
                  >
                    <Play className="h-3 w-3" /> Load
                  </button>
                ) : (
                  <span className="shrink-0 rounded-xl bg-slate-900 px-2.5 py-1.5 text-[10px] font-semibold text-slate-500">
                    Recovery
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Saved AI Coaching Reviews */}
      <section className="rounded-3xl border border-slate-800 bg-[#121923] p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
            <Sparkles className="h-4 w-4" /> Coaching Reviews ({feedbackHistory.length})
          </div>
          <TrendingUp className="h-4 w-4 text-slate-500" />
        </div>

        {feedbackHistory.length === 0 ? (
          <p className="mt-2.5 rounded-2xl border border-slate-800/80 bg-slate-950/60 p-4 text-center text-xs text-slate-400">
            Finish a workout to see your saved coaching reviews &amp; next-session loading targets here.
          </p>
        ) : (
          <div className="mt-3 space-y-2.5">
            {feedbackHistory.map((fb) => (
              <button
                key={fb.id}
                type="button"
                onClick={() => onViewFeedback(fb)}
                className="w-full rounded-2xl border border-slate-800 bg-slate-950/70 p-3 text-left transition hover:border-emerald-500/40"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase text-emerald-300">
                    {fb.split} Session {fb.sessionGrade ? `· ${fb.sessionGrade}` : ''}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {new Date(fb.createdAt).toLocaleDateString()} · {fb.synced ? 'Synced' : 'Local'}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-slate-300">
                  {fb.keyTakeaway || fb.volumeAndPrSummary}
                </p>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
