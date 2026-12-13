import {
  LIFE_FITNESS_STACK_KG,
  roundToAvailableWeight,
  STATION_MAP,
  stepAvailableWeight,
} from '../data/equipmentInventory';
import { EXERCISE_MAP, MUSCLE_LABELS } from '../data/exercises';
import type {
  Exercise,
  LoggedSet,
  MuscleGroup,
  MuscleRecoveryStatus,
  PlannedExercise,
  SplitType,
  StationId,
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

/**
 * Translates any target weight (kg) into exact physical Riversails loading instructions
 * (plate pairs per side for Smith/Barbell, printed lb pin on Life Fitness Optima, rack location for DBs).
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
    const plateDenoms = stationId === 'bh-smith-machine' ? [20, 10, 5, 2.5] : [20, 15, 10, 5, 2.5, 1.25];
    let rem = Math.round(perSide * 100) / 100;
    const plates: number[] = [];
    for (const p of plateDenoms) {
      while (rem >= p - 0.01) {
        plates.push(p);
        rem = Math.round((rem - p) * 100) / 100;
      }
    }
    const plateStr = plates.length > 0 ? plates.map((p) => `${p}`).join(' + ') + ' kg' : `${perSide} kg`;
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
    return `BH Dual-Cable stack set to ~${weightKg} kg effective${isPerHand ? ' per side' : ''} (2:1 pulley ratio)`;
  }

  return `${weightKg} kg on ${STATION_MAP[stationId]?.shortName ?? stationId}`;
}

export interface PreWorkoutBrief {
  headline: string;
  sessionObjective: string;
  readinessSummary: string;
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
 * Generates a detailed, Riversails-specific Pre-Workout Coaching Brief for the start of today's session.
 */
export function buildPreWorkoutCoachingBrief(
  split: SplitType,
  plannedExercises: PlannedExercise[],
  recoveryList: MuscleRecoveryStatus[],
  priorLogs: LoggedSet[]
): PreWorkoutBrief {
  const def = SPLIT_DEFINITIONS[split];
  const recoveryMap = new Map(recoveryList.map((r) => [r.muscle, r]));

  const primaryStatuses = def.targetMuscles
    .map((m) => recoveryMap.get(m))
    .filter((x): x is MuscleRecoveryStatus => Boolean(x));

  const avgPrimaryRecovery =
    primaryStatuses.length > 0
      ? Math.round(
          primaryStatuses.reduce((sum, s) => sum + s.recoveryPercent, 0) / primaryStatuses.length
        )
      : 100;

  const fatiguedMuscles = recoveryList
    .filter((r) => r.recoveryPercent < 75)
    .sort((a, b) => a.recoveryPercent - b.recoveryPercent);

  const sessionObjective =
    avgPrimaryRecovery >= 88
      ? 'Progressive Overload Window — Prime Strength & Hypertrophy'
      : avgPrimaryRecovery >= 70
      ? 'Controlled Hypertrophy & Clean Tempo Execution'
      : 'Fatigue-Managed Technique & Volume Maintenance';

  const headline =
    avgPrimaryRecovery >= 88
      ? `${def.shortLabel} muscles are ${avgPrimaryRecovery}% fresh — push for crisp overload today.`
      : `${def.shortLabel} readiness is ${avgPrimaryRecovery}% — prioritize strict 3s eccentrics over ego loading.`;

  const readinessSummary =
    priorLogs.length === 0
      ? `First calibration session for ${def.shortLabel}. Start conservatively on Set 1 of every exercise to find your true RPE 7.5–8 working load, then let the per-set weight guide dial in Sets 2–4 automatically.`
      : avgPrimaryRecovery >= 88
      ? `All primary ${def.shortLabel.toLowerCase()} movers are fully recovered over the last 72h. Focus your peak neural drive on Exercises 1–2, then lock in smooth metabolic tension on cables and isolations.`
      : `Some target muscles still carry residual 72h fatigue (${avgPrimaryRecovery}% average readiness). Keep early working sets at RPE 7.5–8 (2–3 reps in reserve) and extend compound rests to 2–2.5 minutes.`;

  const synergistWatchouts = fatiguedMuscles.slice(0, 3).map((m) => {
    const hrs = m.hoursSinceTrained !== null ? `${m.hoursSinceTrained}h ago` : 'recently';
    return `${m.label} at ${m.recoveryPercent}% recovery (${m.recentSets72h} sets ${hrs}) — avoid unnecessary momentum or bracing strain.`;
  });

  const warmupBySplit: Record<SplitType, string[]> = {
    push: [
      '3 min brisk walk on Gymost Treadmill (3% incline, 5.2 km/h) to raise core temperature.',
      '2×12 light external rotations + scapular wall/cable slides on BH Cable Level 09 (2.5–5 kg) to warm rotator cuffs.',
      '2 progressive Warm-Up Ramp sets on Exercise #1 (50% × 8, 75% × 4) before loading Working Set 1.',
    ],
    pull: [
      '3 min easy rhythm on HSR Ultra Foldable Rower (or Gymost Elliptical) to warm lats, elbows, and mid-back.',
      '2×10 scapular depressions on the BH Pull-Up bar + 1×15 ultra-light Cable Face Pulls (5 kg) to wake rear delts.',
      '2 progressive Warm-Up Ramp sets on Life Fitness Lat Pulldown (50% × 8, 75% × 4) feeling full overhead stretch.',
    ],
    legs: [
      '4 min easy 85 RPM spin on Gymost Upright/Recumbent Bike + 2 min hamstring/hip-flexor openers on Impulse IT7004 Stretch Trainer.',
      '10 bodyweight squats with 2-second bottom pause + 10 glute bridges on a floor mat to dial in knee/hip tracking.',
      '2 progressive Warm-Up Ramp sets on Smith Squat (50% × 8, 75% × 4) checking foot placement 15 cm ahead of rail.',
    ],
    upper: [
      '3 min Gymost Elliptical (using moving arms) to warm shoulders, elbows, and thoracic spine.',
      '1×12 light Cable External Rotations + 1×12 Cable Face Pulls (5 kg) on BH Dual-Cable station.',
      '2 progressive Warm-Up Ramp sets on Exercise #1 before pushing working loads.',
    ],
    lower: [
      '4 min Gymost Upright Bike + 2 min posterior chain decompression on Impulse IT7004 Stretch Trainer.',
      '10 bodyweight hip hinges + 8/side walking lunges to activate glutes and core bracing.',
      '2 progressive Warm-Up Ramp sets on Smith RDL checking neutral spine and hamstring tension.',
    ],
    full_body: [
      '4 min HSR Ultra Rower or Gymost Elliptical to warm upper and lower joints simultaneously.',
      '10 bodyweight squats + 10 shoulder dislocates/arm circles + 10 hip hinges.',
      'Use 2 quick Warm-Up Ramp sets on your first lower and first upper compound lift.',
    ],
  };

  const rpeAndWeightStrategy = [
    'Set 1 (Calibration Set): Target RPE 7.5–8 (2–3 reps left in reserve). Use our exact plate/pin guide below each exercise.',
    'Sets 2–3 (Core Volume): If Set 1 felt ≤ RPE 7, tap the live "Bump Up" suggestion (+1 real Riversails increment). If ≥ RPE 9.5, step down 1 increment.',
    'Final Working Set: Push cleanly to RPE 8.5–9 (1–2 reps in reserve) with identical tempo — never sacrifice form to chase a number.',
    'Rest Discipline: Take 120–150s on heavy Smith/DB compounds so rep quality stays high; keep cables/isolations tight at 60–75s.',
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
  actionType: 'calibrate' | 'step-up' | 'hold' | 'step-down' | 'complete';
  badgeLabel: string;
  loadingCue: string;
  headline: string;
  detail: string;
  setChips: PerSetTargetChip[];
}

/**
 * Provides dynamic per-set weight selection guidance for every set (Set 1 calibration -> live Sets 2–4 adjustments)
 * rounded strictly to available Riversails Condo Gym increments.
 */
export function computeSetWeightGuidance(
  exercise: Exercise,
  plan: PlannedExercise,
  loggedSets: LoggedSet[]
): LiveNextSetGuidance {
  const nextSetNumber = loggedSets.length + 1;
  const [minRep, maxRep] = plan.repRange;
  const targetRpeForSet = (n: number, total: number) => {
    if (n === 1) return '7.5–8';
    if (n >= total) return '8.5–9';
    return '8–8.5';
  };

  const setChips: PerSetTargetChip[] = Array.from({ length: plan.sets }, (_, i) => {
    const num = i + 1;
    const logged = loggedSets[i];
    const role = num === 1 ? 'Gauge' : num === plan.sets ? 'Top Effort' : 'Build';
    return {
      setNumber: num,
      targetWeightKg: logged ? logged.actualWeightKg : plan.targetWeightKg,
      repRange: plan.repRange,
      targetRpe: targetRpeForSet(num, plan.sets),
      role,
      completed: Boolean(logged),
      loggedSummary: logged ? `${logged.actualWeightKg}kg × ${logged.actualReps} @${logged.rpe}` : undefined,
    };
  });

  const baseLoading = formatRiversailsLoadingCue(
    plan.targetWeightKg,
    exercise.stationId,
    exercise.isPerHand
  );

  // Completed all prescribed sets
  if (loggedSets.length >= plan.sets) {
    const avgRpe =
      loggedSets.reduce((s, x) => s + x.rpe, 0) / Math.max(1, loggedSets.length);
    return {
      nextSetNumber,
      recommendedWeightKg: loggedSets[loggedSets.length - 1]?.actualWeightKg ?? plan.targetWeightKg,
      recommendedReps: minRep,
      targetRpe: 'Done',
      actionType: 'complete',
      badgeLabel: 'All Sets Complete',
      loadingCue: baseLoading,
      headline: `Completed ${loggedSets.length}/${plan.sets} sets (avg RPE ${avgRpe.toFixed(1)})`,
      detail:
        avgRpe <= 8.5
          ? 'Strong execution! Move smoothly to the next station — double progression will track this automatically.'
          : 'High effort logged — take an extra 60s before starting your next exercise.',
      setChips,
    };
  }

  // Before Set 1: Calibration & Starting Weight Selection Guide
  if (loggedSets.length === 0) {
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
          : `Start Set 1 cleanly at ${plan.targetWeightKg > 0 ? `BW + ${plan.targetWeightKg} kg` : 'Bodyweight'}`,
        detail: exercise.isCardio
          ? 'Keep steady nasal/conversational Zone-2 effort without hanging on handrails.'
          : 'Own a crisp 3-second eccentric and full range of motion; log your real reps & RPE so Set 2 adapts.',
        setChips,
      };
    }

    return {
      nextSetNumber: 1,
      recommendedWeightKg: plan.targetWeightKg,
      recommendedReps: minRep,
      targetRpe: '7.5–8',
      actionType: 'calibrate',
      badgeLabel: 'Set 1 Weight Selection',
      loadingCue: baseLoading,
      headline: `Load ${plan.targetWeightKg} kg${exercise.isPerHand ? '/hand' : ''} — aim for ${minRep}–${maxRep} reps @ RPE 7.5–8`,
      detail: `Leave 2–3 reps in reserve on Set 1. If it feels too light (≤ RPE 7), we'll bump to ${stepUp} kg on Set 2; if too heavy (≥ RPE 9.5 or under ${minRep} reps), we'll drop to ${stepDown} kg.`,
      setChips,
    };
  }

  // Dynamic Live Guidance for Sets 2, 3, 4 based on the IMMEDIATELY PREVIOUS logged set!
  const prev = loggedSets[loggedSets.length - 1];
  const nextTargetRpe = targetRpeForSet(nextSetNumber, plan.sets);
  const stepUp = stepAvailableWeight(prev.actualWeightKg, exercise.stationId, 1);
  const stepDown = stepAvailableWeight(prev.actualWeightKg, exercise.stationId, -1);

  // Case 1: Previous set was too light (RPE <= 7.0 AND hit at least top-1 reps) -> Step UP!
  if (
    !exercise.isBodyweight &&
    !exercise.isCardio &&
    prev.rpe <= 7.0 &&
    prev.actualReps >= maxRep - 1 &&
    stepUp > prev.actualWeightKg
  ) {
    const upCue = formatRiversailsLoadingCue(stepUp, exercise.stationId, exercise.isPerHand);
    return {
      nextSetNumber,
      recommendedWeightKg: stepUp,
      recommendedReps: minRep,
      targetRpe: nextTargetRpe,
      actionType: 'step-up',
      badgeLabel: `Set ${nextSetNumber}: Bump Up ↑`,
      loadingCue: upCue,
      headline: `Set ${prev.setNumber} was light (RPE ${prev.rpe}) → Step UP to ${stepUp} kg`,
      detail: `You had 3+ reps left in the tank at ${prev.actualWeightKg} kg × ${prev.actualReps}. Move up 1 real Riversails increment to ${stepUp} kg and aim for ${minRep}–${maxRep} crisp reps @ RPE ${nextTargetRpe}.`,
      setChips: setChips.map((c) =>
        c.setNumber >= nextSetNumber ? { ...c, targetWeightKg: stepUp } : c
      ),
    };
  }

  // Case 2: Previous set was too heavy (RPE >= 9.5 OR missed minimum reps) -> Step DOWN!
  if (
    !exercise.isBodyweight &&
    !exercise.isCardio &&
    (prev.rpe >= 9.5 || prev.actualReps < minRep) &&
    stepDown < prev.actualWeightKg
  ) {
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
      detail: `Stepping down 1 Riversails increment to ${stepDown} kg protects joint alignment and puts you right back into the ${minRep}–${maxRep} hypertrophy sweet spot.`,
      setChips: setChips.map((c) =>
        c.setNumber >= nextSetNumber ? { ...c, targetWeightKg: stepDown } : c
      ),
    };
  }

  // Case 3: Previous set was RPE 9.0 early (not final set yet) -> Hold with extra rest cue
  if (prev.rpe >= 9.0 && nextSetNumber < plan.sets) {
    const holdCue = formatRiversailsLoadingCue(prev.actualWeightKg, exercise.stationId, exercise.isPerHand);
    return {
      nextSetNumber,
      recommendedWeightKg: prev.actualWeightKg,
      recommendedReps: Math.max(minRep, prev.actualReps - 1),
      targetRpe: nextTargetRpe,
      actionType: 'hold',
      badgeLabel: `Set ${nextSetNumber}: Hold + Extra Rest`,
      loadingCue: holdCue,
      headline: `Hold ${prev.actualWeightKg} kg — take +30s rest before Set ${nextSetNumber}`,
      detail: `Set ${prev.setNumber} hit RPE ${prev.rpe}. Keep ${prev.actualWeightKg} kg if you can still hit at least ${minRep} clean reps; otherwise trim 1 step to ${stepDown} kg.`,
      setChips,
    };
  }

  // Case 4: Sweet spot (RPE 7.5–8.5) -> Hold weight & match/beat reps!
  const holdCue = formatRiversailsLoadingCue(prev.actualWeightKg, exercise.stationId, exercise.isPerHand);
  const nextRepGoal = Math.min(maxRep, prev.actualReps);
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
        ? `Final working set: keep identical ${prev.actualWeightKg} kg load, control the eccentric, and push cleanly to RPE 8.5–9 (1–2 reps in reserve).`
        : `Set ${prev.setNumber} landed right in the optimal hypertrophy zone (RPE ${prev.rpe}). Keep ${prev.actualWeightKg} kg and match ${nextRepGoal} crisp reps.`,
    setChips,
  };
}
