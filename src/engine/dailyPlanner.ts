import {
  roundToAvailableWeight,
  stepAvailableWeight,
} from '../data/equipmentInventory';
import { EXERCISE_MAP, MUSCLE_LABELS } from '../data/exercises';
import type {
  LoggedSet,
  MuscleGroup,
  MuscleRecoveryStatus,
  PlannedExercise,
  SplitType,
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
    estimatedMinutes: 55,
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
    estimatedMinutes: 55,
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
    estimatedMinutes: 60,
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
    estimatedMinutes: 60,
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
    estimatedMinutes: 55,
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
 * Computes rolling 72-hour fatigue and recovery % for every major muscle group.
 */
export function calculateMuscleRecovery72h(
  logs: LoggedSet[],
  nowMs: number = Date.now()
): MuscleRecoveryStatus[] {
  const windowMs = 72 * 60 * 60 * 1000;
  const recentLogs = logs.filter((l) => {
    const t = Date.parse(l.timestamp);
    return !Number.isNaN(t) && nowMs - t >= 0 && nowMs - t <= windowMs;
  });

  return TRACKED_MUSCLES.map((muscle) => {
    let weightedFatigue = 0;
    let recentSets72h = 0;
    let minHours: number | null = null;

    for (const log of recentLogs) {
      const ex = EXERCISE_MAP[log.exerciseId];
      if (!ex) continue;
      const isPrimary = ex.primaryMuscles.includes(muscle);
      const isSecondary = ex.secondaryMuscles.includes(muscle);
      if (!isPrimary && !isSecondary) continue;

      const hoursAgo = Math.max(0, (nowMs - Date.parse(log.timestamp)) / (1000 * 60 * 60));
      const decay = Math.max(0, 1 - hoursAgo / 72); // linear recovery over 72h
      const rpeFactor = 0.65 + Math.max(0, (log.rpe - 6) * 0.14); // RPE 6->0.65, RPE 8->0.93, RPE 10->1.21
      const contribution = (isPrimary ? 18 : 7.5) * decay * rpeFactor;

      weightedFatigue += contribution;
      if (isPrimary) {
        recentSets72h += 1;
        minHours = minHours === null ? hoursAgo : Math.min(minHours, hoursAgo);
      } else if (minHours === null) {
        minHours = hoursAgo;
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
    };
  });
}

/**
 * Recommends today's best split using 72h recovery scores + recent split rotation.
 */
export function recommendTodaysSplit(logs: LoggedSet[], nowMs: number = Date.now()): {
  split: SplitType;
  reason: string;
  avgRecovery: number;
} {
  if (logs.length === 0) {
    return {
      split: 'push',
      reason: 'Fresh start — Day 1 (Push) is primed with 100% upper-body readiness & visual guides ready.',
      avgRecovery: 100,
    };
  }

  const recoveryList = calculateMuscleRecovery72h(logs, nowMs);
  const recoveryMap = new Map(recoveryList.map((r) => [r.muscle, r.recoveryPercent]));

  // Find last trained split
  const sorted = [...logs].sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));
  const lastSplit = sorted[0]?.split;

  const coreSplits: SplitType[] = ['push', 'pull', 'legs'];
  let bestSplit: SplitType = 'push';
  let bestScore = -1;
  let bestAvgRecovery = 100;

  for (const s of coreSplits) {
    const def = SPLIT_DEFINITIONS[s];
    const recoveries = def.targetMuscles.map((m) => recoveryMap.get(m) ?? 100);
    const avg = recoveries.reduce((a, b) => a + b, 0) / recoveries.length;
    // Slight tie-breaker penalty if it's the exact same split trained most recently
    const recencyPenalty = s === lastSplit ? 12 : 0;
    const score = avg - recencyPenalty;
    if (score > bestScore) {
      bestScore = score;
      bestSplit = s;
      bestAvgRecovery = Math.round(avg);
    }
  }

  const def = SPLIT_DEFINITIONS[bestSplit];
  const reason =
    bestAvgRecovery >= 85
      ? `${def.shortLabel} target muscles are ${bestAvgRecovery}% recovered over the last 72h — optimal window for progressive overload.`
      : `${def.shortLabel} has the highest recovery readiness (${bestAvgRecovery}%) compared to recently trained muscle groups.`;

  return { split: bestSplit, reason, avgRecovery: bestAvgRecovery };
}

/**
 * Applies Double Progression to compute target weight (rounded to real Riversails increments)
 * and target reps from prior sessions of that exercise.
 */
export function computeDoubleProgressionTarget(
  exerciseId: string,
  logs: LoggedSet[]
): {
  targetWeightKg: number;
  repRange: [number, number];
  progressionNote: string;
} {
  const ex = EXERCISE_MAP[exerciseId];
  if (!ex) {
    return { targetWeightKg: 0, repRange: [8, 12], progressionNote: 'Baseline prescription' };
  }

  const [minRep, maxRep] = ex.repRange;
  const baseline = roundToAvailableWeight(ex.startingWeightKg, ex.stationId, 'nearest');

  if (ex.isBodyweight || ex.isCardio) {
    return {
      targetWeightKg: baseline,
      repRange: ex.repRange,
      progressionNote: ex.isCardio
        ? 'Maintain steady Zone-2 output or +1 level'
        : 'Control full 3s eccentric; add reps before loading weight',
    };
  }

  // Group prior sets for this exercise by sessionId (excluding today's in-progress sets if desired)
  const history = logs
    .filter((l) => l.exerciseId === exerciseId)
    .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));

  if (history.length === 0) {
    return {
      targetWeightKg: baseline,
      repRange: ex.repRange,
      progressionNote: `Starting Riversails calibration load (${baseline} kg)`,
    };
  }

  const lastSessionId = history[0].sessionId;
  const lastSessionSets = history.filter((l) => l.sessionId === lastSessionId);
  const lastWeight = lastSessionSets[0].actualWeightKg;
  const avgRpe =
    lastSessionSets.reduce((sum, s) => sum + s.rpe, 0) / Math.max(1, lastSessionSets.length);
  const minRepsHit = Math.min(...lastSessionSets.map((s) => s.actualReps));
  const avgRepsHit =
    lastSessionSets.reduce((sum, s) => sum + s.actualReps, 0) / Math.max(1, lastSessionSets.length);

  // Double Progression logic:
  // 1) If every set hit >= maxRep AND avg RPE <= 8.5 -> Step UP to the next real machine/rack increment!
  if (minRepsHit >= maxRep && avgRpe <= 8.5) {
    const nextUp = stepAvailableWeight(lastWeight, ex.stationId, 1);
    if (nextUp > lastWeight) {
      return {
        targetWeightKg: nextUp,
        repRange: ex.repRange,
        progressionNote: `Double Progression ↑: Hit ${maxRep}+ reps @ RPE ${avgRpe.toFixed(1)} last time → +${Number(
          (nextUp - lastWeight).toFixed(1)
        )} kg to next Riversails increment (${nextUp} kg)`,
      };
    }
    return {
      targetWeightKg: lastWeight,
      repRange: [minRep + 2, maxRep + 2],
      progressionNote: `At max station weight (${lastWeight} kg) → progress reps to ${maxRep + 2} with 3s eccentric`,
    };
  }

  // 2) If RPE was extreme (>= 9.5) and missed minimum rep target -> slight deload by 1 step
  if (avgRpe >= 9.5 && avgRepsHit < minRep) {
    const stepDown = stepAvailableWeight(lastWeight, ex.stationId, -1);
    return {
      targetWeightKg: stepDown,
      repRange: ex.repRange,
      progressionNote: `Fatigue guard: Last session averaged RPE ${avgRpe.toFixed(1)} below ${minRep} reps → rebuild crisp form at ${stepDown} kg`,
    };
  }

  // 3) Otherwise hold weight and push +1–2 reps toward ceiling
  const roundedHold = roundToAvailableWeight(lastWeight, ex.stationId, 'nearest');
  const nextRepGoal = Math.min(maxRep, Math.round(avgRepsHit) + 1);
  return {
    targetWeightKg: roundedHold,
    repRange: ex.repRange,
    progressionNote: `Hold ${roundedHold} kg & push for ${nextRepGoal} reps (last avg: ${avgRepsHit.toFixed(
      1
    )} reps @ RPE ${avgRpe.toFixed(1)})`,
  };
}

/**
 * Generates the full daily planned workout for a given split and gym mode.
 */
export function buildDailyWorkoutPlan(
  split: SplitType,
  externalGymMode: boolean,
  logs: LoggedSet[],
  swaps?: Record<
    string,
    {
      toExerciseId: string;
      customWeightKg?: number;
      customRepRange?: [number, number];
      customTempo?: string;
      reason?: string;
    }
  >
): PlannedExercise[] {
  const def = SPLIT_DEFINITIONS[split];
  const baseIds = externalGymMode ? def.externalTemplate : def.riversailsTemplate;

  return baseIds
    .map((origId) => {
      const swap = swaps?.[origId];
      const activeId = swap?.toExerciseId && EXERCISE_MAP[swap.toExerciseId] ? swap.toExerciseId : origId;
      const ex = EXERCISE_MAP[activeId];
      if (!ex) return null;

      const prog = computeDoubleProgressionTarget(activeId, logs);
      const targetWeightKg =
        swap?.customWeightKg !== undefined
          ? roundToAvailableWeight(swap.customWeightKg, ex.stationId, 'nearest')
          : prog.targetWeightKg;

      const plan: PlannedExercise = {
        exerciseId: activeId,
        targetWeightKg,
        sets: ex.defaultSets,
        repRange: swap?.customRepRange ?? prog.repRange,
        restSeconds: ex.defaultRestSeconds,
        tempo: swap?.customTempo ?? ex.tempo,
        progressionNote: swap?.reason ? `Swapped: ${swap.reason}` : prog.progressionNote,
        swappedFromId: swap ? origId : undefined,
        aiSwapReason: swap?.reason,
      };
      return plan;
    })
    .filter((x): x is PlannedExercise => x !== null);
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
    // Lighter weight available -> bump reps & add slower eccentric + pause to preserve mechanical tension
    const repBoost = Math.min(8, Math.max(2, Math.round((1 - ratio) * 20)));
    return {
      newRepRange: [baseRepRange[0] + repBoost, baseRepRange[1] + repBoost],
      newTempo: '4-1-1-1',
      explanation: `Lighter load (${availableWeightKg} kg vs ${prescribedWeightKg} kg): added +${repBoost} reps and a slow 4s eccentric + 1s pause to match hypertrophy stimulus.`,
    };
  }

  // Heavier weight available -> lower rep ceiling & focus on crisp strength reps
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
 * Generates realistic 4-week Riversails training history so the user can preview
 * 72h recovery scores, double progression increments, and AI coaching reviews immediately.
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
    // 2 weeks ago Push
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
    // 48h ago Pull (still partially recovering in 72h window!)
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
    // 22h ago Legs (high fatigue in 72h window -> makes Push the #1 recommended split today!)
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
        timestamp: h(block.hoursAgo),
        sessionId: block.sessionId,
        split: block.split,
        exerciseId: ex.id,
        exerciseName: ex.name,
        stationName: block.stationName,
        setNumber: idx + 1,
        targetWeightKg: s.kg,
        actualWeightKg: s.kg,
        targetReps: ex.repRange[1],
        actualReps: s.reps,
        rpe: s.rpe,
        notes: s.notes ?? '',
        synced: true,
      });
    });
  }
  return logs;
}
