import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  ListChecks,
  ShieldCheck,
} from 'lucide-react';
import type { StationManual } from '../data/stationManuals';

interface StationManualCardProps {
  manual: StationManual;
  defaultExpanded?: boolean;
  onViewStationExercises?: () => void;
}

export const StationManualCard: React.FC<StationManualCardProps> = ({
  manual,
  defaultExpanded = false,
  onViewStationExercises,
}) => {
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <article className="overflow-hidden rounded-3xl border border-cyan-500/25 bg-[#101824]">
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        className="flex min-h-[58px] w-full items-center justify-between gap-2 px-4 py-3 text-left"
      >
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
            <BookOpen className="h-3 w-3" /> Setup &amp; Form Manual
          </div>
          <h3 className="mt-0.5 text-sm font-extrabold leading-snug text-white">
            {manual.title}
          </h3>
          <p className="truncate text-[11px] text-slate-400">{manual.brandReference}</p>
        </div>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-800/80 text-cyan-300">
          {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </div>
      </button>

      {expanded && (
        <div className="space-y-3 border-t border-slate-800/80 px-4 pb-4 pt-3 text-xs">
          {manual.placardWarning && (
            <div className="flex items-start gap-2 rounded-2xl border border-amber-500/45 bg-amber-950/30 p-3 text-[11px] leading-relaxed text-amber-100">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              <span>{manual.placardWarning}</span>
            </div>
          )}

          <div className="rounded-2xl border border-emerald-500/25 bg-emerald-950/15 px-3 py-2.5 text-[11px] font-semibold leading-relaxed text-emerald-200">
            <strong className="text-emerald-300">Loading &amp; Progression:</strong>{' '}
            {manual.loadingTip}
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950/75 p-3">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
              <ListChecks className="h-3.5 w-3.5" /> Setup Checklist
            </div>
            <ul className="mt-2 space-y-1.5">
              {manual.setupChecklist.map((item) => (
                <li key={item} className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-200">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {manual.tables?.map((tbl) => (
            <div
              key={tbl.title}
              className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/75"
            >
              <div className="border-b border-slate-800 bg-slate-900/80 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-300">
                {tbl.title}
              </div>
              <div className="divide-y divide-slate-800/70">
                {tbl.rows.map((r, i) => (
                  <div key={`${tbl.title}-${i}`} className="px-3 py-2 text-[11px]">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                      <span className="font-bold text-white">{r.col1}</span>
                      <span className="font-semibold text-cyan-300">{r.col2}</span>
                    </div>
                    {r.col3 && (
                      <div className="mt-0.5 text-[10px] leading-snug text-slate-400">
                        {r.col3}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div className="rounded-2xl border border-rose-500/25 bg-rose-950/15 p-3">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-rose-300">
              <ShieldCheck className="h-3.5 w-3.5" /> Safety &amp; Form Rules
            </div>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[11px] leading-relaxed text-slate-200">
              {manual.safetyRules.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <div className="flex flex-wrap gap-1.5">
              {manual.sources.map((src) => (
                <a
                  key={src.url}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 text-[10px] font-bold text-slate-300 hover:border-cyan-400 hover:text-cyan-200"
                >
                  {src.label} <ExternalLink className="h-2.5 w-2.5" />
                </a>
              ))}
            </div>

            {onViewStationExercises && (
              <button
                type="button"
                onClick={onViewStationExercises}
                className="min-h-[36px] rounded-xl bg-emerald-500 px-3 text-[11px] font-extrabold text-slate-950"
              >
                View Exercises →
              </button>
            )}
          </div>
        </div>
      )}
    </article>
  );
};
