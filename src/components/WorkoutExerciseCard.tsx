import React, { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  MessageSquarePlus,
  Minus,
  Plus,
  RotateCcw,
  Scale,
  Trash2,
} from 'lucide-react';
import { STATION_MAP, stepAvailableWeight } from '../data/equipmentInventory';
import { MUSCLE_LABELS } from '../data/exercises';
import { computeSetWeightGuidance, computeWarmupRamp } from '../engine/dailyPlanner';
import type { Exercise, LoggedSet, PlannedExercise } from '../types/gym';
import { ExerciseVisual } from './ExerciseVisual';

interface WorkoutExerciseCardProps {
  index: number;
  plan: PlannedExercise;
  exercise: Exercise;
  loggedSetsForExercise: LoggedSet[];
  onLogSet: (payload: {
    exercise: Exercise;
    setNumber: number;
    targetWeightKg: number;
    actualWeightKg: number;
    targetReps: number;
    actualReps: number;
    rpe: number;
    notes: string;
  }) => void;
  onDeleteSet: (setId: string) => void;
  onOpenSwap: () => void;
  onRevertSwap?: () => void;
  onOpenFullGuide: () => void;
}

const RPE_OPTIONS = [6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10];

export const WorkoutExerciseCard: React.FC<WorkoutExerciseCardProps> = ({
  index,
  plan,
  exercise,
  loggedSetsForExercise,
  onLogSet,
  onDeleteSet,
  onOpenSwap,
  onRevertSwap,
  onOpenFullGuide,
}) => {
  const station = STATION_MAP[exercise.stationId];
  const nextSetNum = loggedSetsForExercise.length + 1;
  const allSetsDone = loggedSetsForExercise.length >= plan.sets;
  const warmupSets =
    index < 2 && !exercise.isBodyweight && !exercise.isCardio
      ? computeWarmupRamp(plan.targetWeightKg, exercise.stationId)
      : [];
  const setGuidance = computeSetWeightGuidance(exercise, plan, loggedSetsForExercise);

  const [weightKg, setWeightKg] = useState<number>(setGuidance.recommendedWeightKg);
  const [reps, setReps] = useState<number>(setGuidance.recommendedReps);
  const [rpe, setRpe] = useState<number>(
    loggedSetsForExercise[loggedSetsForExercise.length - 1]?.rpe ?? 8
  );
  const [notes, setNotes] = useState<string>('');
  const [showNotes, setShowNotes] = useState<boolean>(false);
  const [showSteps, setShowSteps] = useState<boolean>(false);

  // Auto-sync pre-filled logger to the live per-set coach recommendation after every set or swap
  useEffect(() => {
    setWeightKg(setGuidance.recommendedWeightKg);
    setReps(setGuidance.recommendedReps);
  }, [
    exercise.id,
    loggedSetsForExercise.length,
    setGuidance.recommendedWeightKg,
    setGuidance.recommendedReps,
  ]);

  const handleConfirmSet = () => {
    onLogSet({
      exercise,
      setNumber: nextSetNum,
      targetWeightKg: plan.targetWeightKg,
      actualWeightKg: weightKg,
      targetReps: plan.repRange[1],
      actualReps: reps,
      rpe,
      notes: notes.trim(),
    });
    setNotes('');
    setShowNotes(false);
  };

  return (
    <article
      className={`overflow-hidden rounded-3xl border transition ${
        allSetsDone
          ? 'border-emerald-500/45 bg-[#0e1918]'
          : 'border-slate-800 bg-[#121923]'
      }`}
    >
      {/* Top Card Header */}
      <div className="p-4 pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-slate-800 text-[11px] font-extrabold text-emerald-300">
                {index + 1}
              </span>
              <span className="rounded-full bg-slate-800/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-300">
                {station?.shortName}
              </span>
              {plan.swappedFromId && (
                <span className="rounded-full bg-cyan-500/20 px-2 py-0.5 text-[10px] font-bold text-cyan-300">
                  Swapped
                </span>
              )}
              {allSetsDone && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                  <Check className="h-3 w-3" /> Complete
                </span>
              )}
            </div>
            <h3 className="mt-1.5 text-base font-extrabold leading-snug text-white">
              {exercise.name}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-400">
              <span>
                {exercise.primaryMuscles.map((m) => MUSCLE_LABELS[m]).join(' · ')}
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-0.5 text-slate-300">
                <Clock className="h-3 w-3 text-cyan-400" /> {plan.restSeconds}s rest
              </span>
              <span>•</span>
              <span>Tempo {plan.tempo}</span>
            </div>
          </div>

          {/* Prominent Swap / Unavailable Button */}
          <div className="flex shrink-0 flex-col items-end gap-1.5">
            <button
              type="button"
              onClick={onOpenSwap}
              className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-2.5 py-1.5 text-[11px] font-bold text-amber-300 transition hover:bg-amber-500/25 active:scale-95"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              <span>Swap / Busy</span>
            </button>
            {plan.swappedFromId && onRevertSwap && (
              <button
                type="button"
                onClick={onRevertSwap}
                className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-400 hover:text-slate-200"
              >
                <RotateCcw className="h-3 w-3" /> Reset Swap
              </button>
            )}
          </div>
        </div>

        {/* Double Progression Prescription Banner */}
        <div className="mt-2.5 flex items-center justify-between rounded-xl border border-slate-800/90 bg-slate-950/70 px-3 py-2 text-xs">
          <div>
            <span className="font-extrabold text-emerald-300">
              {plan.sets} × {plan.repRange[0]}–{plan.repRange[1]}
            </span>
            <span className="mx-1.5 text-slate-600">@</span>
            <span className="font-extrabold text-white">
              {exercise.isBodyweight
                ? plan.targetWeightKg > 0
                  ? `BW + ${plan.targetWeightKg} kg`
                  : 'Bodyweight'
                : `${plan.targetWeightKg} kg${exercise.isPerHand ? ' / hand' : ''}`}
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenFullGuide}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2 py-1 text-[11px] font-semibold text-cyan-300 hover:bg-slate-700"
          >
            <BookOpen className="h-3 w-3" /> Full Guide
          </button>
        </div>

        <p className="mt-1.5 text-[11px] leading-snug text-slate-400">{plan.progressionNote}</p>

        {warmupSets.length > 0 && loggedSetsForExercise.length === 0 && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800/70 bg-slate-900/60 px-2.5 py-1.5 text-[10px]">
            <span className="font-bold uppercase tracking-wider text-amber-300">Warm-Up Ramp:</span>
            {warmupSets.map((w) => (
              <span
                key={w.label}
                className="rounded-md bg-slate-800 px-1.5 py-0.5 font-semibold text-slate-200"
              >
                {w.weightKg} kg × {w.reps}
              </span>
            ))}
          </div>
        )}

        {/* Dual-Panel Start -> Peak Contraction Visual */}
        <div className="mt-3">
          <ExerciseVisual exercise={exercise} compact />
        </div>

        {/* Quick Setup & Collapsible Step-by-Step Accordion */}
        <div className="mt-2.5 rounded-2xl border border-slate-800/80 bg-slate-950/50">
          <button
            type="button"
            onClick={() => setShowSteps((s) => !s)}
            className="flex w-full items-center justify-between px-3 py-2 text-left text-xs font-semibold text-slate-300"
          >
            <span className="truncate pr-2">
              <span className="text-cyan-400">Setup:</span>{' '}
              {exercise.setup.benchAngle ||
                exercise.setup.pulleyLevel ||
                exercise.setup.seatHeight ||
                exercise.setup.attachment ||
                'Tap for 4-step form guide'}
            </span>
            {showSteps ? (
              <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
            ) : (
              <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
            )}
          </button>
          {showSteps && (
            <div className="space-y-2 border-t border-slate-800/80 px-3 pb-3 pt-2.5 text-xs">
              {exercise.setup.attachment && (
                <div className="rounded-lg bg-slate-900 px-2.5 py-1.5 text-[11px] text-cyan-200">
                  <strong>Attachment / Load:</strong> {exercise.setup.attachment}
                </div>
              )}
              <ol className="space-y-1.5">
                {exercise.steps.map((st, idx) => (
                  <li key={st.phase} className="flex gap-2 text-[11px] leading-relaxed text-slate-300">
                    <span className="font-extrabold text-emerald-400">{idx + 1}.</span>
                    <span>
                      <strong className="text-white">{st.phase}:</strong> {st.instruction}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>

      {/* Logged Sets Compact Table */}
      {loggedSetsForExercise.length > 0 && (
        <div className="border-t border-slate-800/80 bg-slate-950/60 px-4 py-2.5">
          <div className="space-y-1.5">
            {loggedSetsForExercise.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between rounded-xl bg-slate-900/90 px-2.5 py-1.5 text-xs"
              >
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-emerald-500/20 text-[11px] font-bold text-emerald-300">
                    {s.setNumber}
                  </span>
                  <span className="font-bold text-white">{s.actualWeightKg} kg</span>
                  <span className="text-slate-500">×</span>
                  <span className="font-bold text-emerald-300">{s.actualReps} reps</span>
                  <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                    RPE {s.rpe}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  {s.notes && (
                    <span className="max-w-[95px] truncate text-[10px] text-slate-400">
                      {s.notes}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => onDeleteSet(s.id)}
                    aria-label="Delete logged set"
                    className="p-1 text-slate-500 hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* One-Handed Gym Set Logger + Dynamic Per-Set Weight Coach */}
      <div className="border-t border-slate-800/90 bg-[#0d131c] p-3.5">
        {/* Visual Set-by-Set Plan Chips (S1 -> S4) */}
        <div className="mb-2.5 flex gap-1.5 overflow-x-auto pb-0.5">
          {setGuidance.setChips.map((chip) => {
            const isCurrent = chip.setNumber === nextSetNum && !allSetsDone;
            return (
              <div
                key={chip.setNumber}
                className={`shrink-0 rounded-xl border px-2.5 py-1.5 text-[10px] ${
                  chip.completed
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                    : isCurrent
                    ? 'border-cyan-400/60 bg-cyan-500/15 text-white'
                    : 'border-slate-800 bg-slate-950/70 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5 font-extrabold">
                  <span>S{chip.setNumber}</span>
                  <span className="opacity-80">{chip.completed ? '✓' : chip.role}</span>
                </div>
                <div className="mt-0.5 font-mono text-[10px] font-bold">
                  {chip.completed
                    ? chip.loggedSummary
                    : `${chip.targetWeightKg}kg · RPE ${chip.targetRpe}`}
                </div>
              </div>
            );
          })}
        </div>

        {/* Live Per-Set Weight Selection Guide */}
        <div
          className={`mb-3 rounded-2xl border p-2.5 text-xs ${
            setGuidance.actionType === 'step-up'
              ? 'border-emerald-500/40 bg-emerald-950/25'
              : setGuidance.actionType === 'step-down'
              ? 'border-amber-500/40 bg-amber-950/25'
              : setGuidance.actionType === 'complete'
              ? 'border-emerald-500/35 bg-emerald-950/20'
              : 'border-cyan-500/30 bg-cyan-950/20'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider ${
                setGuidance.actionType === 'step-up' || setGuidance.actionType === 'complete'
                  ? 'text-emerald-300'
                  : setGuidance.actionType === 'step-down'
                  ? 'text-amber-300'
                  : 'text-cyan-300'
              }`}
            >
              <Scale className="h-3 w-3" /> {setGuidance.badgeLabel}
            </span>
            {weightKg !== setGuidance.recommendedWeightKg &&
              setGuidance.actionType !== 'complete' && (
                <button
                  type="button"
                  onClick={() => {
                    setWeightKg(setGuidance.recommendedWeightKg);
                    setReps(setGuidance.recommendedReps);
                  }}
                  className="rounded-lg bg-emerald-500 px-2 py-0.5 text-[10px] font-extrabold text-slate-950"
                >
                  Apply {setGuidance.recommendedWeightKg} kg
                </button>
              )}
          </div>
          <div className="mt-1 text-xs font-bold text-white">{setGuidance.headline}</div>
          <div className="mt-0.5 text-[11px] font-semibold text-cyan-200/95">
            Setup Load: {setGuidance.loadingCue}
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-300">{setGuidance.detail}</p>
        </div>

        <div className="mb-2 flex items-center justify-between text-[11px]">
          <span className="font-bold uppercase tracking-wider text-slate-400">
            Log Set {nextSetNum} {nextSetNum > plan.sets ? '(Bonus Set)' : `of ${plan.sets}`}
          </span>
          <button
            type="button"
            onClick={() => setShowNotes((n) => !n)}
            className="inline-flex items-center gap-1 font-semibold text-slate-400 hover:text-cyan-300"
          >
            <MessageSquarePlus className="h-3.5 w-3.5" />
            {showNotes ? 'Hide Note' : 'Form Note'}
          </button>
        </div>

        {/* Stepper Controls — Exact Riversails Increments */}
        <div className="grid grid-cols-2 gap-2.5">
          {/* Weight kg stepper */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-1.5">
            <div className="text-center text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              {exercise.isCardio
                ? 'Level / Incline'
                : exercise.isPerHand
                ? 'Weight (kg/hand)'
                : 'Weight (kg)'}
            </div>
            <div className="mt-1 flex items-center justify-between">
              <button
                type="button"
                onClick={() =>
                  setWeightKg((w) => stepAvailableWeight(w, exercise.stationId, -1))
                }
                aria-label="Decrease weight"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-white active:scale-95"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                type="number"
                inputMode="decimal"
                step="0.5"
                value={weightKg}
                onChange={(e) => setWeightKg(Math.max(0, Number(e.target.value) || 0))}
                className="w-16 bg-transparent text-center font-mono text-base font-extrabold text-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() =>
                  setWeightKg((w) => stepAvailableWeight(w, exercise.stationId, 1))
                }
                aria-label="Increase weight"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-white active:scale-95"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Reps stepper */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-1.5">
            <div className="text-center text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              {exercise.isCardio ? 'Duration (min)' : 'Reps Completed'}
            </div>
            <div className="mt-1 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setReps((r) => Math.max(1, r - 1))}
                aria-label="Decrease reps"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-white active:scale-95"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                type="number"
                inputMode="numeric"
                value={reps}
                onChange={(e) => setReps(Math.max(1, Number(e.target.value) || 1))}
                className="w-14 bg-transparent text-center font-mono text-base font-extrabold text-emerald-300 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setReps((r) => r + 1)}
                aria-label="Increase reps"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-white active:scale-95"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* One-Tap RPE Strip */}
        <div className="mt-2.5 flex items-center gap-1 overflow-x-auto pb-0.5">
          <span className="shrink-0 pr-1 text-[10px] font-bold uppercase text-slate-400">RPE</span>
          {RPE_OPTIONS.map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => setRpe(val)}
              className={`min-h-[30px] shrink-0 rounded-lg px-2 text-xs font-bold transition ${
                rpe === val
                  ? val >= 9.5
                    ? 'bg-rose-500 text-white'
                    : val >= 8.5
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-emerald-500 text-slate-950'
                  : 'bg-slate-800/90 text-slate-300'
              }`}
            >
              {val}
            </button>
          ))}
        </div>

        {/* Optional Form Note */}
        {showNotes && (
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Smooth 3s eccentric, slight left shoulder fatigue..."
            className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none"
          />
        )}

        {/* Primary One-Handed Confirm Tap */}
        <button
          type="button"
          onClick={handleConfirmSet}
          className="mt-2.5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-500/20 transition active:scale-[0.98]"
        >
          <Check className="h-4 w-4 stroke-[3]" />
          Log Set {nextSetNum} ({weightKg} kg × {reps} @ RPE {rpe})
        </button>
      </div>
    </article>
  );
};
