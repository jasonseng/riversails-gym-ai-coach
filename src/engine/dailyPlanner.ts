import {
  LIFE_FITNESS_STACK_KG,
  roundToAvailableWeight,
  STATION_MAP,
  stepAvailableWeight,
} from '../data/equipmentInventory';
import { EXERCISE_MAP, MUSCLE_LABELS } from '../data/exercises';
import type {
  Exercise,
  ExerciseReviewBreakdown,
  LoggedSet,
  MuscleGroup,
  MuscleRecoveryStatus,
  PlannedExercise,
  ReadinessFeel,
  SessionDurationMinutes,
  SplitType,
  StationId,
  UserTrainingProfile,
} from '../types/gym';

export interface SplitDefinition {
  id: SplitType;
  label: string;
  shortLabel: string;
  subtitle: string;
  targetMuscles: MuscleGroup[];
  riversailsTemplate: string[];
  externalTemplate: string[];
  estimatedMinutes: number;
}

export const SPLIT_DEFINITIONS: Record<SplitType, SplitDefinition> = {
  push: {
    id: 'push',
    label: 'Day 1 · Push (Chest, Delts, Triceps)',
    shortLabel: 'Push',
    subtitle: 'Upper chest priority, guided heavy pressing & cable hypertrophy',
    targetMuscles: ['upper_chest', 'chest', 'front_delts', 'side_delts', 'triceps'],
    riversailsTemplate: [
      'smith-incline-bench-press',
      'life-fitness-chest-press',
      'db-seated-shoulder-press',
      'cable-mid-chest-fly',
      'db-lateral-raise',
      'cable-triceps-rope-pushdown',
    ],
    externalTemplate: [
      'ext-barbell-bench-press',
      'smith-incline-bench-press',
      'db-seated-shoulder-press',
      'cable-mid-chest-fly',
      'db-lateral-raise',
      'cable-triceps-rope-pushdown',
    ],
    estimatedMinutes: 50,
  },
  pull: {
    id: 'pull',
    label: 'Day 2 · Pull (Lats, Back, Rear Delts, Biceps)',
    shortLabel: 'Pull',
    subtitle: 'Vertical & horizontal back width, posture work & strict arm curls',
    targetMuscles: ['lats', 'upper_back', 'rear_delts', 'biceps'],
    riversailsTemplate: [
      'life-fitness-lat-pulldown',
      'life-fitness-seated-row',
      'db-chest-supported-row',
      'cable-face-pull',
      'cable-biceps-curl',
      'db-incline-biceps-curl',
    ],
    externalTemplate: [
      'rack-pull-ups',
      'ext-plate-loaded-iso-row',
      'life-fitness-lat-pulldown',
      'cable-face-pull',
      'ext-ez-preacher-curl',
      'db-hammer-curl',
    ],
    estimatedMinutes: 50,
  },
  legs: {
    id: 'legs',
    label: 'Day 3 · Legs & Core (Quads, Hamstrings, Glutes)',
    shortLabel: 'Legs',
    subtitle: 'Knee-dominant squat, hip hinge, dual leg isolation, deficit calves & core',
    targetMuscles: ['quads', 'hamstrings', 'glutes', 'calves', 'core'],
    riversailsTemplate: [
      'smith-squat',
      'smith-rdl',
      'db-bulgarian-split-squat',
      'life-fitness-leg-extension',
      'life-fitness-leg-curl',
      'smith-calf-raise',
      'cable-kneeling-crunch',
    ],
    externalTemplate: [
      'ext-barbell-back-squat',
      'smith-rdl',
      'ext-45-leg-press',
      'life-fitness-leg-curl',
      'smith-calf-raise',
      'cable-pallof-press',
    ],
    estimatedMinutes: 55,
  },
  upper: {
    id: 'upper',
    label: 'Upper Body Strength & Pump',
    shortLabel: 'Upper',
    subtitle: 'Balanced push/pull supersets across Riversails machines & cables',
    targetMuscles: ['chest', 'lats', 'upper_back', 'side_delts', 'biceps', 'triceps'],
    riversailsTemplate: [
      'smith-incline-bench-press',
      'life-fitness-lat-pulldown',
      'db-seated-shoulder-press',
      'db-chest-supported-row',
      'cable-mid-chest-fly',
      'cable-biceps-curl',
      'cable-triceps-rope-pushdown',
    ],
    externalTemplate: [
      'ext-barbell-bench-press',
      'ext-plate-loaded-iso-row',
      'db-seated-shoulder-press',
      'rack-pull-ups',
      'ext-ez-preacher-curl',
      'cable-triceps-rope-pushdown',
    ],
    estimatedMinutes: 55,
  },
  lower: {
    id: 'lower',
    label: 'Lower Body Athletic & Posterior Chain',
    shortLabel: 'Lower',
    subtitle: 'Glute-hamstring hinge power, unilateral stability & deficit calves',
    targetMuscles: ['hamstrings', 'glutes', 'quads', 'calves', 'core'],
    riversailsTemplate: [
      'smith-rdl',
      'db-goblet-squat',
      'smith-bulgarian-split-squat',
      'life-fitness-leg-curl',
      'db-single-leg-calf-raise',
      'cable-pallof-press',
    ],
    externalTemplate: [
      'ext-barbell-back-squat',
      'ext-kettlebell-swing',
      'ext-45-leg-press',
      'life-fitness-leg-curl',
      'smith-calf-raise',
      'cable-pallof-press',
    ],
    estimatedMinutes: 50,
  },
  full_body: {
    id: 'full_body',
    label: 'Full Body Express (45 Min)',
    shortLabel: 'Full Body',
    subtitle: 'High-efficiency compound coverage when short on weekly sessions',
    targetMuscles: ['quads', 'chest', 'lats', 'hamstrings', 'side_delts', 'core'],
    riversailsTemplate: [
      'smith-squat',
      'smith-incline-bench-press',
      'life-fitness-lat-pulldown',
      'db-rdl',
      'db-lateral-raise',
      'cable-pallof-press',
    ],
    externalTemplate: [
      'ext-barbell-back-squat',
      'ext-barbell-bench-press',
      'ext-plate-loaded-iso-row',
      'ext-kettlebell-swing',
      'db-lateral-raise',
      'cable-pallof-press',
    ],
    estimatedMinutes: 45,
  },
};

export const WEEKLY_SCHEDULE_PLAN: Array<{
  dayName: string;
  shortDay: string;
  split: SplitType | 'rest';
  focus: string;
}> = [
  { dayName: 'Monday', shortDay: 'Mon', split: 'push', focus: 'Push · Upper Chest, Delts & Triceps' },
  { dayName: 'Tuesday', shortDay: 'Tue', split: 'pull', focus: 'Pull · Lats, Mid-Back & Biceps' },
  { dayName: 'Wednesday', shortDay: 'Wed', split: 'legs', focus: 'Legs & Core · Quads, Hams & Calves' },
  { dayName: 'Thursday', shortDay: 'Thu', split: 'rest', focus: 'Active Recovery · Zone-2 Incline Walk + Stretch Trainer' },
  { dayName: 'Friday', shortDay: 'Fri', split: 'upper', focus: 'Upper Strength & Cable Hypertrophy' },
  { dayName: 'Saturday', shortDay: 'Sat', split: 'lower', focus: 'Lower Athletic · Posterior Chain & Unilateral' },
  { dayName: 'Sunday', shortDay: 'Sun', split: 'rest', focus: 'Rest & Mobility Reset' },
];

const TRACKED_MUSCLES: MuscleGroup[] = [
  'chest',
  'upper_chest',
  'front_delts',
  'side_delts',
  'rear_delts',
  'triceps',
  'lats',
  'upper_back',
  'biceps',
  'quads',
  'hamstrings',
  'glutes',
  'calves',
  'core',
];

/**
 * Computes rolling 72-hour estimated readiness (weighting reps, relative load, RPE, and time decay)
 * plus 7-day hard-set volume per muscle group.
 */
export function calculateMuscleRecovery72h(
  logs: LoggedSet[],
  nowMs: number = Date.now()
): MuscleRecoveryStatus[] {
  const window72hMs = 72 * 60 * 60 * 1000;
  const window7dMs = 7 * 24 * 60 * 60 * 1000;

  const activeLogs = logs.filter((l) => !l.deleted);

  const recent72h = activeLogs.filter((l) => {
    const t = Date.parse(l.timestamp);
    return !Number.isNaN(t) && nowMs - t >= 0 && nowMs - t <= window72hMs;
  });

  const recent7d = activeLogs.filter((l) => {
    const t = Date.parse(l.timestamp);
    return !Number.isNaN(t) && nowMs - t >= 0 && nowMs - t <= window7dMs;
  });

  return TRACKED_MUSCLES.map((muscle) => {
    let weightedFatigue = 0;
    let recentSets72h = 0;
    let hardSets7d = 0;
    let minHours: number | null = null;

    for (const log of recent72h) {
      const ex = EXERCISE_MAP[log.exerciseId];
      if (!ex || ex.isCardio || log.isCardio) continue;
      if (log.actualReps <= 0) continue;

      const isPrimary = ex.primaryMuscles.includes(muscle);
      const isSecondary = ex.secondaryMuscles.includes(muscle);
      if (!isPrimary && !isSecondary) continue;

      const hoursAgo = Math.max(0, (nowMs - Date.parse(log.timestamp)) / (1000 * 60 * 60));
      const decay = Math.max(0, 1 - hoursAgo / 72);

      // Weight fatigue by reps performed relative to prescribed midpoint (1 rep != 10 reps)
      const midRep = Math.max(1, (ex.repRange[0] + ex.repRange[1]) / 2);
      const repFactor = Math.min(1.25, Math.max(0.22, log.actualReps / midRep));

      // Weight fatigue by load relative to exercise baseline (empty 15 kg bar != 90 kg working load)
      const baseline = Math.max(5, ex.startingWeightKg || 20);
      const loadRatio = ex.isBodyweight ? 1 : log.actualWeightKg / baseline;
      const loadFactor = Math.min(1.3, Math.max(0.45, 0.45 + 0.55 * loadRatio));

      // Effort factor from RPE
      const rpeFactor = 0.55 + Math.max(0, (log.rpe - 6) * 0.16);
      const baseUnit = isPrimary ? 15 : 6;
      const contribution = baseUnit * decay * repFactor * loadFactor * rpeFactor;

      weightedFatigue += contribution;
      if (isPrimary) {
        recentSets72h += 1;
        minHours = minHours === null ? hoursAgo : Math.min(minHours, hoursAgo);
      } else if (minHours === null) {
        minHours = hoursAgo;
      }
    }

    for (const log of recent7d) {
      const ex = EXERCISE_MAP[log.exerciseId];
      if (!ex || ex.isCardio || log.isCardio || log.actualReps <= 0 || log.rpe < 7) continue;
      if (ex.primaryMuscles.includes(muscle)) {
        hardSets7d += 1;
      } else if (ex.secondaryMuscles.includes(muscle)) {
        hardSets7d += 0.5;
      }
    }

    const fatiguePercent = Math.min(100, Math.round(weightedFatigue));
    return {
      muscle,
      label: MUSCLE_LABELS[muscle],
      fatiguePercent,
      recoveryPercent: 100 - fatiguePercent,
      hoursSinceTrained: minHours !== null ? Math.round(minHours) : null,
      recentSets72h,
      hardSets7d: Math.round(hardSets7d * 10) / 10,
    };
  });
}

/**
 * Computes estimated readiness % for ANY specific split (used separately for Selected vs Recommended split).
 */
export function computeSplitReadiness(
  split: SplitType,
  recoveryList: MuscleRecoveryStatus[]
): number {
  const def = SPLIT_DEFINITIONS[split];
  const recoveryMap = new Map(recoveryList.map((r) => [r.muscle, r.recoveryPercent]));
  const recoveries = def.targetMuscles.map((m) => recoveryMap.get(m) ?? 100);
  if (recoveries.length === 0) return 100;
  return Math.round(recoveries.reduce((a, b) => a + b, 0) / recoveries.length);
}

/**
 * Recommends today's best split using 72h recovery scores, weekly profile cadence, and genuine rest-day detection.
 */
export function recommendTodaysSplit(
  logs: LoggedSet[],
  profile?: UserTrainingProfile,
  readinessFeel: ReadinessFeel = 'normal',
  nowMs: number = Date.now()
): {
  split: SplitType;
  isRestDayRecommended: boolean;
  reason: string;
  avgRecovery: number;
  recommendedLabel: string;
} {
  const activeLogs = logs.filter((l) => !l.deleted);

  const eligibleSplits: SplitType[] = (() => {
    const days = profile?.daysPerWeek ?? 4;
    if (days <= 2) return ['full_body'];
    if (days === 3) return ['push', 'pull', 'legs', 'full_body'];
    if (days === 4) return ['upper', 'lower', 'push', 'pull'];
    return ['push', 'pull', 'legs', 'upper', 'lower'];
  })();

  if (activeLogs.length === 0) {
    const starter = eligibleSplits[0];
    const def = SPLIT_DEFINITIONS[starter];
    return {
      split: starter,
      isRestDayRecommended: false,
      reason: `Fresh start — ${def.shortLabel} is primed with 100% estimated readiness.`,
      avgRecovery: 100,
      recommendedLabel: def.shortLabel,
    };
  }

  const recoveryList = calculateMuscleRecovery72h(activeLogs, nowMs);
  const sorted = [...activeLogs].sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));
  const lastSplit = sorted[0]?.split;

  // Count distinct training days in the last 72h
  const last72hDays = new Set(
    activeLogs
      .filter((l) => {
        const t = Date.parse(l.timestamp);
        return !Number.isNaN(t) && nowMs - t >= 0 && nowMs - t <= 72 * 3600 * 1000;
      })
      .map((l) => l.timestamp.slice(0, 10))
  ).size;

  let bestSplit: SplitType = eligibleSplits[0];
  let bestScore = -999;
  let bestAvgRecovery = 100;

  for (const s of eligibleSplits) {
    const avg = computeSplitReadiness(s, recoveryList);
    const recencyPenalty = s === lastSplit ? 12 : 0;
    const score = avg - recencyPenalty;
    if (score > bestScore) {
      bestScore = score;
      bestSplit = s;
      bestAvgRecovery = avg;
    }
  }

  const adjustedReadiness =
    readinessFeel === 'tired'
      ? Math.max(0, bestAvgRecovery - 12)
      : readinessFeel === 'fresh'
      ? Math.min(100, bestAvgRecovery + 4)
      : bestAvgRecovery;

  const isRestDayRecommended =
    adjustedReadiness < 68 || (last72hDays >= 3 && readinessFeel === 'tired');

  const def = SPLIT_DEFINITIONS[bestSplit];
  const reason = isRestDayRecommended
    ? `Estimated readiness is low (${adjustedReadiness}%) across recent muscles${
        last72hDays >= 3 ? ' after 3 consecutive training days' : ''
      }. Consider a Rest / Zone-2 Recovery Day — or run a shortened ${def.shortLabel} session if you feel up to it.`
    : adjustedReadiness >= 85
    ? `${def.shortLabel} muscles have ~${adjustedReadiness}% estimated readiness over the last 72h — ideal window for clean progressive overload.`
    : `${def.shortLabel} has the highest estimated readiness (~${adjustedReadiness}%) compared to recently trained muscle groups.`;

  return {
    split: bestSplit,
    isRestDayRecommended,
    reason,
    avgRecovery: adjustedReadiness,
    recommendedLabel: isRestDayRecommended ? 'Rest / Active Recovery' : def.shortLabel,
  };
}

export interface UnifiedProgressionDecision {
  exerciseId: string;
  nextWeightKg: number;
  nextRepRange: [number, number];
  nextRepTarget: string;
  verdict: ExerciseReviewBreakdown['weightVerdict'];
  progressionNote: string;
  loadingCue: string;
  largeJumpWarning?: string;
  shouldProgress: boolean;
}

/**
 * SINGLE UNIFIED PROGRESSION ENGINE (Fixes P1-11).
 * Used identically by:
 * 1) computeDoubleProgressionTarget (next-session planner)
 * 2) getPostWorkoutReview (post-workout review targets)
 * So post-workout advice and next-session prescriptions NEVER contradict each other.
 */
export function evaluateExerciseNextTarget(
  exerciseId: string,
  sessionSets: LoggedSet[],
  prescribedSets?: number
): UnifiedProgressionDecision {
  const ex = EXERCISE_MAP[exerciseId];
  if (!ex) {
    return {
      exerciseId,
      nextWeightKg: 0,
      nextRepRange: [8, 12],
      nextRepTarget: '8–12 reps',
      verdict: 'Solid Build',
      progressionNote: 'Baseline prescription',
      loadingCue: '0 kg',
      shouldProgress: false,
    };
  }

  const [minRep, maxRep] = ex.repRange;
  const expectedSets = Math.max(1, prescribedSets ?? ex.defaultSets);
  const validSets = sessionSets.filter((s) => !s.deleted);

  if (ex.isCardio) {
    const lastLoad = validSets[validSets.length - 1]?.actualWeightKg ?? ex.startingWeightKg;
    const totalMin = validSets.reduce((sum, s) => sum + s.actualReps, 0);
    return {
      exerciseId,
      nextWeightKg: lastLoad,
      nextRepRange: ex.repRange,
      nextRepTarget: `${minRep}–${maxRep} min`,
      verdict: totalMin >= minRep ? 'Spot On' : 'Partial / Incomplete',
      progressionNote: `Cardio logged (${totalMin} min @ level/incline ${lastLoad}) — maintain steady Zone-2 output or +1 level.`,
      loadingCue: `Level / Incline ${lastLoad}`,
      shouldProgress: false,
    };
  }

  if (ex.isBodyweight) {
    const lastWeight = validSets[validSets.length - 1]?.actualWeightKg ?? ex.startingWeightKg;
    const avgReps =
      validSets.length > 0
        ? validSets.reduce((s, x) => s + x.actualReps, 0) / validSets.length
        : minRep;
    return {
      exerciseId,
      nextWeightKg: lastWeight,
      nextRepRange: ex.repRange,
      nextRepTarget: `${Math.min(maxRep + 2, Math.round(avgReps) + 1)} reps`,
      verdict: validSets.length < Math.ceil(expectedSets * 0.6) ? 'Partial / Incomplete' : 'Solid Build',
      progressionNote: 'Control full 3s eccentric; add reps cleanly before adding load.',
      loadingCue: lastWeight > 0 ? `Bodyweight + ${lastWeight} kg` : 'Bodyweight (0 kg added)',
      shouldProgress: false,
    };
  }

  if (validSets.length === 0) {
    const baseline = roundToAvailableWeight(ex.startingWeightKg, ex.stationId, 'nearest');
    return {
      exerciseId,
      nextWeightKg: baseline,
      nextRepRange: ex.repRange,
      nextRepTarget: `${minRep}–${maxRep} reps`,
      verdict: 'Solid Build',
      progressionNote: `Starting Riversails calibration load (${baseline} kg)`,
      loadingCue: formatRiversailsLoadingCue(baseline, ex.stationId, ex.isPerHand),
      shouldProgress: false,
    };
  }

  const lastWeight = roundToAvailableWeight(
    validSets[validSets.length - 1].actualWeightKg,
    ex.stationId,
    'nearest'
  );
  const avgRpe = validSets.reduce((sum, s) => sum + s.rpe, 0) / validSets.length;
  const minRepsHit = Math.min(...validSets.map((s) => s.actualReps));
  const avgRepsHit = validSets.reduce((sum, s) => sum + s.actualReps, 0) / validSets.length;

  const hasPain = validSets.some((s) => s.safetyFlag === 'pain');
  const hasFormOrFail = validSets.some(
    (s) => s.safetyFlag === 'form_breakdown' || s.safetyFlag === 'failed' || s.actualReps === 0
  );

  // 1) Safety override: Pain, form breakdown, or failed attempt NEVER progresses weight
  if (hasPain || hasFormOrFail) {
    const stepDown = stepAvailableWeight(lastWeight, ex.stationId, -1);
    const nextW = stepDown < lastWeight ? stepDown : lastWeight;
    const cue = formatRiversailsLoadingCue(nextW, ex.stationId, ex.isPerHand);
    return {
      exerciseId,
      nextWeightKg: nextW,
      nextRepRange: ex.repRange,
      nextRepTarget: `${minRep}–${maxRep} clean reps`,
      verdict: 'Safety Hold (Pain/Form)',
      progressionNote: hasPain
        ? `Pain/discomfort was flagged last session — stay conservative at ${nextW} kg or swap to a joint-friendly variation.`
        : `Form breakdown / failed rep flagged — reset cleanly at ${nextW} kg and rebuild strict control.`,
      loadingCue: cue,
      shouldProgress: false,
    };
  }

  // 2) Partial / incomplete sets (<60% of prescribed sets) -> Hold load, never progress off 1 set!
  const minRequiredSets = Math.max(2, Math.ceil(expectedSets * 0.6));
  if (expectedSets >= 2 && validSets.length < minRequiredSets) {
    const cue = formatRiversailsLoadingCue(lastWeight, ex.stationId, ex.isPerHand);
    return {
      exerciseId,
      nextWeightKg: lastWeight,
      nextRepRange: ex.repRange,
      nextRepTarget: `${expectedSets} × ${minRep}–${maxRep} reps`,
      verdict: 'Partial / Incomplete',
      progressionNote: `Completed ${validSets.length}/${expectedSets} sets last time — hold ${lastWeight} kg until you complete full working volume cleanly.`,
      loadingCue: cue,
      shouldProgress: false,
    };
  }

  // 3) High fatigue / missed rep floor -> Trim load 1 increment (or hold if already at minimum)
  if ((avgRpe >= 9.5 && avgRepsHit < minRep) || minRepsHit < Math.max(1, minRep - 2)) {
    const stepDown = stepAvailableWeight(lastWeight, ex.stationId, -1);
    const cue = formatRiversailsLoadingCue(stepDown, ex.stationId, ex.isPerHand);
    const atMin = stepDown === lastWeight;
    return {
      exerciseId,
      nextWeightKg: stepDown,
      nextRepRange: ex.repRange,
      nextRepTarget: `${minRep}–${Math.min(maxRep, minRep + 2)} reps`,
      verdict: 'Trim / Hold Safely',
      progressionNote: atMin
        ? `At minimum station load (${lastWeight} kg) with high fatigue (RPE ${avgRpe.toFixed(
            1
          )}) — focus on strict reps or switch to a lighter dumbbell/cable variation.`
        : `Fatigue guard: Averaged ${avgRepsHit.toFixed(1)} reps @ RPE ${avgRpe.toFixed(
            1
          )} → trim to ${stepDown} kg and rebuild crisp form.`,
      loadingCue: cue,
      shouldProgress: false,
    };
  }

  // 4) Double Progression unlocked: Every completed set hit >= maxRep AND avg RPE <= 8.5
  if (minRepsHit >= maxRep && avgRpe <= 8.5) {
    const nextUp = stepAvailableWeight(lastWeight, ex.stationId, 1);
    if (nextUp > lastWeight) {
      const jumpKg = Number((nextUp - lastWeight).toFixed(1));
      const jumpPct = lastWeight > 0 ? Math.round((jumpKg / lastWeight) * 100) : 0;
      const largeJumpWarning =
        jumpPct >= 20
          ? `Large +${jumpKg} kg (${jumpPct}%) equipment jump — start conservatively at ${minRep} reps or confirm stability on Set 1.`
          : undefined;
      return {
        exerciseId,
        nextWeightKg: nextUp,
        nextRepRange: ex.repRange,
        nextRepTarget: `${minRep}–${maxRep} reps`,
        verdict: 'Ready to Progress ↑',
        progressionNote: `Double Progression ↑: Hit ${maxRep}+ reps across all ${validSets.length} sets @ RPE ${avgRpe.toFixed(
          1
        )} → +${jumpKg} kg to ${nextUp} kg`,
        loadingCue: formatRiversailsLoadingCue(nextUp, ex.stationId, ex.isPerHand),
        largeJumpWarning,
        shouldProgress: true,
      };
    }

    return {
      exerciseId,
      nextWeightKg: lastWeight,
      nextRepRange: [minRep + 2, maxRep + 2],
      nextRepTarget: `${minRep + 2}–${maxRep + 2} reps`,
      verdict: 'Ready to Progress ↑',
      progressionNote: `At max station weight (${lastWeight} kg) → progress reps to ${maxRep + 2} with a controlled 3s eccentric.`,
      loadingCue: formatRiversailsLoadingCue(lastWeight, ex.stationId, ex.isPerHand),
      shouldProgress: true,
    };
  }

  // 5) Hold current weight & chase +1 rep toward rep ceiling
  const nextRepGoal = Math.min(maxRep, Math.max(minRep, Math.round(avgRepsHit) + 1));
  const isSpotOn = avgRepsHit >= minRep && avgRpe >= 7.5 && avgRpe <= 8.8;
  return {
    exerciseId,
    nextWeightKg: lastWeight,
    nextRepRange: ex.repRange,
    nextRepTarget: `${nextRepGoal} reps`,
    verdict: isSpotOn ? 'Spot On' : 'Solid Build',
    progressionNote: `Hold ${lastWeight} kg & aim for ${nextRepGoal} reps (last avg: ${avgRepsHit.toFixed(
      1
    )} reps @ RPE ${avgRpe.toFixed(1)})`,
    loadingCue: formatRiversailsLoadingCue(lastWeight, ex.stationId, ex.isPerHand),
    shouldProgress: false,
  };
}

/**
 * Computes next-session target weight & rep range using the shared evaluateExerciseNextTarget engine.
 */
export function computeDoubleProgressionTarget(
  exerciseId: string,
  logs: LoggedSet[]
): {
  targetWeightKg: number;
  repRange: [number, number];
  progressionNote: string;
  requiresCalibration: boolean;
  largeJumpWarning?: string;
} {
  const ex = EXERCISE_MAP[exerciseId];
  if (!ex) {
    return {
      targetWeightKg: 0,
      repRange: [8, 12],
      progressionNote: 'Baseline prescription',
      requiresCalibration: true,
    };
  }

  const history = logs
    .filter((l) => !l.deleted && l.exerciseId === exerciseId)
    .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));

  if (history.length === 0) {
    const decision = evaluateExerciseNextTarget(exerciseId, [], ex.defaultSets);
    return {
      targetWeightKg: decision.nextWeightKg,
      repRange: decision.nextRepRange,
      progressionNote: decision.progressionNote,
      requiresCalibration: true,
    };
  }

  const lastSessionId = history[0].sessionId;
  const lastSessionSets = history.filter((l) => l.sessionId === lastSessionId);
  const decision = evaluateExerciseNextTarget(exerciseId, lastSessionSets, ex.defaultSets);

  return {
    targetWeightKg: decision.nextWeightKg,
    repRange: decision.nextRepRange,
    progressionNote: decision.progressionNote,
    requiresCalibration: false,
    largeJumpWarning: decision.largeJumpWarning,
  };
}

export interface BuildPlanOptions {
  swaps?: Record<
    string,
    {
      toExerciseId: string;
      customWeightKg?: number;
      customSets?: number;
      customRepRange?: [number, number];
      customTempo?: string;
      reason?: string;
      requiresCalibration?: boolean;
    }
  >;
  removedSlots?: Record<string, boolean>;
  sessionDurationMinutes?: SessionDurationMinutes;
  readinessFeel?: ReadinessFeel;
  profile?: UserTrainingProfile;
}

/**
 * Generates the daily planned workout with unique slotIds, duration scaling, and fatigue/readiness adaptation.
 */
export function buildDailyWorkoutPlan(
  split: SplitType,
  externalGymMode: boolean,
  logs: LoggedSet[],
  options: BuildPlanOptions = {}
): PlannedExercise[] {
  const def = SPLIT_DEFINITIONS[split];
  const fullIds = externalGymMode ? def.externalTemplate : def.riversailsTemplate;

  const duration: SessionDurationMinutes =
    options.sessionDurationMinutes ?? options.profile?.sessionDurationMinutes ?? 50;
  const readiness: ReadinessFeel = options.readinessFeel ?? 'normal';
  const experience = options.profile?.experience ?? 'intermediate';

  // Trim exercise list cleanly for shorter sessions (supports custom durations too)
  let selectedIds = [...fullIds];
  if (duration <= 25) {
    selectedIds = fullIds.slice(0, Math.min(3, fullIds.length));
  } else if (duration <= 40) {
    selectedIds = fullIds.slice(0, Math.min(4, fullIds.length));
  }

  const built = selectedIds
    .map((origId, idx) => {
      const slotId = `slot_${idx}_${origId}`;
      const swap = options.swaps?.[slotId] ?? options.swaps?.[origId];
      const activeId =
        swap?.toExerciseId && EXERCISE_MAP[swap.toExerciseId] ? swap.toExerciseId : origId;
      const ex = EXERCISE_MAP[activeId];
      if (!ex) return null;

      const prog = computeDoubleProgressionTarget(activeId, logs);
      const targetWeightKg =
        swap?.customWeightKg !== undefined
          ? Math.max(0, swap.customWeightKg)
          : prog.targetWeightKg;

      let sets = ex.defaultSets;
      if (duration <= 25) {
        sets = Math.min(3, sets);
      } else if (duration <= 40 && idx >= 2) {
        sets = Math.max(2, sets - 1);
      } else if (duration >= 60 && idx === 0 && readiness === 'fresh') {
        sets = Math.min(5, sets + 1);
      }

      if (experience === 'beginner' && sets > 3) {
        sets = 3;
      }

      if (readiness === 'tired') {
        sets = Math.max(2, sets - 1);
      }

      // Explicit user-edited set count always overrides default scaling
      if (
        typeof swap?.customSets === 'number' &&
        Number.isFinite(swap.customSets) &&
        swap.customSets >= 1 &&
        swap.customSets <= 8
      ) {
        sets = Math.round(swap.customSets);
      }

      const notes: string[] = [];
      if (swap?.reason) {
        notes.push(`Swapped: ${swap.reason}`);
      } else {
        notes.push(prog.progressionNote);
      }
      if (readiness === 'tired') {
        notes.push('Volume trimmed for tired check-in');
      }

      const plan: PlannedExercise = {
        slotId,
        exerciseId: activeId,
        targetWeightKg,
        sets,
        repRange: swap?.customRepRange ?? prog.repRange,
        restSeconds: ex.defaultRestSeconds,
        tempo: swap?.customTempo ?? ex.tempo,
        progressionNote: notes.join(' · '),
        swappedFromId: swap && swap.toExerciseId !== origId ? origId : undefined,
        aiSwapReason: swap?.reason,
        requiresCalibration: swap?.requiresCalibration ?? prog.requiresCalibration,
        largeJumpWarning: prog.largeJumpWarning,
      };
      return plan;
    })
    .filter((x): x is PlannedExercise => x !== null);

  if (!options.removedSlots) return built;
  const filtered = built.filter((p) => !options.removedSlots?.[p.slotId]);
  return filtered.length > 0 ? filtered : built;
}

/**
 * Recalculates rep range & tempo when a desired dumbbell or plate weight is occupied on the gym floor.
 */
export function recalculateForOccupiedWeight(
  prescribedWeightKg: number,
  availableWeightKg: number,
  baseRepRange: [number, number]
): {
  newRepRange: [number, number];
  newTempo: string;
  explanation: string;
} {
  if (availableWeightKg === prescribedWeightKg || prescribedWeightKg <= 0) {
    return {
      newRepRange: baseRepRange,
      newTempo: '3-1-1-0',
      explanation: 'Matches prescribed load cleanly.',
    };
  }

  const ratio = availableWeightKg / prescribedWeightKg;
  if (ratio < 1) {
    const repBoost = Math.min(8, Math.max(2, Math.round((1 - ratio) * 20)));
    return {
      newRepRange: [baseRepRange[0] + repBoost, baseRepRange[1] + repBoost],
      newTempo: '4-1-1-1',
      explanation: `Lighter load (${availableWeightKg} kg vs ${prescribedWeightKg} kg): added +${repBoost} reps and a slow 4s eccentric + 1s pause to match hypertrophy stimulus.`,
    };
  }

  const repDrop = Math.min(4, Math.max(1, Math.round((ratio - 1) * 16)));
  return {
    newRepRange: [Math.max(5, baseRepRange[0] - repDrop), Math.max(7, baseRepRange[1] - repDrop)],
    newTempo: '3-0-1-0',
    explanation: `Heavier load (${availableWeightKg} kg vs ${prescribedWeightKg} kg): trimmed target reps by -${repDrop} to stay at RPE 8–8.5 safely.`,
  };
}

/**
 * Generates 2 practical warm-up ramp sets rounded to exact Riversails available increments.
 */
export function computeWarmupRamp(
  workingWeightKg: number,
  stationId: Parameters<typeof roundToAvailableWeight>[1]
): Array<{ label: string; weightKg: number; reps: number }> {
  if (workingWeightKg <= 10) return [];
  const w1 = roundToAvailableWeight(workingWeightKg * 0.5, stationId, 'down');
  const w2 = roundToAvailableWeight(workingWeightKg * 0.75, stationId, 'nearest');
  const ramp: Array<{ label: string; weightKg: number; reps: number }> = [];
  if (w1 > 0 && w1 < workingWeightKg) {
    ramp.push({ label: 'Warm-up 1', weightKg: w1, reps: 8 });
  }
  if (w2 > w1 && w2 < workingWeightKg) {
    ramp.push({ label: 'Warm-up 2', weightKg: w2, reps: 4 });
  }
  return ramp;
}

/**
 * Generates isolated demo history (ONLY rendered in Demo Mode; never synced or merged with real history).
 */
export function generateSampleHistoryLogs(): LoggedSet[] {
  const now = Date.now();
  const h = (hoursAgo: number) => new Date(now - hoursAgo * 3600 * 1000).toISOString();

  const entries: Array<{
    hoursAgo: number;
    sessionId: string;
    split: SplitType;
    exerciseId: string;
    stationName: string;
    sets: Array<{ kg: number; reps: number; rpe: number; notes?: string }>;
  }> = [
    {
      hoursAgo: 24 * 12,
      sessionId: 'demo_push_w1',
      split: 'push',
      exerciseId: 'smith-incline-bench-press',
      stationName: 'BH Smith Machine',
      sets: [
        { kg: 45, reps: 10, rpe: 8 },
        { kg: 45, reps: 10, rpe: 8 },
        { kg: 45, reps: 10, rpe: 8.5 },
        { kg: 45, reps: 10, rpe: 8.5, notes: 'Clean 3s eccentric — ready for +5 kg' },
      ],
    },
    {
      hoursAgo: 24 * 12,
      sessionId: 'demo_push_w1',
      split: 'push',
      exerciseId: 'life-fitness-chest-press',
      stationName: 'Life Fitness Press',
      sets: [
        { kg: 41, reps: 11, rpe: 8 },
        { kg: 41, reps: 10, rpe: 8.5 },
        { kg: 41, reps: 10, rpe: 8.5 },
      ],
    },
    {
      hoursAgo: 24 * 12,
      sessionId: 'demo_push_w1',
      split: 'push',
      exerciseId: 'db-seated-shoulder-press',
      stationName: 'Dumbbells & Benches',
      sets: [
        { kg: 14, reps: 12, rpe: 8 },
        { kg: 14, reps: 12, rpe: 8 },
        { kg: 14, reps: 12, rpe: 8.5, notes: 'Easy 12s — ready for 16 kg' },
      ],
    },
    {
      hoursAgo: 44,
      sessionId: 'demo_pull_recent',
      split: 'pull',
      exerciseId: 'life-fitness-lat-pulldown',
      stationName: 'Life Fitness Lat/Row',
      sets: [
        { kg: 47.5, reps: 11, rpe: 8 },
        { kg: 47.5, reps: 10, rpe: 8.5 },
        { kg: 47.5, reps: 10, rpe: 8.5 },
        { kg: 47.5, reps: 9, rpe: 9 },
      ],
    },
    {
      hoursAgo: 44,
      sessionId: 'demo_pull_recent',
      split: 'pull',
      exerciseId: 'life-fitness-seated-row',
      stationName: 'Life Fitness Lat/Row',
      sets: [
        { kg: 47.5, reps: 12, rpe: 8 },
        { kg: 47.5, reps: 12, rpe: 8.5 },
        { kg: 47.5, reps: 11, rpe: 8.5 },
      ],
    },
    {
      hoursAgo: 44,
      sessionId: 'demo_pull_recent',
      split: 'pull',
      exerciseId: 'cable-biceps-curl',
      stationName: 'BH Dual Cables',
      sets: [
        { kg: 15, reps: 14, rpe: 8 },
        { kg: 15, reps: 13, rpe: 8.5 },
        { kg: 15, reps: 12, rpe: 9 },
      ],
    },
    {
      hoursAgo: 22,
      sessionId: 'demo_legs_recent',
      split: 'legs',
      exerciseId: 'smith-squat',
      stationName: 'BH Smith Machine',
      sets: [
        { kg: 60, reps: 9, rpe: 8.5 },
        { kg: 60, reps: 9, rpe: 8.5 },
        { kg: 60, reps: 8, rpe: 9 },
        { kg: 60, reps: 8, rpe: 9, notes: 'Deep quad depth, solid brace' },
      ],
    },
    {
      hoursAgo: 22,
      sessionId: 'demo_legs_recent',
      split: 'legs',
      exerciseId: 'smith-rdl',
      stationName: 'BH Smith Machine',
      sets: [
        { kg: 60, reps: 10, rpe: 8 },
        { kg: 60, reps: 10, rpe: 8.5 },
        { kg: 60, reps: 10, rpe: 8.5 },
      ],
    },
    {
      hoursAgo: 22,
      sessionId: 'demo_legs_recent',
      split: 'legs',
      exerciseId: 'life-fitness-leg-extension',
      stationName: 'Life Fitness Legs',
      sets: [
        { kg: 41, reps: 14, rpe: 8.5 },
        { kg: 41, reps: 13, rpe: 9 },
        { kg: 41, reps: 12, rpe: 9.5 },
      ],
    },
  ];

  const logs: LoggedSet[] = [];
  let counter = 1;
  for (const block of entries) {
    const ex = EXERCISE_MAP[block.exerciseId];
    if (!ex) continue;
    block.sets.forEach((s, idx) => {
      logs.push({
        id: `demo_set_${counter++}`,
        revision: 1,
        timestamp: h(block.hoursAgo),
        sessionId: block.sessionId,
        split: block.split,
        exerciseId: ex.id,
        exerciseName: ex.name,
        stationName: block.stationName,
        setNumber: idx + 1,
        prescribedWeightKg: s.kg,
        targetWeightKg: s.kg,
        actualWeightKg: s.kg,
        targetReps: ex.repRange[0],
        actualReps: s.reps,
        rpe: s.rpe,
        safetyFlag: 'clean',
        isCardio: ex.isCardio,
        isBodyweight: ex.isBodyweight,
        isPerHand: ex.isPerHand,
        notes: s.notes ?? '',
        synced: true,
      });
    });
  }
  return logs;
}

/**
 * Translates any target weight (kg) into exact physical Riversails loading instructions.
 */
export function formatRiversailsLoadingCue(
  weightKg: number,
  stationId: StationId,
  isPerHand?: boolean
): string {
  if (weightKg <= 0) return 'Bodyweight (0 kg added)';

  if (stationId === 'bh-smith-machine' || stationId === 'ext-barbell-rack') {
    const barKg = stationId === 'bh-smith-machine' ? 15 : 20;
    const perSide = Math.max(0, (weightKg - barKg) / 2);
    if (perSide === 0) return `Empty ${barKg} kg bar (no plates)`;
    const plateDenoms =
      stationId === 'bh-smith-machine' ? [20, 10, 5, 2.5] : [20, 15, 10, 5, 2.5, 1.25];
    let rem = Math.round(perSide * 100) / 100;
    const plates: number[] = [];
    for (const p of plateDenoms) {
      while (rem >= p - 0.01) {
        plates.push(p);
        rem = Math.round((rem - p) * 100) / 100;
      }
    }
    const plateStr =
      plates.length > 0 ? plates.map((p) => `${p}`).join(' + ') + ' kg' : `${perSide} kg`;
    return `${barKg} kg bar + ${perSide} kg/side (${plateStr} each side)`;
  }

  if (
    stationId === 'life-fitness-multipress' ||
    stationId === 'life-fitness-lat-row' ||
    stationId === 'life-fitness-leg-ext-curl'
  ) {
    let bestIdx = 0;
    let bestDiff = Infinity;
    LIFE_FITNESS_STACK_KG.forEach((kg, idx) => {
      const diff = Math.abs(kg - weightKg);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestIdx = idx;
      }
    });
    const lbs = (bestIdx + 1) * 15;
    return `Life Fitness stack pin at ${lbs} lb (~${LIFE_FITNESS_STACK_KG[bestIdx]} kg)`;
  }

  if (stationId === 'dumbbells-benches') {
    const rackHint =
      weightKg <= 10
        ? 'Aspire 1–10 kg vertical tower'
        : weightKg >= 30
        ? 'Aspire 30 kg floor pair beside 3-tier rack'
        : 'Gymost 3-tier heavy rack';
    return `${weightKg} kg${isPerHand ? ' per hand' : ''} (${rackHint})`;
  }

  if (stationId === 'bh-dual-cable') {
    return `BH Dual-Cable stack set to ~${weightKg} kg effective${
      isPerHand ? ' per side' : ''
    } (2:1 pulley ratio)`;
  }

  return `${weightKg} kg on ${STATION_MAP[stationId]?.shortName ?? stationId}`;
}

export interface PreWorkoutBrief {
  headline: string;
  sessionObjective: string;
  readinessSummary: string;
  selectedSplitReadiness: number;
  synergistWatchouts: string[];
  warmupProtocol: string[];
  rpeAndWeightStrategy: string[];
  priorityHighlights: Array<{
    exerciseName: string;
    targetLine: string;
    loadingCue: string;
    why: string;
  }>;
}

/**
 * Generates a detailed, Riversails-specific Pre-Workout Coaching Brief for the SELECTED split.
 */
export function buildPreWorkoutCoachingBrief(
  split: SplitType,
  plannedExercises: PlannedExercise[],
  recoveryList: MuscleRecoveryStatus[],
  priorLogs: LoggedSet[],
  readinessFeel: ReadinessFeel = 'normal'
): PreWorkoutBrief {
  const def = SPLIT_DEFINITIONS[split];
  const rawReadiness = computeSplitReadiness(split, recoveryList);
  const selectedSplitReadiness =
    readinessFeel === 'tired'
      ? Math.max(0, rawReadiness - 12)
      : readinessFeel === 'fresh'
      ? Math.min(100, rawReadiness + 4)
      : rawReadiness;

  const fatiguedMuscles = recoveryList
    .filter((r) => r.recoveryPercent < 75)
    .sort((a, b) => a.recoveryPercent - b.recoveryPercent);

  const sessionObjective =
    selectedSplitReadiness >= 85
      ? 'Progressive Overload Window — Prime Strength & Hypertrophy'
      : selectedSplitReadiness >= 68
      ? 'Controlled Hypertrophy & Clean Tempo Execution'
      : 'Fatigue-Managed Technique & Trimmed Volume';

  const headline =
    selectedSplitReadiness >= 85
      ? `${def.shortLabel} estimated readiness is ~${selectedSplitReadiness}% — push for crisp overload today.`
      : `${def.shortLabel} estimated readiness is ~${selectedSplitReadiness}% — prioritize strict 3s eccentrics and leave 2+ reps in reserve.`;

  const activePrior = priorLogs.filter((l) => !l.deleted);
  const readinessSummary =
    activePrior.length === 0
      ? `First calibration session for ${def.shortLabel}. Start conservatively on Set 1 of every exercise to find your true RPE 7.5–8 working load, then let the live per-set coach dial in Sets 2–4.`
      : selectedSplitReadiness >= 85
      ? `Primary ${def.shortLabel.toLowerCase()} movers are well recovered over the last 72h. Put peak focus into Exercises 1–2, then lock in smooth tension on cables and isolations.`
      : `Target muscles carry residual fatigue (~${selectedSplitReadiness}% estimated readiness${
          readinessFeel === 'tired' ? ' + tired check-in' : ''
        }). Keep early working sets at RPE 7.5–8 and take full 2–2.5 min compound rests.`;

  const synergistWatchouts = fatiguedMuscles.slice(0, 3).map((m) => {
    const hrs = m.hoursSinceTrained !== null ? `${m.hoursSinceTrained}h ago` : 'recently';
    return `${m.label} at ~${m.recoveryPercent}% readiness (${m.recentSets72h} sets ${hrs}, ${m.hardSets7d} hard sets / 7d).`;
  });

  const warmupBySplit: Record<SplitType, string[]> = {
    push: [
      '3 min brisk walk on Gymost Treadmill (3% incline, 5.2 km/h) to raise core temperature.',
      '2×12 light external rotations + scapular slides on BH Cable Level 09 (2.5–5 kg) to warm rotator cuffs.',
      '2 progressive Warm-Up Ramp sets on Exercise #1 (50% × 8, 75% × 4) before Working Set 1.',
    ],
    pull: [
      '3 min easy rhythm on HSR Ultra Rower (or Gymost Elliptical) to warm lats, elbows, and mid-back.',
      '2×10 scapular depressions on the BH Pull-Up bar + 1×15 ultra-light Cable Face Pulls (5 kg).',
      '2 progressive Warm-Up Ramp sets on Life Fitness Lat Pulldown (50% × 8, 75% × 4).',
    ],
    legs: [
      '4 min easy 85 RPM spin on Gymost Upright Bike + 2 min hamstring/hip openers on Impulse Stretch Trainer.',
      '10 bodyweight squats with 2-second bottom pause + 10 glute bridges on a floor mat.',
      '2 progressive Warm-Up Ramp sets on Smith Squat (50% × 8, 75% × 4) checking foot placement.',
    ],
    upper: [
      '3 min Gymost Elliptical (with moving arms) to warm shoulders, elbows, and thoracic spine.',
      '1×12 light Cable External Rotations + 1×12 Cable Face Pulls (5 kg) on BH Dual-Cable.',
      '2 progressive Warm-Up Ramp sets on Exercise #1 before pushing working loads.',
    ],
    lower: [
      '4 min Gymost Upright Bike + 2 min posterior chain decompression on Impulse Stretch Trainer.',
      '10 bodyweight hip hinges + 8/side walking lunges to activate glutes and core bracing.',
      '2 progressive Warm-Up Ramp sets on Smith RDL checking neutral spine and hamstring tension.',
    ],
    full_body: [
      '4 min HSR Ultra Rower or Gymost Elliptical to warm upper and lower joints simultaneously.',
      '10 bodyweight squats + 10 arm circles + 10 hip hinges.',
      'Use 2 quick Warm-Up Ramp sets on your first lower and first upper compound lift.',
    ],
  };

  const rpeAndWeightStrategy = [
    'Set 1 (Gauge): Aim for Good effort (RPE 8 · 2 reps in reserve) using the exact plate/pin guide.',
    'Sets 2–3: If Set 1 felt Easy (RPE 7), tap the live Bump Up suggestion; if Max (RPE 10) or form slips, trim load or rest longer.',
    'Safety First: Tap the Pain / Form / Failed tag anytime — the coach immediately offers safer load or swap options.',
    'Rest Discipline: Take 120–150s on heavy Smith/DB compounds; keep cables/isolations tight at 60–75s.',
  ];

  const priorityHighlights = plannedExercises.slice(0, 3).map((plan) => {
    const ex = EXERCISE_MAP[plan.exerciseId];
    return {
      exerciseName: ex?.name ?? plan.exerciseId,
      targetLine: `${plan.sets} × ${plan.repRange[0]}–${plan.repRange[1]} @ ${plan.targetWeightKg} kg`,
      loadingCue: ex
        ? formatRiversailsLoadingCue(plan.targetWeightKg, ex.stationId, ex.isPerHand)
        : `${plan.targetWeightKg} kg`,
      why: plan.progressionNote,
    };
  });

  return {
    headline,
    sessionObjective,
    readinessSummary,
    selectedSplitReadiness,
    synergistWatchouts,
    warmupProtocol: warmupBySplit[split],
    rpeAndWeightStrategy,
    priorityHighlights,
  };
}

export interface PerSetTargetChip {
  setNumber: number;
  targetWeightKg: number;
  repRange: [number, number];
  targetRpe: string;
  role: string;
  completed: boolean;
  loggedSummary?: string;
}

export interface LiveNextSetGuidance {
  nextSetNumber: number;
  recommendedWeightKg: number;
  recommendedReps: number;
  targetRpe: string;
  actionType: 'calibrate' | 'step-up' | 'hold' | 'step-down' | 'safety-exit' | 'complete';
  badgeLabel: string;
  loadingCue: string;
  headline: string;
  detail: string;
  recommendedRestBonusSeconds?: number;
  safetyActions?: Array<'rest-extra' | 'swap' | 'end-exercise'>;
  largeJumpWarning?: string;
  setChips: PerSetTargetChip[];
}

/**
 * Safety-first per-set coaching guidance (Fixes P0-03).
 * Explicitly handles pain, failed/0-rep attempts, form breakdown, repeated missed targets,
 * minimum station loads (never showing "Sweet spot!" when no lighter increment exists),
 * and large equipment jumps (>=20%).
 */
export function computeSetWeightGuidance(
  exercise: Exercise,
  plan: PlannedExercise,
  loggedSets: LoggedSet[]
): LiveNextSetGuidance {
  const activeLogged = loggedSets.filter((s) => !s.deleted);
  const nextSetNumber = activeLogged.length + 1;
  const [minRep, maxRep] = plan.repRange;
  const targetRpeForSet = (n: number, total: number) => {
    if (n === 1) return '7.5–8';
    if (n >= total) return '8.5–9';
    return '8–8.5';
  };

  const setChips: PerSetTargetChip[] = Array.from({ length: plan.sets }, (_, i) => {
    const num = i + 1;
    const logged = activeLogged[i];
    const role = num === 1 ? 'Gauge' : num === plan.sets ? 'Top Effort' : 'Build';
    return {
      setNumber: num,
      targetWeightKg: logged ? logged.actualWeightKg : plan.targetWeightKg,
      repRange: plan.repRange,
      targetRpe: targetRpeForSet(num, plan.sets),
      role,
      completed: Boolean(logged),
      loggedSummary: logged
        ? `${logged.actualWeightKg}kg × ${logged.actualReps} @${logged.rpe}${
            logged.safetyFlag && logged.safetyFlag !== 'clean' ? ` (${logged.safetyFlag})` : ''
          }`
        : undefined,
    };
  });

  const baseLoading = formatRiversailsLoadingCue(
    plan.targetWeightKg,
    exercise.stationId,
    exercise.isPerHand
  );

  // Completed all prescribed sets
  if (activeLogged.length >= plan.sets) {
    const avgRpe = activeLogged.reduce((s, x) => s + x.rpe, 0) / Math.max(1, activeLogged.length);
    const hadSafetyFlag = activeLogged.some(
      (s) => s.safetyFlag && s.safetyFlag !== 'clean'
    );
    return {
      nextSetNumber,
      recommendedWeightKg: activeLogged[activeLogged.length - 1]?.actualWeightKg ?? plan.targetWeightKg,
      recommendedReps: minRep,
      targetRpe: 'Done',
      actionType: 'complete',
      badgeLabel: 'All Sets Complete',
      loadingCue: baseLoading,
      headline: `Completed ${activeLogged.length}/${plan.sets} sets (avg RPE ${avgRpe.toFixed(1)})`,
      detail: hadSafetyFlag
        ? 'Safety note logged — take an extra recovery minute before starting your next exercise.'
        : avgRpe <= 8.5
        ? 'Strong execution! Move smoothly to the next station — double progression is tracking this.'
        : 'High effort logged — take an extra 60s before starting your next exercise.',
      setChips,
    };
  }

  // Before Set 1: Calibration & Starting Weight Selection Guide
  if (activeLogged.length === 0) {
    const stepUp = stepAvailableWeight(plan.targetWeightKg, exercise.stationId, 1);
    const stepDown = stepAvailableWeight(plan.targetWeightKg, exercise.stationId, -1);

    if (exercise.isBodyweight || exercise.isCardio) {
      return {
        nextSetNumber: 1,
        recommendedWeightKg: plan.targetWeightKg,
        recommendedReps: minRep,
        targetRpe: '7.5–8',
        actionType: 'calibrate',
        badgeLabel: 'Set 1 Setup Guide',
        loadingCue: baseLoading,
        headline: exercise.isCardio
          ? `Start at Level/Incline ${plan.targetWeightKg} for ${minRep}–${maxRep} min`
          : `Start Set 1 cleanly at ${
              plan.targetWeightKg > 0 ? `BW + ${plan.targetWeightKg} kg` : 'Bodyweight'
            }`,
        detail: exercise.isCardio
          ? 'Keep steady nasal/conversational Zone-2 effort without leaning on handrails.'
          : 'Own a crisp 3-second eccentric and full range of motion; log reps & effort so Set 2 adapts.',
        setChips,
      };
    }

    return {
      nextSetNumber: 1,
      recommendedWeightKg: plan.targetWeightKg,
      recommendedReps: minRep,
      targetRpe: '7.5–8',
      actionType: 'calibrate',
      badgeLabel: plan.requiresCalibration ? 'Set 1 Calibration' : 'Set 1 Weight Target',
      loadingCue: baseLoading,
      headline: `Load ${plan.targetWeightKg} kg${exercise.isPerHand ? '/hand' : ''} — aim for ${minRep}–${maxRep} reps @ RPE 7.5–8`,
      detail: `Leave 2–3 reps in reserve on Set 1. If Easy (RPE 7), we can step to ${stepUp} kg; if Max (RPE 10) or below ${minRep} reps, we'll adjust down${
        stepDown < plan.targetWeightKg ? ` to ${stepDown} kg` : ' or swap to a lighter station'
      }.`,
      largeJumpWarning: plan.largeJumpWarning,
      setChips,
    };
  }

  // Dynamic Live Guidance for Sets 2+ based on ALL logged sets & latest set
  const prev = activeLogged[activeLogged.length - 1];
  const nextTargetRpe = targetRpeForSet(nextSetNumber, plan.sets);
  const stepUp = stepAvailableWeight(prev.actualWeightKg, exercise.stationId, 1);
  const stepDown = stepAvailableWeight(prev.actualWeightKg, exercise.stationId, -1);
  const hasLighterIncrement = stepDown < prev.actualWeightKg;
  const missedCount = activeLogged.filter(
    (s) => s.actualReps < minRep || s.rpe >= 9.5 || s.safetyFlag === 'failed'
  ).length;

  // SAFETY OVERRIDE 1: Pain or joint discomfort
  if (prev.safetyFlag === 'pain') {
    return {
      nextSetNumber,
      recommendedWeightKg: hasLighterIncrement ? stepDown : prev.actualWeightKg,
      recommendedReps: minRep,
      targetRpe: 'Stop / Swap',
      actionType: 'safety-exit',
      badgeLabel: 'Safety Stop · Pain Flagged',
      loadingCue: 'Do not push through sharp or joint pain.',
      headline: 'Pain or discomfort reported — switch exercise or end this station',
      detail:
        'Never grind through joint discomfort. Tap Swap Exercise for a joint-friendly cable/dumbbell alternative, or End Exercise early for today.',
      safetyActions: ['swap', 'end-exercise'],
      setChips,
    };
  }

  // SAFETY OVERRIDE 2: Failed attempt or 0 reps
  if (prev.actualReps === 0 || prev.safetyFlag === 'failed') {
    if (!hasLighterIncrement || missedCount >= 2 || exercise.isBodyweight) {
      return {
        nextSetNumber,
        recommendedWeightKg: prev.actualWeightKg,
        recommendedReps: minRep,
        targetRpe: 'Swap / End',
        actionType: 'safety-exit',
        badgeLabel: 'Safety Override · Failed Set',
        loadingCue: formatRiversailsLoadingCue(prev.actualWeightKg, exercise.stationId, exercise.isPerHand),
        headline: !hasLighterIncrement
          ? `Failed rep at minimum station load (${prev.actualWeightKg} kg) — switch or stop`
          : `Failed rep on Set ${prev.setNumber} — avoid grinding further fatigue`,
        detail:
          'Take an extra +60s rest if continuing, swap to a lighter dumbbell/cable movement, or end this exercise cleanly.',
        recommendedRestBonusSeconds: 60,
        safetyActions: ['rest-extra', 'swap', 'end-exercise'],
        setChips,
      };
    }

    const downCue = formatRiversailsLoadingCue(stepDown, exercise.stationId, exercise.isPerHand);
    return {
      nextSetNumber,
      recommendedWeightKg: stepDown,
      recommendedReps: minRep,
      targetRpe: '7.5–8',
      actionType: 'step-down',
      badgeLabel: `Safety Drop ↓ (${stepDown} kg)`,
      loadingCue: downCue,
      headline: `Failed rep on Set ${prev.setNumber} → Drop to ${stepDown} kg & rest +60s`,
      detail: `Lower the load to ${stepDown} kg and take +60s extra rest — or swap/end this exercise if CNS fatigue is high.`,
      recommendedRestBonusSeconds: 60,
      safetyActions: ['rest-extra', 'swap', 'end-exercise'],
      setChips: setChips.map((c) =>
        c.setNumber >= nextSetNumber ? { ...c, targetWeightKg: stepDown } : c
      ),
    };
  }

  // SAFETY OVERRIDE 3: Technique / form breakdown
  if (prev.safetyFlag === 'form_breakdown') {
    if (!hasLighterIncrement || missedCount >= 2 || exercise.isBodyweight) {
      return {
        nextSetNumber,
        recommendedWeightKg: prev.actualWeightKg,
        recommendedReps: minRep,
        targetRpe: 'Reset / Swap',
        actionType: 'safety-exit',
        badgeLabel: 'Form Guard · Minimum Load',
        loadingCue: formatRiversailsLoadingCue(prev.actualWeightKg, exercise.stationId, exercise.isPerHand),
        headline: `Form broke down at ${prev.actualWeightKg} kg — rest +60s, swap, or end`,
        detail:
          'No lighter increment is available here (or fatigue is accumulating). Protect your joints by resting longer, switching to a lighter variation, or ending the exercise.',
        recommendedRestBonusSeconds: 60,
        safetyActions: ['rest-extra', 'swap', 'end-exercise'],
        setChips,
      };
    }
    const downCue = formatRiversailsLoadingCue(stepDown, exercise.stationId, exercise.isPerHand);
    return {
      nextSetNumber,
      recommendedWeightKg: stepDown,
      recommendedReps: minRep,
      targetRpe: '7.5–8',
      actionType: 'step-down',
      badgeLabel: `Form Guard ↓ (${stepDown} kg)`,
      loadingCue: downCue,
      headline: `Technique breakdown noted → Trim to ${stepDown} kg for Set ${nextSetNumber}`,
      detail: `Stepping down to ${stepDown} kg with +30s rest restores crisp joint alignment and full range of motion.`,
      recommendedRestBonusSeconds: 30,
      safetyActions: ['rest-extra', 'swap', 'end-exercise'],
      setChips: setChips.map((c) =>
        c.setNumber >= nextSetNumber ? { ...c, targetWeightKg: stepDown } : c
      ),
    };
  }

  // SAFETY OVERRIDE 4: Max effort (RPE >= 9.5) OR missed minimum rep target (fixes 15 kg x 4 @ RPE 10!)
  if (!exercise.isCardio && (prev.rpe >= 9.5 || prev.actualReps < minRep)) {
    if (!hasLighterIncrement || exercise.isBodyweight || missedCount >= 2) {
      return {
        nextSetNumber,
        recommendedWeightKg: hasLighterIncrement ? stepDown : prev.actualWeightKg,
        recommendedReps: Math.max(1, prev.actualReps),
        targetRpe: 'Caution',
        actionType: 'safety-exit',
        badgeLabel: !hasLighterIncrement
          ? 'At Min Load · Safety Guard'
          : 'Repeated Miss · Fatigue Guard',
        loadingCue: formatRiversailsLoadingCue(
          hasLighterIncrement ? stepDown : prev.actualWeightKg,
          exercise.stationId,
          exercise.isPerHand
        ),
        headline: !hasLighterIncrement
          ? `Missed target at minimum load (${prev.actualWeightKg} kg × ${prev.actualReps} @ RPE ${prev.rpe}) — swap or end`
          : `Missed target ${missedCount}× (${prev.actualReps} reps @ RPE ${prev.rpe}) — rest +60s, swap, or end`,
        detail: !hasLighterIncrement
          ? `There is no lighter weight on this station than ${prev.actualWeightKg} kg. Switch to a lighter dumbbell/cable alternative, take +60s rest, or end this exercise safely.`
          : `Multiple hard/short sets indicate local fatigue. Take +60s extra rest, switch to a lighter option, or wrap this movement early.`,
        recommendedRestBonusSeconds: 60,
        safetyActions: ['rest-extra', 'swap', 'end-exercise'],
        setChips,
      };
    }

    const downCue = formatRiversailsLoadingCue(stepDown, exercise.stationId, exercise.isPerHand);
    return {
      nextSetNumber,
      recommendedWeightKg: stepDown,
      recommendedReps: Math.min(maxRep, minRep + 1),
      targetRpe: nextTargetRpe,
      actionType: 'step-down',
      badgeLabel: `Set ${nextSetNumber}: Trim Load ↓`,
      loadingCue: downCue,
      headline: `High fatigue on Set ${prev.setNumber} (${prev.actualReps} reps @ RPE ${prev.rpe}) → Drop to ${stepDown} kg`,
      detail: `Stepping down 1 Riversails increment to ${stepDown} kg + 30s extra rest puts you back into the ${minRep}–${maxRep} hypertrophy sweet spot.`,
      recommendedRestBonusSeconds: 30,
      safetyActions: ['rest-extra', 'swap'],
      setChips: setChips.map((c) =>
        c.setNumber >= nextSetNumber ? { ...c, targetWeightKg: stepDown } : c
      ),
    };
  }

  // Case 5: Previous set was too light (RPE <= 7.0 AND hit near ceiling) -> Step UP (with large-jump check)
  if (
    !exercise.isBodyweight &&
    !exercise.isCardio &&
    prev.rpe <= 7.0 &&
    prev.actualReps >= maxRep - 1 &&
    stepUp > prev.actualWeightKg
  ) {
    const upCue = formatRiversailsLoadingCue(stepUp, exercise.stationId, exercise.isPerHand);
    const jumpKg = Number((stepUp - prev.actualWeightKg).toFixed(1));
    const jumpPct =
      prev.actualWeightKg > 0 ? Math.round((jumpKg / prev.actualWeightKg) * 100) : 0;
    const isLargeJump = jumpPct >= 20;

    return {
      nextSetNumber,
      recommendedWeightKg: stepUp,
      recommendedReps: minRep,
      targetRpe: nextTargetRpe,
      actionType: 'step-up',
      badgeLabel: isLargeJump
        ? `Set ${nextSetNumber}: Large Jump (+${jumpKg} kg)`
        : `Set ${nextSetNumber}: Bump Up ↑`,
      loadingCue: upCue,
      headline: `Set ${prev.setNumber} felt Easy (RPE ${prev.rpe}) → Step UP to ${stepUp} kg`,
      detail: isLargeJump
        ? `Next available increment is +${jumpKg} kg (+${jumpPct}%). Only jump if shoulders/core feel rock-solid — otherwise hold ${prev.actualWeightKg} kg with a slow 4s eccentric.`
        : `You had 3+ reps left in reserve at ${prev.actualWeightKg} kg × ${prev.actualReps}. Move up 1 Riversails increment to ${stepUp} kg for ${minRep}–${maxRep} crisp reps.`,
      largeJumpWarning: isLargeJump
        ? `Large +${jumpKg} kg (+${jumpPct}%) equipment jump — confirm stability or hold ${prev.actualWeightKg} kg.`
        : undefined,
      setChips: setChips.map((c) =>
        c.setNumber >= nextSetNumber ? { ...c, targetWeightKg: stepUp } : c
      ),
    };
  }

  // Case 6: Previous set hit RPE 9.0 before final set -> Hold with actual +30s extra rest!
  if (prev.rpe >= 9.0 && nextSetNumber < plan.sets) {
    const holdCue = formatRiversailsLoadingCue(prev.actualWeightKg, exercise.stationId, exercise.isPerHand);
    return {
      nextSetNumber,
      recommendedWeightKg: prev.actualWeightKg,
      recommendedReps: Math.max(minRep, prev.actualReps - 1),
      targetRpe: nextTargetRpe,
      actionType: 'hold',
      badgeLabel: `Set ${nextSetNumber}: Hold + 30s Rest`,
      loadingCue: holdCue,
      headline: `Hold ${prev.actualWeightKg} kg — take +30s extra rest before Set ${nextSetNumber}`,
      detail: `Set ${prev.setNumber} hit Hard effort (RPE ${prev.rpe}). Keep ${prev.actualWeightKg} kg if you can hit at least ${minRep} clean reps; otherwise trim${
        hasLighterIncrement ? ` to ${stepDown} kg` : ' reps slightly'
      }.`,
      recommendedRestBonusSeconds: 30,
      setChips,
    };
  }

  // Case 7: Sweet spot (RPE 7.5–8.5 and hit at least minRep cleanly) -> Hold & match!
  const holdCue = formatRiversailsLoadingCue(prev.actualWeightKg, exercise.stationId, exercise.isPerHand);
  const nextRepGoal = Math.min(maxRep, Math.max(minRep, prev.actualReps));
  return {
    nextSetNumber,
    recommendedWeightKg: prev.actualWeightKg,
    recommendedReps: nextRepGoal,
    targetRpe: nextTargetRpe,
    actionType: 'hold',
    badgeLabel: `Set ${nextSetNumber}: Locked In ✓`,
    loadingCue: holdCue,
    headline: `Sweet spot! Hold ${prev.actualWeightKg} kg for ${nextRepGoal} reps @ RPE ${nextTargetRpe}`,
    detail:
      nextSetNumber === plan.sets
        ? `Final working set: keep ${prev.actualWeightKg} kg, control the eccentric, and finish cleanly at RPE 8.5–9 (1–2 reps in reserve).`
        : `Set ${prev.setNumber} landed right in the optimal hypertrophy zone (RPE ${prev.rpe}). Keep ${prev.actualWeightKg} kg and match ${nextRepGoal} crisp reps.`,
    setChips,
  };
}
