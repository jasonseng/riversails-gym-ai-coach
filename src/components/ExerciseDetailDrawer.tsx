import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { STATION_MAP } from '../data/equipmentInventory';
import { MUSCLE_LABELS } from '../data/exercises';
import type { Exercise } from '../types/gym';
import { ExerciseVisual } from './ExerciseVisual';

interface ExerciseDetailDrawerProps {
  exercise: Exercise | null;
  onClose: () => void;
}

export const ExerciseDetailDrawer: React.FC<ExerciseDetailDrawerProps> = ({
  exercise,
  onClose,
}) => {
  if (!exercise) return null;
  const station = STATION_MAP[exercise.stationId];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-slate-800 bg-[#0d131b] sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-slate-800/80 px-4 pb-3 pt-4">
          <div className="pr-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                {station?.shortName}
              </span>
              <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[10px] font-semibold text-slate-300">
                {exercise.difficulty}
              </span>
              <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-cyan-300">
                Tempo {exercise.tempo}
              </span>
            </div>
            <h3 className="mt-1.5 text-lg font-extrabold text-white">{exercise.name}</h3>
            <p className="text-xs text-slate-400">{exercise.movementPattern}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-slate-300"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {/* Dual-Panel Start -> Peak Visual */}
          <ExerciseVisual exercise={exercise} />

          {/* Primary & Secondary Muscles */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Muscles Worked
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {exercise.primaryMuscles.map((m) => (
                <span
                  key={m}
                  className="rounded-lg bg-emerald-500/20 px-2.5 py-1 text-xs font-bold text-emerald-300"
                >
                  Primary: {MUSCLE_LABELS[m]}
                </span>
              ))}
              {exercise.secondaryMuscles.map((m) => (
                <span
                  key={m}
                  className="rounded-lg bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-300"
                >
                  Secondary: {MUSCLE_LABELS[m]}
                </span>
              ))}
            </div>
          </div>

          {/* Exact Equipment & Bench Setup */}
          <div className="rounded-2xl border border-cyan-500/25 bg-cyan-950/20 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-300">
              <SlidersHorizontal className="h-3.5 w-3.5" /> Equipment & Bench Setup
            </div>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-200">
              {exercise.setup.benchAngle && (
                <li>
                  <span className="font-semibold text-slate-400">Bench Angle:</span>{' '}
                  {exercise.setup.benchAngle}
                </li>
              )}
              {exercise.setup.seatHeight && (
                <li>
                  <span className="font-semibold text-slate-400">Seat / Pad:</span>{' '}
                  {exercise.setup.seatHeight}
                </li>
              )}
              {exercise.setup.pulleyLevel && (
                <li>
                  <span className="font-semibold text-slate-400">Pulley / Rack:</span>{' '}
                  {exercise.setup.pulleyLevel}
                </li>
              )}
              {exercise.setup.attachment && (
                <li>
                  <span className="font-semibold text-slate-400">Attachment:</span>{' '}
                  {exercise.setup.attachment}
                </li>
              )}
              {exercise.setup.notes && (
                <li className="text-cyan-200/90">
                  <span className="font-semibold text-cyan-300">Riversails Tip:</span>{' '}
                  {exercise.setup.notes}
                </li>
              )}
            </ul>
          </div>

          {/* Numbered 4-Step Execution */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-300">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Step-by-Step Execution
            </div>
            {exercise.steps.map((step, idx) => (
              <div
                key={step.phase}
                className="flex gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-3"
              >
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-xs font-extrabold text-slate-950">
                  {idx + 1}
                </div>
                <div>
                  <div className="text-xs font-bold text-emerald-300">{step.phase}</div>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-200">{step.instruction}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Common Mistakes & Safety Cues */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-rose-500/25 bg-rose-950/20 p-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-rose-300">
                <AlertTriangle className="h-3.5 w-3.5" /> Common Mistakes
              </div>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-300">
                {exercise.commonMistakes.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-emerald-500/25 bg-emerald-950/20 p-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" /> Safety Cues
              </div>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-300">
                {exercise.safetyCues.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
