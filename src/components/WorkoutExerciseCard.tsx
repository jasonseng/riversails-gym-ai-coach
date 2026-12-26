import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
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
    updates: {
      actualWeightKg: number;
      actualReps: number;
      rpe: number;
      safetyFlag: SetSafetyFlag;
      notes: string;
    }
  ) => void;
  onDeleteSet: (setId: string) => void;
  onAddExtraRest?: (seconds: number) => void;
  onEndExercise?: () => void;
  nextExerciseName?: string;
  onAdvanceNextExercise?: () => void;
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
  nextExerciseName,
  onAdvanceNextExercise,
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
  const [weightInput, setWeightInput] = useState<string>(() =>
    String(setGuidance.recommendedWeightKg)
  );
  const [reps, setReps] = useState<number>(setGuidance.recommendedReps);
  const [repsInput, setRepsInput] = useState<string>(() =>
    String(setGuidance.recommendedReps)
  );
  const [rpe, setRpe] = useState<number>(8);
  const [safetyFlag, setSafetyFlag] = useState<SetSafetyFlag>('clean');
  const [notes, setNotes] = useState<string>('');
  const [showSteps, setShowSteps] = useState<boolean>(false);
  const [showVisual, setShowVisual] = useState<boolean>(true);
  const [editingSetId, setEditingSetId] = useState<string | null>(null);
  const [editWeightInput, setEditWeightInput] = useState<string>('0');
  const [editRepsInput, setEditRepsInput] = useState<string>('0');
  const [editRpeInput, setEditRpeInput] = useState<string>('8');
  const [editNotes, setEditNotes] = useState<string>('');
  const [editFlag, setEditFlag] = useState<SetSafetyFlag>('clean');

  // Auto-sync pre-filled logger after every set or swap; reset RPE to 8 after an RPE 10 set!
  useEffect(() => {
    setWeightKg(setGuidance.recommendedWeightKg);
    setWeightInput(String(setGuidance.recommendedWeightKg));
    setReps(setGuidance.recommendedReps);
    setRepsInput(String(setGuidance.recommendedReps));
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

  const setWeightBoth = (next: number) => {
    const clean = Math.max(0, Math.round(next * 100) / 100);
    setWeightKg(clean);
    setWeightInput(String(clean));
  };

  const setRepsBoth = (next: number) => {
    const clean = Math.max(0, Math.round(next));
    setReps(clean);
    setRepsInput(String(clean));
  };

  const quickDetailChips = exercise.isCardio
    ? ['Incline 10%', 'Speed 5.0 km/h', 'Zone 2', 'HR 135 bpm']
    : exercise.stationId === 'bh-dual-cable'
    ? ['High notch', 'Mid notch', 'Low notch', 'Micro-pin']
    : exercise.isBodyweight
    ? ['Strict pause', 'Tempo 3-1-1', 'Full ROM']
    : ['Seat 3', 'Bench 30°', 'Paused rep', 'Micro-pin'];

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
    setSafetyFlag('clean');
  };

  const startEditing = (s: LoggedSet) => {
    setEditingSetId(s.id);
    setEditWeightInput(String(s.actualWeightKg));
    setEditRepsInput(String(s.actualReps));
    setEditRpeInput(String(s.rpe));
    setEditNotes(s.notes ?? '');
    setEditFlag(s.safetyFlag ?? 'clean');
  };

  const commitEdit = () => {
    if (!editingSetId || !onEditSet) return;
    const parsedW = Number(editWeightInput);
    const parsedReps = Number(editRepsInput);
    const parsedRpe = Number(editRpeInput);
    onEditSet(editingSetId, {
      actualWeightKg:
        !editWeightInput || Number.isNaN(parsedW) ? 0 : Math.max(0, Math.round(parsedW * 100) / 100),
      actualReps:
        !editRepsInput || Number.isNaN(parsedReps) ? 0 : Math.max(0, Math.round(parsedReps)),
      rpe:
        !editRpeInput || Number.isNaN(parsedRpe)
          ? 8
          : Math.min(10, Math.max(1, Math.round(parsedRpe * 2) / 2)),
      safetyFlag: editFlag,
      notes: editNotes.trim(),
    });
    setEditingSetId(null);
  };

  const confirmBtnLabel = exercise.isCardio
    ? `Log Block ${nextSetNum} (${reps} min @ Lvl ${weightKg} · RPE ${rpe})`
    : exercise.isBodyweight
    ? `Log Set ${nextSetNum} (${weightKg > 0 ? `BW+${weightKg} kg` : 'BW'} × ${reps} @ RPE ${rpe})`
    : `Log Set ${nextSetNum} (${weightKg} kg × ${reps} @ RPE ${rpe})`;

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
                    setWeightBoth(setGuidance.recommendedWeightKg);
                    setRepsBoth(setGuidance.recommendedReps);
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

        {/* Weight & Reps Steppers (Free-Text String Drafts + Fine Chips!) */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-2">
            <div className="text-center text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              {exercise.isCardio
                ? 'Level / Incline'
                : exercise.isPerHand
                ? 'Weight (kg/hand)'
                : 'Weight (kg)'}
            </div>
            <div className="mt-1 flex items-center justify-between gap-1">
              <button
                type="button"
                onClick={() => setWeightBoth(stepAvailableWeight(weightKg, exercise.stationId, -1))}
                aria-label="Decrease weight"
                className="flex h-11 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-white active:scale-95"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                type="text"
                inputMode="decimal"
                aria-label="Weight value"
                value={weightInput}
                onFocus={(e) => e.currentTarget.select()}
                onChange={(e) => {
                  const raw = e.target.value.replace(',', '.');
                  if (!/^\d*\.?\d*$/.test(raw)) return;
                  setWeightInput(raw);
                  if (raw !== '' && raw !== '.') {
                    const parsed = Number(raw);
                    if (!Number.isNaN(parsed) && parsed >= 0) {
                      setWeightKg(parsed);
                    }
                  }
                }}
                onBlur={() => {
                  if (!weightInput || weightInput === '.') {
                    setWeightBoth(0);
                  } else {
                    const parsed = Number(weightInput);
                    setWeightBoth(Number.isNaN(parsed) ? weightKg : parsed);
                  }
                }}
                className="h-11 w-full min-w-0 rounded-xl border border-slate-700 bg-slate-900 px-1 text-center font-mono text-base font-extrabold text-white focus:border-emerald-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setWeightBoth(stepAvailableWeight(weightKg, exercise.stationId, 1))}
                aria-label="Increase weight"
                className="flex h-11 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-white active:scale-95"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            {!exercise.isCardio && (
              <div className="mt-1.5 grid grid-cols-4 gap-1">
                {[-2.5, -0.5, 0.5, 2.5].map((delta) => (
                  <button
                    key={delta}
                    type="button"
                    onClick={() => setWeightBoth(weightKg + delta)}
                    className="min-h-[28px] rounded-lg bg-slate-900 text-[10px] font-bold text-slate-300 hover:bg-slate-800 active:scale-95"
                  >
                    {delta > 0 ? `+${delta}` : delta}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-2">
            <div className="text-center text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              {exercise.isCardio ? 'Duration (min)' : 'Reps Completed'}
            </div>
            <div className="mt-1 flex items-center justify-between gap-1">
              <button
                type="button"
                onClick={() => setRepsBoth(reps - 1)}
                aria-label="Decrease reps"
                className="flex h-11 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-white active:scale-95"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                type="text"
                inputMode="numeric"
                aria-label={exercise.isCardio ? 'Duration minutes' : 'Reps completed'}
                value={repsInput}
                onFocus={(e) => e.currentTarget.select()}
                onChange={(e) => {
                  const raw = e.target.value.replace(/[^\d]/g, '');
                  setRepsInput(raw);
                  if (raw !== '') {
                    const parsed = Number(raw);
                    if (!Number.isNaN(parsed) && parsed >= 0) {
                      setReps(parsed);
                    }
                  }
                }}
                onBlur={() => {
                  if (!repsInput) {
                    setRepsBoth(0);
                  } else {
                    const parsed = Number(repsInput);
                    setRepsBoth(Number.isNaN(parsed) ? reps : parsed);
                  }
                }}
                className="h-11 w-full min-w-0 rounded-xl border border-slate-700 bg-slate-900 px-1 text-center font-mono text-base font-extrabold text-emerald-300 focus:border-emerald-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setRepsBoth(reps + 1)}
                aria-label="Increase reps"
                className="flex h-11 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-white active:scale-95"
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

        {/* Safety & Form Quality Row */}
        <div className="mt-2.5 grid grid-cols-4 gap-1.5">
          {SAFETY_FLAGS.map((flag) => (
            <button
              key={flag.id}
              type="button"
              onClick={() => setSafetyFlag(flag.id)}
              className={`min-h-[40px] rounded-xl border px-1.5 text-[11px] font-bold transition ${
                safetyFlag === flag.id
                  ? flag.activeClass
                  : 'border-slate-800 bg-slate-900/80 text-slate-400'
              }`}
            >
              {flag.label}
            </button>
          ))}
        </div>

        {/* Always-Accessible Specific Details Input (Seat, Pin, Incline/Speed, Form Note) */}
        <div className="mt-2.5 space-y-1.5">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Specific Details (seat, pin, incline/speed, or form note)
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={
              exercise.isCardio
                ? 'e.g. Incline 10%, Speed 5.0 km/h, HR 135...'
                : 'e.g. Seat 3, pin 4, smooth 3s eccentric, slight tightness...'
            }
            className="min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-base text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none"
          />
          <div className="flex flex-wrap gap-1">
            {quickDetailChips.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() =>
                  setNotes((prev) => (prev.trim() ? `${prev.trim()}, ${chip}` : chip))
                }
                className="rounded-lg border border-slate-800 bg-slate-900 px-2 py-1 text-[10px] font-semibold text-cyan-200 hover:border-cyan-500/40"
              >
                + {chip}
              </button>
            ))}
          </div>
        </div>

        {/* Primary One-Handed Confirm Tap */}
        <button
          type="button"
          onClick={handleConfirmSet}
          className="mt-3 flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-500/20 transition active:scale-[0.98]"
        >
          <Check className="h-5 w-5 shrink-0 stroke-[3]" />
          <span className="truncate">{confirmBtnLabel}</span>
        </button>

        {/* Manual Next-Exercise Advance Button (No forced auto-jump on last set!) */}
        {loggedSetsForExercise.length >= plan.sets && onAdvanceNextExercise && nextExerciseName && (
          <button
            type="button"
            onClick={onAdvanceNextExercise}
            className="mt-2 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-cyan-400/50 bg-cyan-950/35 px-3 text-xs font-extrabold text-cyan-200 transition active:scale-[0.98]"
          >
            <span className="truncate">
              All {plan.sets} Sets Logged · Next: {nextExerciseName}
            </span>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </button>
        )}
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
                    <label className="text-[10px] font-bold text-slate-400">
                      kg
                      <input
                        type="text"
                        inputMode="decimal"
                        value={editWeightInput}
                        onFocus={(e) => e.currentTarget.select()}
                        onChange={(e) => {
                          const raw = e.target.value.replace(',', '.');
                          if (/^\d*\.?\d*$/.test(raw)) setEditWeightInput(raw);
                        }}
                        className="mt-0.5 min-h-[40px] w-full rounded-lg border border-slate-700 bg-slate-950 px-2 font-mono text-base font-bold text-white"
                      />
                    </label>
                    <label className="text-[10px] font-bold text-slate-400">
                      Reps
                      <input
                        type="text"
                        inputMode="numeric"
                        value={editRepsInput}
                        onFocus={(e) => e.currentTarget.select()}
                        onChange={(e) => {
                          const raw = e.target.value.replace(/[^\d]/g, '');
                          setEditRepsInput(raw);
                        }}
                        className="mt-0.5 min-h-[40px] w-full rounded-lg border border-slate-700 bg-slate-950 px-2 font-mono text-base font-bold text-emerald-300"
                      />
                    </label>
                    <label className="text-[10px] font-bold text-slate-400">
                      RPE (1–10)
                      <input
                        type="text"
                        inputMode="decimal"
                        value={editRpeInput}
                        onFocus={(e) => e.currentTarget.select()}
                        onChange={(e) => {
                          const raw = e.target.value.replace(',', '.');
                          if (/^\d*\.?\d*$/.test(raw)) setEditRpeInput(raw);
                        }}
                        className="mt-0.5 min-h-[40px] w-full rounded-lg border border-slate-700 bg-slate-950 px-2 font-mono text-base font-bold text-amber-300"
                      />
                    </label>
                  </div>
                  <div className="grid grid-cols-4 gap-1">
                    {SAFETY_FLAGS.map((flag) => (
                      <button
                        key={flag.id}
                        type="button"
                        onClick={() => setEditFlag(flag.id)}
                        className={`min-h-[32px] rounded-lg border px-1 text-[10px] font-bold ${
                          editFlag === flag.id
                            ? flag.activeClass
                            : 'border-slate-700 bg-slate-950 text-slate-400'
                        }`}
                      >
                        {flag.label}
                      </button>
                    ))}
                  </div>
                  <label className="block text-[10px] font-bold text-slate-400">
                    Notes / Details
                    <input
                      type="text"
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                      placeholder="Seat, pin, incline/speed, or form note..."
                      className="mt-0.5 min-h-[40px] w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-base text-white placeholder-slate-500"
                    />
                  </label>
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
                  <div className="min-w-0 flex-1 pr-2">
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
                    {s.notes && (
                      <div className="mt-1 pl-7 text-[11px] leading-snug text-cyan-200/90">
                        {s.notes}
                      </div>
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
