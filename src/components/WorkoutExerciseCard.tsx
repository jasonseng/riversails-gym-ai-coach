import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  BookOpen,
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  MessageSquarePlus,
  Minus,
  Plus,
  RotateCcw,
  Scale,
  ShieldAlert,
  SkipForward,
  Trash2,
  Youtube,
} from 'lucide-react';
import { STATION_MAP, stepAvailableWeight } from '../data/equipmentInventory';
import { MUSCLE_LABELS } from '../data/exercises';
import { computeSetWeightGuidance, computeWarmupRamp } from '../engine/dailyPlanner';
import type { Exercise, LoggedSet, PlannedExercise, SetSafetyFlag } from '../types/gym';
import { ExerciseVisual } from './ExerciseVisual';

interface WorkoutExerciseCardProps {
  index: number;
  plan: PlannedExercise;
  exercise: Exercise;
  loggedSetsForExercise: LoggedSet[];
  isEndedEarly?: boolean;
  onLogSet: (payload: {
    slotId: string;
    exercise: Exercise;
    setNumber: number;
    prescribedWeightKg: number;
    targetWeightKg: number;
    actualWeightKg: number;
    targetReps: number;
    actualReps: number;
    rpe: number;
    safetyFlag: SetSafetyFlag;
    notes: string;
    restBonusSeconds?: number;
  }) => void;
  onEditSet?: (
    setId: string,
    updates: { actualWeightKg: number; actualReps: number; rpe: number; safetyFlag: SetSafetyFlag }
  ) => void;
  onDeleteSet: (setId: string) => void;
  onAddExtraRest?: (seconds: number) => void;
  onEndExercise?: () => void;
  onOpenSwap: () => void;
  onRevertSwap?: () => void;
  onOpenFullGuide: () => void;
  onOpenFormCheck?: () => void;
}

const COARSE_EFFORT_BUTTONS: Array<{
  label: string;
  rpe: number;
  sub: string;
  activeClass: string;
}> = [
  { label: 'Easy', rpe: 7, sub: 'RPE 7', activeClass: 'bg-cyan-400 text-slate-950' },
  { label: 'Good', rpe: 8, sub: 'RPE 8', activeClass: 'bg-emerald-500 text-slate-950' },
  { label: 'Hard', rpe: 9, sub: 'RPE 9', activeClass: 'bg-amber-400 text-slate-950' },
  { label: 'Max', rpe: 10, sub: 'RPE 10', activeClass: 'bg-rose-500 text-white' },
];

const SAFETY_FLAGS: Array<{ id: SetSafetyFlag; label: string; activeClass: string }> = [
  { id: 'clean', label: 'Clean', activeClass: 'border-emerald-500/60 bg-emerald-500/20 text-emerald-200' },
  { id: 'form_breakdown', label: 'Form Slip', activeClass: 'border-amber-500/70 bg-amber-500/25 text-amber-200' },
  { id: 'pain', label: 'Pain', activeClass: 'border-rose-500/80 bg-rose-500/25 text-rose-200' },
  { id: 'failed', label: 'Failed Rep', activeClass: 'border-rose-500/80 bg-rose-500/25 text-rose-200' },
];

export const WorkoutExerciseCard: React.FC<WorkoutExerciseCardProps> = ({
  index,
  plan,
  exercise,
  loggedSetsForExercise,
  isEndedEarly = false,
  onLogSet,
  onEditSet,
  onDeleteSet,
  onAddExtraRest,
  onEndExercise,
  onOpenSwap,
  onRevertSwap,
  onOpenFullGuide,
  onOpenFormCheck,
}) => {
  const station = STATION_MAP[exercise.stationId];
  const nextSetNum = loggedSetsForExercise.length + 1;
  const allSetsDone = loggedSetsForExercise.length >= plan.sets || isEndedEarly;
  const warmupSets =
    index < 2 && !exercise.isBodyweight && !exercise.isCardio
      ? computeWarmupRamp(plan.targetWeightKg, exercise.stationId)
      : [];
  const setGuidance = computeSetWeightGuidance(exercise, plan, loggedSetsForExercise);

  const [weightKg, setWeightKg] = useState<number>(setGuidance.recommendedWeightKg);
  const [reps, setReps] = useState<number>(setGuidance.recommendedReps);
  const [rpe, setRpe] = useState<number>(8);
  const [safetyFlag, setSafetyFlag] = useState<SetSafetyFlag>('clean');
  const [notes, setNotes] = useState<string>('');
  const [showNotes, setShowNotes] = useState<boolean>(false);
  const [showSteps, setShowSteps] = useState<boolean>(false);
  const [showVisual, setShowVisual] = useState<boolean>(true);
  const [editingSetId, setEditingSetId] = useState<string | null>(null);
  const [editWeight, setEditWeight] = useState<number>(0);
  const [editReps, setEditReps] = useState<number>(0);
  const [editRpe, setEditRpe] = useState<number>(8);
  const [editFlag, setEditFlag] = useState<SetSafetyFlag>('clean');

  // Auto-sync pre-filled logger after every set or swap; reset RPE to 8 after an RPE 10 set!
  useEffect(() => {
    setWeightKg(setGuidance.recommendedWeightKg);
    setReps(setGuidance.recommendedReps);
    const lastLogged = loggedSetsForExercise[loggedSetsForExercise.length - 1];
    if (!lastLogged || lastLogged.rpe >= 9.5) {
      setRpe(8);
    } else {
      setRpe(lastLogged.rpe);
    }
    setSafetyFlag('clean');
  }, [
    plan.slotId,
    exercise.id,
    loggedSetsForExercise.length,
    setGuidance.recommendedWeightKg,
    setGuidance.recommendedReps,
  ]);

  const handleConfirmSet = () => {
    // Save exact displayed recommended targetWeightKg & recommendedReps (fixes P1-11 mismatch!)
    const effectiveFlag: SetSafetyFlag =
      reps === 0 && safetyFlag === 'clean' ? 'failed' : safetyFlag;

    onLogSet({
      slotId: plan.slotId,
      exercise,
      setNumber: nextSetNum,
      prescribedWeightKg: plan.targetWeightKg,
      targetWeightKg: setGuidance.recommendedWeightKg,
      actualWeightKg: weightKg,
      targetReps: setGuidance.recommendedReps,
      actualReps: reps,
      rpe,
      safetyFlag: effectiveFlag,
      notes: notes.trim(),
      restBonusSeconds: setGuidance.recommendedRestBonusSeconds,
    });
    setNotes('');
    setShowNotes(false);
    setSafetyFlag('clean');
  };

  const startEditing = (s: LoggedSet) => {
    setEditingSetId(s.id);
    setEditWeight(s.actualWeightKg);
    setEditReps(s.actualReps);
    setEditRpe(s.rpe);
    setEditFlag(s.safetyFlag ?? 'clean');
  };

  const commitEdit = () => {
    if (!editingSetId || !onEditSet) return;
    onEditSet(editingSetId, {
      actualWeightKg: editWeight,
      actualReps: editReps,
      rpe: editRpe,
      safetyFlag: editFlag,
    });
    setEditingSetId(null);
  };

  const isSafetyExit = setGuidance.actionType === 'safety-exit';

  return (
    <article
      className={`overflow-hidden rounded-3xl border transition ${
        allSetsDone
          ? 'border-emerald-500/45 bg-[#0e1918]'
          : isSafetyExit
          ? 'border-rose-500/55 bg-[#191116]'
          : 'border-slate-800 bg-[#121923]'
      }`}
    >
      {/* Compact Active Exercise Header */}
      <div className="px-4 pb-2.5 pt-3.5">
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
                  <Check className="h-3 w-3" /> {isEndedEarly ? 'Ended Early' : 'Complete'}
                </span>
              )}
            </div>
            <h3 className="mt-1 text-base font-extrabold leading-snug text-white">
              {exercise.name}
            </h3>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-slate-400">
              <span>{exercise.primaryMuscles.map((m) => MUSCLE_LABELS[m]).join(' · ')}</span>
              <span>•</span>
              <span className="inline-flex items-center gap-0.5 text-slate-300">
                <Clock className="h-3 w-3 text-cyan-400" /> {plan.restSeconds}s
              </span>
              <span>•</span>
              <span>Tempo {plan.tempo}</span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenSwap}
              className="flex min-h-[44px] items-center gap-1 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 text-xs font-bold text-amber-300 transition active:scale-95"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              <span>Swap</span>
            </button>
          </div>
        </div>

        {/* Target Prescription + Quick Guide/Visual Controls */}
        <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-slate-800/90 bg-slate-950/75 px-3 py-2 text-xs">
          <div className="min-w-0">
            <span className="font-extrabold text-emerald-300">
              Set {Math.min(nextSetNum, plan.sets)} of {plan.sets}
            </span>
            <span className="mx-1.5 text-slate-600">·</span>
            <span className="font-bold text-white">
              {plan.repRange[0]}–{plan.repRange[1]} {exercise.isCardio ? 'min' : 'reps'} @{' '}
              {exercise.isBodyweight
                ? plan.targetWeightKg > 0
                  ? `BW+${plan.targetWeightKg} kg`
                  : 'BW'
                : `${plan.targetWeightKg} kg${exercise.isPerHand ? '/hand' : ''}`}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => setShowVisual((v) => !v)}
              aria-label={showVisual ? 'Hide exercise visual' : 'Show exercise visual'}
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-800 text-slate-300"
            >
              {showVisual ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
            {onOpenFormCheck && (
              <button
                type="button"
                onClick={onOpenFormCheck}
                aria-label="Open video form check"
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-emerald-500/20 px-2.5 text-[11px] font-bold text-emerald-300"
              >
                <Camera className="h-3.5 w-3.5" /> Form
              </button>
            )}
            <button
              type="button"
              onClick={onOpenFullGuide}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-slate-800 px-2.5 text-[11px] font-semibold text-cyan-300"
            >
              <BookOpen className="h-3.5 w-3.5" /> Guide
            </button>
          </div>
        </div>

        {plan.swappedFromId && onRevertSwap && (
          <button
            type="button"
            onClick={onRevertSwap}
            className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-400"
          >
            <RotateCcw className="h-3 w-3" /> Reset swap back to original movement
          </button>
        )}

        {warmupSets.length > 0 && loggedSetsForExercise.length === 0 && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800/70 bg-slate-900/60 px-2.5 py-1.5 text-[10px]">
            <span className="font-bold uppercase tracking-wider text-amber-300">Warm-Up:</span>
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
      </div>

      {/* LIVE PER-SET LOGGER FIRST (Immediately inside thumb reach in Workout Mode!) */}
      <div className="border-t border-slate-800/90 bg-[#0d131c] p-3.5">
        {/* Live Coach Banner (with Safety-Exit Actions & Large Jump Warning) */}
        <div
          className={`mb-3 rounded-2xl border p-3 text-xs ${
            isSafetyExit
              ? 'border-rose-500/60 bg-rose-950/35'
              : setGuidance.actionType === 'step-up'
              ? 'border-emerald-500/40 bg-emerald-950/25'
              : setGuidance.actionType === 'step-down'
              ? 'border-amber-500/45 bg-amber-950/25'
              : setGuidance.actionType === 'complete'
              ? 'border-emerald-500/35 bg-emerald-950/20'
              : 'border-cyan-500/30 bg-cyan-950/20'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider ${
                isSafetyExit
                  ? 'text-rose-300'
                  : setGuidance.actionType === 'step-up' || setGuidance.actionType === 'complete'
                  ? 'text-emerald-300'
                  : setGuidance.actionType === 'step-down'
                  ? 'text-amber-300'
                  : 'text-cyan-300'
              }`}
            >
              {isSafetyExit ? (
                <ShieldAlert className="h-3.5 w-3.5" />
              ) : (
                <Scale className="h-3.5 w-3.5" />
              )}
              {setGuidance.badgeLabel}
            </span>
            {weightKg !== setGuidance.recommendedWeightKg &&
              setGuidance.actionType !== 'complete' &&
              !isSafetyExit && (
                <button
                  type="button"
                  onClick={() => {
                    setWeightKg(setGuidance.recommendedWeightKg);
                    setReps(setGuidance.recommendedReps);
                  }}
                  className="min-h-[34px] rounded-lg bg-emerald-500 px-2.5 text-[11px] font-extrabold text-slate-950"
                >
                  Apply {setGuidance.recommendedWeightKg} kg
                </button>
              )}
          </div>
          <div className="mt-1 text-xs font-bold text-white">{setGuidance.headline}</div>
          <div className="mt-0.5 text-[11px] font-semibold text-cyan-200/95">
            {setGuidance.loadingCue}
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-300">{setGuidance.detail}</p>

          {setGuidance.largeJumpWarning && (
            <div className="mt-2 flex items-start gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-2 text-[11px] text-amber-200">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{setGuidance.largeJumpWarning}</span>
            </div>
          )}

          {/* Explicit Safety Actions (Rest +60s / Swap / End Exercise) */}
          {setGuidance.safetyActions && setGuidance.safetyActions.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {setGuidance.safetyActions.includes('rest-extra') && onAddExtraRest && (
                <button
                  type="button"
                  onClick={() => onAddExtraRest(60)}
                  className="flex min-h-[44px] items-center gap-1 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3 text-xs font-bold text-cyan-200"
                >
                  <Clock className="h-3.5 w-3.5" /> Rest +60s
                </button>
              )}
              {setGuidance.safetyActions.includes('swap') && (
                <button
                  type="button"
                  onClick={onOpenSwap}
                  className="flex min-h-[44px] items-center gap-1 rounded-xl border border-amber-500/50 bg-amber-500/20 px-3 text-xs font-bold text-amber-200"
                >
                  <ArrowLeftRight className="h-3.5 w-3.5" /> Switch Exercise
                </button>
              )}
              {setGuidance.safetyActions.includes('end-exercise') && onEndExercise && (
                <button
                  type="button"
                  onClick={onEndExercise}
                  className="flex min-h-[44px] items-center gap-1 rounded-xl border border-rose-500/50 bg-rose-500/20 px-3 text-xs font-bold text-rose-200"
                >
                  <SkipForward className="h-3.5 w-3.5" /> End Exercise
                </button>
              )}
            </div>
          )}
        </div>

        {/* Weight & Reps Steppers (44px+ Thumb Targets, Allows 0 Reps for Failed Attempts!) */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-2">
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
                onClick={() => setWeightKg((w) => stepAvailableWeight(w, exercise.stationId, -1))}
                aria-label="Decrease weight"
                className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-800 text-white active:scale-95"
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
                onClick={() => setWeightKg((w) => stepAvailableWeight(w, exercise.stationId, 1))}
                aria-label="Increase weight"
                className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-800 text-white active:scale-95"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-2">
            <div className="text-center text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              {exercise.isCardio ? 'Duration (min)' : 'Reps Completed'}
            </div>
            <div className="mt-1 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setReps((r) => Math.max(0, r - 1))}
                aria-label="Decrease reps"
                className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-800 text-white active:scale-95"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                value={reps}
                onChange={(e) => setReps(Math.max(0, Number(e.target.value) || 0))}
                className="w-14 bg-transparent text-center font-mono text-base font-extrabold text-emerald-300 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setReps((r) => r + 1)}
                aria-label="Increase reps"
                className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-800 text-white active:scale-95"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* 4 Coarse Accessible Effort Buttons (44px+!) + Optional +0.5 Fine Tune */}
        <div className="mt-2.5">
          <div className="mb-1 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
            <span>Effort (RPE {rpe})</span>
            <button
              type="button"
              onClick={() => setRpe((cur) => (cur >= 10 ? 7.5 : Math.min(10, cur + 0.5)))}
              className="rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-300"
            >
              +0.5 fine tune
            </button>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {COARSE_EFFORT_BUTTONS.map((btn) => {
              const selected = Math.abs(rpe - btn.rpe) < 0.6 && Math.round(rpe) === btn.rpe;
              return (
                <button
                  key={btn.label}
                  type="button"
                  onClick={() => setRpe(btn.rpe)}
                  className={`flex min-h-[44px] flex-col items-center justify-center rounded-xl px-1 text-xs font-extrabold transition active:scale-95 ${
                    selected ? btn.activeClass : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span>{btn.label}</span>
                  <span className="text-[9px] font-semibold opacity-80">{btn.sub}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Safety & Form Quality Row + Form Note Button (All >= 44px!) */}
        <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {SAFETY_FLAGS.map((flag) => (
            <button
              key={flag.id}
              type="button"
              onClick={() => setSafetyFlag(flag.id)}
              className={`min-h-[44px] shrink-0 rounded-xl border px-3 text-[11px] font-bold transition ${
                safetyFlag === flag.id
                  ? flag.activeClass
                  : 'border-slate-800 bg-slate-900/80 text-slate-400'
              }`}
            >
              {flag.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setShowNotes((n) => !n)}
            className={`ml-auto flex min-h-[44px] shrink-0 items-center gap-1 rounded-xl border px-3 text-[11px] font-bold ${
              showNotes || notes
                ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-300'
                : 'border-slate-800 bg-slate-900/80 text-slate-300'
            }`}
          >
            <MessageSquarePlus className="h-3.5 w-3.5" />
            Note
          </button>
        </div>

        {showNotes && (
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Smooth 3s eccentric, slight shoulder tightness..."
            className="mt-2 min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none"
          />
        )}

        {/* Primary One-Handed Confirm Tap */}
        <button
          type="button"
          onClick={handleConfirmSet}
          className="mt-3 flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-500/20 transition active:scale-[0.98]"
        >
          <Check className="h-5 w-5 stroke-[3]" />
          Log Set {nextSetNum} ({weightKg} kg × {reps} @ RPE {rpe})
        </button>
      </div>

      {/* Logged Sets with Inline Edit & Delete */}
      {loggedSetsForExercise.length > 0 && (
        <div className="border-t border-slate-800/80 bg-slate-950/60 px-3.5 py-2.5">
          <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Logged Sets ({loggedSetsForExercise.length}/{plan.sets})
          </div>
          <div className="space-y-1.5">
            {loggedSetsForExercise.map((s) =>
              editingSetId === s.id ? (
                <div
                  key={s.id}
                  className="space-y-2 rounded-xl border border-cyan-500/40 bg-slate-900 p-2.5 text-xs"
                >
                  <div className="grid grid-cols-3 gap-1.5">
                    <label className="text-[10px] text-slate-400">
                      kg
                      <input
                        type="number"
                        step="0.5"
                        value={editWeight}
                        onChange={(e) => setEditWeight(Math.max(0, Number(e.target.value) || 0))}
                        className="mt-0.5 min-h-[38px] w-full rounded-lg bg-slate-950 px-2 font-mono font-bold text-white"
                      />
                    </label>
                    <label className="text-[10px] text-slate-400">
                      Reps
                      <input
                        type="number"
                        min={0}
                        value={editReps}
                        onChange={(e) => setEditReps(Math.max(0, Number(e.target.value) || 0))}
                        className="mt-0.5 min-h-[38px] w-full rounded-lg bg-slate-950 px-2 font-mono font-bold text-emerald-300"
                      />
                    </label>
                    <label className="text-[10px] text-slate-400">
                      RPE
                      <input
                        type="number"
                        step="0.5"
                        min={5}
                        max={10}
                        value={editRpe}
                        onChange={(e) => setEditRpe(Math.min(10, Math.max(5, Number(e.target.value) || 8)))}
                        className="mt-0.5 min-h-[38px] w-full rounded-lg bg-slate-950 px-2 font-mono font-bold text-amber-300"
                      />
                    </label>
                  </div>
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEditingSetId(null)}
                      className="min-h-[36px] rounded-lg bg-slate-800 px-3 text-[11px] font-bold text-slate-300"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={commitEdit}
                      className="min-h-[36px] rounded-lg bg-emerald-500 px-3 text-[11px] font-extrabold text-slate-950"
                    >
                      Save Set
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  key={s.id}
                  className="flex items-center justify-between rounded-xl bg-slate-900/90 px-2.5 py-1.5 text-xs"
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-emerald-500/20 text-[11px] font-bold text-emerald-300">
                      {s.setNumber}
                    </span>
                    <span className="font-bold text-white">{s.actualWeightKg} kg</span>
                    <span className="text-slate-500">×</span>
                    <span className="font-bold text-emerald-300">{s.actualReps}</span>
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                      RPE {s.rpe}
                    </span>
                    {s.safetyFlag && s.safetyFlag !== 'clean' && (
                      <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-bold text-rose-300">
                        {s.safetyFlag === 'form_breakdown' ? 'Form' : s.safetyFlag}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    {onEditSet && (
                      <button
                        type="button"
                        onClick={() => startEditing(s)}
                        aria-label="Edit logged set"
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-cyan-300"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onDeleteSet(s.id)}
                      aria-label="Delete logged set"
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-800 hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      )}

      {/* Visual & Step-by-Step Setup Drawer (Below Logger so Logging Requires Zero Scrolling!) */}
      <div className="space-y-2.5 border-t border-slate-800/80 bg-[#0f1621] p-3.5">
        {showVisual && <ExerciseVisual exercise={exercise} compact />}

        <div className="rounded-2xl border border-slate-800/80 bg-slate-950/60">
          <button
            type="button"
            onClick={() => setShowSteps((s) => !s)}
            className="flex min-h-[44px] w-full items-center justify-between px-3 py-2 text-left text-xs font-semibold text-slate-300"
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
              {exercise.video && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-950/15 p-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-rose-300">
                      <Youtube className="h-3.5 w-3.5" /> {exercise.video.channel}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={onOpenFullGuide}
                        className="rounded-lg bg-slate-800 px-2 py-1 text-[10px] font-bold text-cyan-300"
                      >
                        Watch Inline
                      </button>
                      <a
                        href={exercise.video.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-600/80 px-2 py-1 text-[10px] font-bold text-white"
                      >
                        YouTube <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    </div>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-200">
                    <strong className="text-amber-300">Form Key:</strong> {exercise.video.keyTakeaway}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
};
