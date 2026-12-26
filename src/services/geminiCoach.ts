import {
  EQUIPMENT_INVENTORY,
  roundToAvailableWeight,
  STATION_MAP,
} from '../data/equipmentInventory';
import { EXERCISE_MAP, getAvailableExercises } from '../data/exercises';
import {
  evaluateExerciseNextTarget,
  recalculateForOccupiedWeight,
  recommendTodaysSplit,
} from '../engine/dailyPlanner';
import { computeSetVolumeKg } from './storage';
import type {
  AICoachingFeedback,
  Exercise,
  ExerciseReviewBreakdown,
  FormCheckReport,
  FormVerdict,
  LoggedSet,
  SplitType,
  StationAvailabilityState,
  StationId,
  UserTrainingProfile,
} from '../types/gym';
import {
  buildOfflinePoseAssessment,
  type AnalyzedVideoData,
} from '../engine/poseAnalyzer';

export interface LiveSwapRecommendation {
  recommendedExerciseId: string;
  exerciseName: string;
  stationName: string;
  targetWeightKg: number;
  repRange: [number, number];
  tempo: string;
  setupCue: string;
  rationale: string;
  requiresCalibration?: boolean;
  noEligibleStation?: boolean;
  fallbackReason?: string;
  source: 'gemini' | 'offline-coach';
}

function buildGeminiEndpoint(model: string, apiKey: string): string {
  const cleanModel = (model || 'gemini-3.8-flash').trim();
  return `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    cleanModel
  )}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;
}

async function callGeminiJson<T>(
  apiKey: string,
  model: string,
  prompt: string,
  options?: {
    responseSchema?: Record<string, unknown>;
    extraParts?: Array<Record<string, unknown>>;
    timeoutMs?: number;
    signal?: AbortSignal;
    maxRetries?: number;
  }
): Promise<T> {
  const timeoutMs = options?.timeoutMs ?? 15000;
  const maxRetries = options?.maxRetries ?? 1;
  let lastError: Error = new Error('Gemini request failed');

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    if (options?.signal?.aborted) {
      throw new Error('Request cancelled');
    }

    const controller = new AbortController();
    const onExternalAbort = () => controller.abort();
    options?.signal?.addEventListener('abort', onExternalAbort, { once: true });
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const generationConfig: Record<string, unknown> = {
        temperature: 0.3,
        responseMimeType: 'application/json',
      };
      if (options?.responseSchema) {
        generationConfig.responseSchema = options.responseSchema;
      }

      const parts: Array<Record<string, unknown>> = [
        { text: prompt },
        ...(options?.extraParts ?? []),
      ];
      const response = await fetch(buildGeminiEndpoint(model, apiKey), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig,
        }),
      });

      if (!response.ok) {
        const errText = await response.text().catch(() => '');
        const isTransient = response.status === 429 || response.status >= 500;
        lastError = new Error(`Gemini HTTP ${response.status}: ${errText.slice(0, 120)}`);
        if (isTransient && attempt < maxRetries) {
          await new Promise((r) => setTimeout(r, 850 * (attempt + 1)));
          continue;
        }
        throw lastError;
      }

      const data = (await response.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
      if (!rawText.trim()) {
        throw new Error('Gemini returned an empty response');
      }
      const cleaned = rawText
        .replace(/^```json\s*/i, '')
        .replace(/```\s*$/i, '')
        .trim();
      return JSON.parse(cleaned) as T;
    } catch (err) {
      if (options?.signal?.aborted) {
        throw new Error('Request cancelled');
      }
      const isAbort = err instanceof DOMException && err.name === 'AbortError';
      lastError = isAbort
        ? new Error(`Gemini timed out after ${Math.round(timeoutMs / 1000)}s`)
        : err instanceof Error
        ? err
        : new Error('Network error calling Gemini');
      if (attempt < maxRetries && !isAbort) {
        await new Promise((r) => setTimeout(r, 850));
        continue;
      }
      throw lastError;
    } finally {
      clearTimeout(timeoutId);
      options?.signal?.removeEventListener('abort', onExternalAbort);
    }
  }

  throw lastError;
}

const STATION_KEYWORD_MAP: Array<{ stationIds: StationId[]; patterns: RegExp[] }> = [
  { stationIds: ['bh-smith-machine'], patterns: [/\bsmith\b/i] },
  { stationIds: ['bh-dual-cable'], patterns: [/\bcables?\b/i, /\bpulley\b/i, /\bfunctional trainer\b/i] },
  {
    stationIds: ['life-fitness-multipress', 'life-fitness-lat-row', 'life-fitness-leg-ext-curl'],
    patterns: [/\blife\s*fitness\b/i, /\boptima\b/i, /\bweight\s*machine\b/i],
  },
  { stationIds: ['dumbbells-benches'], patterns: [/\bdumbbells?\b/i, /\bdbs?\b/i, /\bbench(?:es)?\b/i] },
  { stationIds: ['bh-rack-bodyweight'], patterns: [/\bpull[-\s]?up\b/i, /\bdip\b/i, /\blandmine\b/i] },
];

/**
 * Parses natural-language floor constraints clause-by-clause WITHOUT falsely blocking
 * stations mentioned as "only X free" (Fixes P1-14: "Only cables free" -> selects cables!).
 */
export function parseFloorConstraintClauses(
  constraintText: string,
  explicitAvailability?: Partial<Record<StationId, StationAvailabilityState>>
): {
  busyStations: Set<StationId>;
  preferredFreeStations: Set<StationId>;
  freeWeightsMentionedKg: number[];
  occupiedWeightsMentionedKg: number[];
} {
  const busyStations = new Set<StationId>();
  const preferredFreeStations = new Set<StationId>();
  const freeWeightsMentionedKg: number[] = [];
  const occupiedWeightsMentionedKg: number[] = [];

  const clauses = constraintText
    .split(/[;,.]+|\b(?:but|however|while|and only)\b/i)
    .map((c) => c.trim())
    .filter(Boolean);

  for (const clause of clauses) {
    const lower = clause.toLowerCase();
    const isBusyClause =
      /\b(busy|occupied|taken|unavailable|broken|full|in use|being used|no\s+\w+)\b/i.test(lower);
    const isFreeClause =
      /\b(only|free|open|available|empty|clear)\b/i.test(lower) && !isBusyClause;

    const mentionedStations: StationId[] = [];
    for (const entry of STATION_KEYWORD_MAP) {
      if (entry.patterns.some((re) => re.test(lower))) {
        mentionedStations.push(...entry.stationIds);
      }
    }

    const kgMatches = Array.from(lower.matchAll(/(\d+(?:\.\d+)?)\s*(?:–|-|to)?\s*(\d+(?:\.\d+)?)?\s*kg/g));
    const clauseWeights: number[] = [];
    for (const m of kgMatches) {
      if (m[1]) clauseWeights.push(Number(m[1]));
      if (m[2]) clauseWeights.push(Number(m[2]));
    }

    if (isFreeClause) {
      mentionedStations.forEach((id) => preferredFreeStations.add(id));
      freeWeightsMentionedKg.push(...clauseWeights);
    } else if (isBusyClause) {
      mentionedStations.forEach((id) => busyStations.add(id));
      occupiedWeightsMentionedKg.push(...clauseWeights);
    }
  }

  // Explicit UI toggles always override NLP guesses
  if (explicitAvailability) {
    for (const [sid, state] of Object.entries(explicitAvailability) as Array<
      [StationId, StationAvailabilityState]
    >) {
      if (state === 'busy') {
        busyStations.add(sid);
        preferredFreeStations.delete(sid);
      } else if (state === 'free') {
        preferredFreeStations.add(sid);
        busyStations.delete(sid);
      }
    }
  }

  return {
    busyStations,
    preferredFreeStations,
    freeWeightsMentionedKg,
    occupiedWeightsMentionedKg,
  };
}

function snapToAllowedWeight(
  rawKg: number,
  stationId: StationId,
  availableDumbbellKg?: number[],
  occupiedWeightsKg?: number[]
): number {
  if (stationId === 'dumbbells-benches' && availableDumbbellKg && availableDumbbellKg.length > 0) {
    return availableDumbbellKg.reduce((best, cur) =>
      Math.abs(cur - rawKg) < Math.abs(best - rawKg) ? cur : best
    );
  }

  const station = STATION_MAP[stationId];
  if (station && occupiedWeightsKg && occupiedWeightsKg.length > 0) {
    const allowed = station.availableWeightsKg.filter((w) => !occupiedWeightsKg.includes(w));
    if (allowed.length > 0) {
      return allowed.reduce((best, cur) =>
        Math.abs(cur - rawKg) < Math.abs(best - rawKg) ? cur : best
      );
    }
  }

  return roundToAvailableWeight(rawKg, stationId, 'nearest');
}

/**
 * Real-Time Floor Constraint Swap ("What's Free Right Now?"):
 * Enforces explicit station availability & dumbbell selections FIRST, then validates Gemini or offline solver.
 */
export async function getLiveConstraintSwap(params: {
  currentExercise: Exercise;
  currentWeightKg: number;
  currentRepRange: [number, number];
  constraintText: string;
  stationAvailability?: Partial<Record<StationId, StationAvailabilityState>>;
  availableDumbbellKg?: number[];
  externalGymMode: boolean;
  apiKey: string;
  model?: string;
  signal?: AbortSignal;
}): Promise<LiveSwapRecommendation> {
  const {
    currentExercise,
    currentWeightKg,
    currentRepRange,
    constraintText,
    stationAvailability,
    availableDumbbellKg,
    externalGymMode,
    apiKey,
    model = 'gemini-3.8-flash',
    signal,
  } = params;

  const {
    busyStations,
    preferredFreeStations,
    freeWeightsMentionedKg,
    occupiedWeightsMentionedKg,
  } = parseFloorConstraintClauses(constraintText, stationAvailability);

  const catalog = getAvailableExercises(externalGymMode);
  const biomechPool = catalog.filter(
    (ex) =>
      ex.id !== currentExercise.id &&
      (ex.primaryMuscles.some((m) => currentExercise.primaryMuscles.includes(m)) ||
        currentExercise.alternatives.some((a) => a.exerciseId === ex.id))
  );

  // Filter strictly by explicit availability:
  // 1) Never allow stations marked busy
  let eligibleCandidates = biomechPool.filter((ex) => !busyStations.has(ex.stationId));

  // 2) If user explicitly said certain stations are FREE (or "only X free"), restrict to those stations
  if (preferredFreeStations.size > 0) {
    const strictlyFree = eligibleCandidates.filter((ex) => preferredFreeStations.has(ex.stationId));
    if (strictlyFree.length > 0) {
      eligibleCandidates = strictlyFree;
    } else {
      // Expand search across entire catalog on the free stations for same muscle/split
      const broaderFree = catalog.filter(
        (ex) =>
          ex.id !== currentExercise.id &&
          preferredFreeStations.has(ex.stationId) &&
          (ex.primaryMuscles.some((m) => currentExercise.primaryMuscles.includes(m)) ||
            ex.secondaryMuscles.some((m) => currentExercise.primaryMuscles.includes(m)))
      );
      eligibleCandidates = broaderFree;
    }
  }

  // Also check if staying on currentExercise is valid (only if its station isn't busy and allowed)
  const canStayOnCurrent =
    !busyStations.has(currentExercise.stationId) &&
    (preferredFreeStations.size === 0 || preferredFreeStations.has(currentExercise.stationId));

  if (eligibleCandidates.length === 0 && !canStayOnCurrent) {
    return {
      recommendedExerciseId: currentExercise.id,
      exerciseName: 'No Eligible Free Station Match',
      stationName: 'Floor Busy',
      targetWeightKg: currentWeightKg,
      repRange: currentRepRange,
      tempo: currentExercise.tempo,
      setupCue: 'All matching stations are currently marked Busy.',
      rationale:
        'None of the free stations have a direct biomechanical match for this muscle group. You can wait for a station to open, free up another station toggle, or skip/end this exercise for today.',
      noEligibleStation: true,
      source: 'offline-coach',
    };
  }

  const allowedIds = new Set(eligibleCandidates.map((e) => e.id));
  if (canStayOnCurrent) allowedIds.add(currentExercise.id);

  let fallbackReason: string | undefined;

  if (apiKey.trim()) {
    try {
      const compactCandidates = eligibleCandidates.map((ex) => ({
        id: ex.id,
        name: ex.name,
        stationId: ex.stationId,
        station: STATION_MAP[ex.stationId]?.shortName,
        availableWeightsKg:
          ex.stationId === 'dumbbells-benches' && availableDumbbellKg && availableDumbbellKg.length > 0
            ? availableDumbbellKg
            : STATION_MAP[ex.stationId]?.availableWeightsKg,
        primaryMuscles: ex.primaryMuscles,
        defaultRepRange: ex.repRange,
      }));

      const prompt = `You are a strength coach inside ${
        externalGymMode ? 'a Full Commercial Gym' : 'Riversails Condominium Gym'
      }.
Current exercise: ${currentExercise.name} (${currentExercise.id}) @ ${currentWeightKg} kg (${
        currentRepRange[0]
      }-${currentRepRange[1]} reps).
Busy stations (FORBIDDEN): ${Array.from(busyStations).join(', ') || 'none'}.
Preferred FREE stations: ${Array.from(preferredFreeStations).join(', ') || 'any non-busy'}.
Available dumbbells specified: ${
        availableDumbbellKg && availableDumbbellKg.length > 0
          ? availableDumbbellKg.join(', ') + ' kg'
          : 'all standard rack weights'
      }.
Athlete note: "${constraintText || 'Use explicit station toggles above'}".

ALLOWED CANDIDATE EXERCISES (you MUST pick an exact "id" from this list${
        canStayOnCurrent ? ` or "${currentExercise.id}"` : ''
      }):
${JSON.stringify(compactCandidates, null, 2)}

Choose the single best biomechanical replacement, exact available targetWeightKg, repMin, repMax, tempo, setupCue, and brief rationale.`;

      const swapSchema = {
        type: 'OBJECT',
        properties: {
          recommendedExerciseId: { type: 'STRING' },
          targetWeightKg: { type: 'NUMBER' },
          repMin: { type: 'INTEGER' },
          repMax: { type: 'INTEGER' },
          tempo: { type: 'STRING' },
          setupCue: { type: 'STRING' },
          rationale: { type: 'STRING' },
        },
        required: [
          'recommendedExerciseId',
          'targetWeightKg',
          'repMin',
          'repMax',
          'tempo',
          'setupCue',
          'rationale',
        ],
      };

      const res = await callGeminiJson<{
        recommendedExerciseId: string;
        targetWeightKg: number;
        repMin: number;
        repMax: number;
        tempo: string;
        setupCue: string;
        rationale: string;
      }>(apiKey, model, prompt, { responseSchema: swapSchema, timeoutMs: 15000, signal });

      // STRICT RUNTIME VALIDATION: Never accept hallucinated IDs, external lifts in condo mode, or busy stations!
      const chosenId = allowedIds.has(res.recommendedExerciseId)
        ? res.recommendedExerciseId
        : eligibleCandidates[0]?.id ?? currentExercise.id;
      const chosen = EXERCISE_MAP[chosenId] ?? eligibleCandidates[0] ?? currentExercise;

      const rawKg = Number.isFinite(res.targetWeightKg) && res.targetWeightKg >= 0
        ? res.targetWeightKg
        : chosen.startingWeightKg;
      const validatedKg = snapToAllowedWeight(
        rawKg,
        chosen.stationId,
        availableDumbbellKg,
        occupiedWeightsMentionedKg
      );
      const repMin = Math.max(4, Math.min(30, Math.round(res.repMin || chosen.repRange[0])));
      const repMax = Math.max(repMin, Math.min(35, Math.round(res.repMax || chosen.repRange[1])));

      return {
        recommendedExerciseId: chosen.id,
        exerciseName: chosen.name,
        stationName: STATION_MAP[chosen.stationId]?.shortName || chosen.stationId,
        targetWeightKg: validatedKg,
        repRange: [repMin, repMax],
        tempo: typeof res.tempo === 'string' && res.tempo.trim() ? res.tempo.trim() : chosen.tempo,
        setupCue:
          typeof res.setupCue === 'string' && res.setupCue.trim()
            ? res.setupCue.trim()
            : chosen.setup.pulleyLevel || chosen.setup.benchAngle || 'Standard setup',
        rationale:
          typeof res.rationale === 'string' && res.rationale.trim()
            ? res.rationale.trim()
            : `Validated swap to ${chosen.name} on ${STATION_MAP[chosen.stationId]?.shortName}.`,
        requiresCalibration: chosen.stationId !== currentExercise.stationId,
        source: 'gemini',
      };
    } catch (err) {
      fallbackReason =
        err instanceof Error ? `${err.message} — using deterministic floor solver` : 'Gemini unavailable — using local floor solver';
    }
  } else {
    fallbackReason = 'Offline floor solver (add Gemini API key in Settings for AI reasoning)';
  }

  // Deterministic Offline Floor Solver (strictly honors free/busy stations & free DB weights)
  // Rank explicit biomechanical alternatives first
  const altIds = new Set(currentExercise.alternatives.map((a) => a.exerciseId));
  const sortedCandidates = [...eligibleCandidates].sort((a, b) => {
    const aExplicit = altIds.has(a.id) ? 1 : 0;
    const bExplicit = altIds.has(b.id) ? 1 : 0;
    return bExplicit - aExplicit;
  });

  const picked = sortedCandidates[0] ?? currentExercise;
  const altMeta = currentExercise.alternatives.find((a) => a.exerciseId === picked.id);

  let rawTarget = altMeta
    ? altMeta.weightFactor > 0
      ? currentWeightKg * altMeta.weightFactor
      : picked.startingWeightKg
    : picked.startingWeightKg;

  const freeWeightConstraints =
    picked.stationId === 'dumbbells-benches' && availableDumbbellKg && availableDumbbellKg.length > 0
      ? availableDumbbellKg
      : freeWeightsMentionedKg;

  let computedWeight: number;
  if (freeWeightConstraints.length > 0) {
    const snappedFree = freeWeightConstraints.reduce((best, cur) =>
      Math.abs(cur - rawTarget) < Math.abs(best - rawTarget) ? cur : best
    );
    computedWeight = snapToAllowedWeight(
      snappedFree,
      picked.stationId,
      availableDumbbellKg,
      occupiedWeightsMentionedKg
    );
  } else {
    computedWeight = snapToAllowedWeight(
      rawTarget,
      picked.stationId,
      availableDumbbellKg,
      occupiedWeightsMentionedKg
    );
  }

  let newRepRange: [number, number] = [...picked.repRange];
  let newTempo = picked.tempo;
  let weightNote = '';

  if (computedWeight !== roundToAvailableWeight(rawTarget, picked.stationId, 'nearest') && rawTarget > 0) {
    const adj = recalculateForOccupiedWeight(rawTarget, computedWeight, picked.repRange);
    newRepRange = adj.newRepRange;
    newTempo = adj.newTempo;
    weightNote = ` ${adj.explanation}`;
  }

  return {
    recommendedExerciseId: picked.id,
    exerciseName: picked.name,
    stationName: STATION_MAP[picked.stationId]?.shortName || picked.stationId,
    targetWeightKg: computedWeight,
    repRange: newRepRange,
    tempo: newTempo,
    setupCue:
      picked.setup.pulleyLevel ||
      picked.setup.benchAngle ||
      picked.setup.seatHeight ||
      'Verify pin & posture alignment',
    rationale: `Matched primary muscles on free station ${
      STATION_MAP[picked.stationId]?.shortName
    }.${weightNote}`,
    requiresCalibration: picked.stationId !== currentExercise.stationId,
    fallbackReason,
    source: 'offline-coach',
  };
}

/**
 * Generates an optional AI-enhanced Pre-Workout Game Plan right before starting today's session.
 * Supports AbortSignal so switching splits discards stale responses cleanly.
 */
export async function getAiPreWorkoutNote(params: {
  split: SplitType;
  plannedExercises: Array<{ name: string; weightKg: number; repRange: [number, number]; note: string }>;
  recentLogs: LoggedSet[];
  apiKey: string;
  model?: string;
  signal?: AbortSignal;
}): Promise<{ coachNote: string; topFocus: string; weightSelectionTip: string } | null> {
  if (!params.apiKey.trim()) return null;
  try {
    const prompt = `You are a concise personal strength coach inside Riversails Condominium Gym.
The athlete is about to start today's ${params.split.toUpperCase()} workout.
PLANNED EXERCISES:
${JSON.stringify(params.plannedExercises, null, 2)}

RECENT LOGS (last 12 sets):
${JSON.stringify(
  params.recentLogs
    .filter((s) => !s.deleted)
    .slice(-12)
    .map((s) => ({
      date: s.timestamp.slice(0, 10),
      ex: s.exerciseName,
      kg: s.actualWeightKg,
      reps: s.actualReps,
      rpe: s.rpe,
      flag: s.safetyFlag ?? 'clean',
      notes: s.notes,
    })),
  null,
  2
)}

Return valid JSON with coachNote (2 sentences), topFocus (1 concise cue), weightSelectionTip (1-2 sentences).`;

    const schema = {
      type: 'OBJECT',
      properties: {
        coachNote: { type: 'STRING' },
        topFocus: { type: 'STRING' },
        weightSelectionTip: { type: 'STRING' },
      },
      required: ['coachNote', 'topFocus', 'weightSelectionTip'],
    };

    const res = await callGeminiJson<{
      coachNote: string;
      topFocus: string;
      weightSelectionTip: string;
    }>(params.apiKey, params.model || 'gemini-3.8-flash', prompt, {
      responseSchema: schema,
      timeoutMs: 12000,
      signal: params.signal,
    });

    if (!res.coachNote?.trim()) return null;
    return res;
  } catch {
    return null;
  }
}

/**
 * Deterministic-First Post-Workout Review (Fixes P1-11, P1-12, P1-13):
 * 1) Computes ALL tonnage, cardio minutes, completion %, grade, verdicts, next-split recommendation,
 *    and unified next-session weight targets deterministically using evaluateExerciseNextTarget().
 * 2) Optionally asks Gemini ONLY for personalized narrative prose keyed by exerciseId —
 *    NEVER allowing hallucinated weights (like 47 kg on Smith Machine) or conflicting progression!
 */
export async function getPostWorkoutReview(params: {
  sessionId: string;
  split: SplitType;
  todaysSets: LoggedSet[];
  allHistoricalLogs: LoggedSet[];
  prescribedSetsTotal?: number;
  prescribedByExercise?: Record<string, number>;
  externalGymMode?: boolean;
  profile?: UserTrainingProfile;
  apiKey: string;
  model?: string;
  signal?: AbortSignal;
}): Promise<AICoachingFeedback> {
  const {
    sessionId,
    split,
    todaysSets: rawTodaysSets,
    allHistoricalLogs: rawHistory,
    prescribedSetsTotal,
    prescribedByExercise,
    externalGymMode = false,
    profile,
    apiKey,
    model = 'gemini-3.8-flash',
    signal,
  } = params;

  const todaysSets = rawTodaysSets.filter((s) => !s.deleted);
  const allHistoricalLogs = rawHistory.filter((s) => !s.deleted);

  const fourWeeksAgoMs = Date.now() - 28 * 24 * 60 * 60 * 1000;
  const exerciseIds = Array.from(new Set(todaysSets.map((s) => s.exerciseId)));

  const prior4Weeks = allHistoricalLogs.filter(
    (l) =>
      l.sessionId !== sessionId &&
      exerciseIds.includes(l.exerciseId) &&
      Date.parse(l.timestamp) >= fourWeeksAgoMs
  );

  // Separate lifting tonnage (kg) from cardio minutes cleanly (Fixes P1-12!)
  const liftingSets = todaysSets.filter((s) => !s.isCardio && !EXERCISE_MAP[s.exerciseId]?.isCardio);
  const cardioSets = todaysSets.filter((s) => s.isCardio || EXERCISE_MAP[s.exerciseId]?.isCardio);

  const totalVolumeKg = Math.round(
    liftingSets.reduce((sum, s) => sum + computeSetVolumeKg(s), 0)
  );
  const totalCardioMinutes = cardioSets.reduce((sum, s) => sum + Math.max(0, s.actualReps), 0);
  const avgRpe =
    todaysSets.reduce((sum, s) => sum + s.rpe, 0) / Math.max(1, todaysSets.length);

  const prescribedTotal =
    prescribedSetsTotal ??
    exerciseIds.reduce(
      (sum, exId) => sum + (prescribedByExercise?.[exId] ?? EXERCISE_MAP[exId]?.defaultSets ?? 3),
      0
    );
  const completionRatePct =
    prescribedTotal > 0 ? Math.min(100, Math.round((todaysSets.length / prescribedTotal) * 100)) : 100;

  // Compare lifting volume to prior same-split sessions
  const priorSameSplitSessionIds = Array.from(
    new Set(
      allHistoricalLogs
        .filter((l) => l.sessionId !== sessionId && l.split === split)
        .map((l) => l.sessionId)
    )
  );
  let volumeDeltaText = '';
  if (priorSameSplitSessionIds.length > 0 && totalVolumeKg > 0) {
    const priorVolumes = priorSameSplitSessionIds
      .map((sid) =>
        allHistoricalLogs
          .filter((l) => l.sessionId === sid)
          .reduce((sum, s) => sum + computeSetVolumeKg(s), 0)
      )
      .filter((v) => v > 0);
    if (priorVolumes.length > 0) {
      const avgPriorVol = priorVolumes.reduce((a, b) => a + b, 0) / priorVolumes.length;
      const pct = Math.round(((totalVolumeKg - avgPriorVol) / avgPriorVol) * 100);
      volumeDeltaText =
        pct >= 0
          ? ` (+${pct}% vs recent ${split.toUpperCase()} average of ${Math.round(avgPriorVol).toLocaleString()} kg)`
          : ` (${pct}% vs recent ${split.toUpperCase()} average of ${Math.round(avgPriorVol).toLocaleString()} kg)`;
    }
  }

  const prsHit: string[] = [];
  const exerciseBreakdown: ExerciseReviewBreakdown[] = [];
  const nextTargetsComputed: AICoachingFeedback['nextTargets'] = [];

  for (const exId of exerciseIds) {
    const ex = EXERCISE_MAP[exId];
    const exSets = todaysSets.filter((s) => s.exerciseId === exId);
    const exHistory = prior4Weeks.filter((s) => s.exerciseId === exId);
    const expectedSets = prescribedByExercise?.[exId] ?? ex?.defaultSets ?? 3;

    const bestSet = exSets.reduce((best, cur) =>
      cur.actualWeightKg * (1 + cur.actualReps / 30) >
      best.actualWeightKg * (1 + best.actualReps / 30)
        ? cur
        : best
    );

    if (!ex?.isCardio && !ex?.isBodyweight && bestSet.actualReps > 0) {
      const bestE1rmToday = bestSet.actualWeightKg * (1 + bestSet.actualReps / 30);
      const bestE1rmPrior =
        exHistory.length > 0
          ? Math.max(
              ...exHistory
                .filter((s) => s.actualReps > 0)
                .map((s) => s.actualWeightKg * (1 + s.actualReps / 30)),
              0
            )
          : 0;

      if (bestE1rmToday > bestE1rmPrior && bestE1rmPrior > 0) {
        prsHit.push(
          `${ex?.name ?? exId} (+${Math.round(bestE1rmToday - bestE1rmPrior)} kg est. 1RM)`
        );
      }
    }

    // SINGLE UNIFIED PROGRESSION CALL (guaranteed identical to next-session planner!)
    const decision = evaluateExerciseNextTarget(exId, exSets, expectedSets);
    const exAvgRpe = exSets.reduce((sum, s) => sum + s.rpe, 0) / Math.max(1, exSets.length);
    const exNotes = exSets
      .map((s) => s.notes.trim())
      .filter(Boolean)
      .join('; ');

    let analysis = decision.progressionNote;
    if (decision.largeJumpWarning) {
      analysis += ` ${decision.largeJumpWarning}`;
    }
    if (exNotes) {
      analysis += ` Note: "${exNotes}".`;
    }

    const topSetSummary = ex?.isCardio
      ? `Level ${bestSet.actualWeightKg} × ${bestSet.actualReps} min @ RPE ${bestSet.rpe}`
      : `${bestSet.actualWeightKg} kg × ${bestSet.actualReps} @ RPE ${bestSet.rpe}`;

    exerciseBreakdown.push({
      exerciseId: exId,
      exerciseName: ex?.name ?? bestSet.exerciseName,
      setsCompleted: exSets.length,
      prescribedSets: expectedSets,
      topSetSummary,
      avgRpe: Number(exAvgRpe.toFixed(1)),
      weightVerdict: decision.verdict,
      analysis,
    });

    nextTargetsComputed.push({
      exerciseId: exId,
      exerciseName: ex?.name ?? bestSet.exerciseName,
      nextWeightKg: decision.nextWeightKg,
      nextRepTarget: decision.nextRepTarget,
      loadingCue: decision.loadingCue,
      cue: decision.largeJumpWarning || decision.progressionNote,
    });
  }

  // Honest Session Grading (Fixes P1-12: 1 set @ RPE 10 will NEVER get B+!)
  const hadPainOrFail = todaysSets.some(
    (s) => s.safetyFlag === 'pain' || s.safetyFlag === 'failed' || s.actualReps === 0
  );
  const sessionGrade =
    completionRatePct < 50 || todaysSets.length < 4
      ? 'Partial'
      : hadPainOrFail
      ? 'B'
      : completionRatePct >= 80 && avgRpe >= 7.4 && avgRpe <= 8.8
      ? 'A'
      : completionRatePct >= 65 && avgRpe >= 7.0 && avgRpe <= 9.2
      ? 'A-'
      : avgRpe > 9.2
      ? 'B'
      : 'B+';

  const stimulusToFatigue =
    completionRatePct < 50
      ? `Partial Session (${todaysSets.length}/${prescribedTotal} sets · Avg RPE ${avgRpe.toFixed(1)})`
      : avgRpe >= 9.2
      ? `High Fatigue (Avg RPE ${avgRpe.toFixed(1)}) — Recovery Priority`
      : avgRpe >= 7.5
      ? `Optimal Hypertrophy Zone (Avg RPE ${avgRpe.toFixed(1)})`
      : `Conservative Effort (Avg RPE ${avgRpe.toFixed(1)})`;

  // Dynamic Next-Split Recommendation based on ACTUAL 72h history including today!
  const combinedLogs = [
    ...allHistoricalLogs.filter((l) => l.sessionId !== sessionId),
    ...todaysSets,
  ];
  const nextRec = recommendTodaysSplit(combinedLogs, profile, 'normal', Date.now() + 24 * 3600 * 1000);
  const nextRecommendedSplit = nextRec.isRestDayRecommended
    ? 'Rest / Zone-2 Recovery'
    : `${nextRec.recommendedLabel} (~${nextRec.avgRecovery}% readiness tomorrow)`;

  const readyToProgress = exerciseBreakdown.filter((e) => e.weightVerdict === 'Ready to Progress ↑');
  const safetyHolds = exerciseBreakdown.filter(
    (e) => e.weightVerdict === 'Safety Hold (Pain/Form)' || e.weightVerdict === 'Trim / Hold Safely'
  );

  const keyTakeaway =
    completionRatePct < 50
      ? `Partial ${split.toUpperCase()} session logged (${todaysSets.length}/${prescribedTotal} sets). Loads are held steady until full working volume is completed cleanly.`
      : safetyHolds.length > 0
      ? `Safety/fatigue flag on ${safetyHolds.map((s) => s.exerciseName).join(', ')} — protect joints and reset those loads next session.`
      : readyToProgress.length > 0
      ? `${readyToProgress.length} lift(s) unlocked Double Progression (${readyToProgress
          .map((r) => r.exerciseName)
          .slice(0, 2)
          .join(', ')}).`
      : `Solid ${split.toUpperCase()} execution (${todaysSets.length}/${prescribedTotal} sets @ avg RPE ${avgRpe.toFixed(
          1
        )}) — hold loads and chase +1 rep next session.`;

  const recoveryAdvice = `${
    externalGymMode
      ? 'Spend 5 minutes on mobility decompression and light cardio cooldown before leaving the gym.'
      : 'Spend 5 minutes on the Impulse IT7004 Stretch Trainer (plus 5 min easy Gymost Bike flush after lower work) before leaving Riversails.'
  } Hit ~35–40 g protein within 2 hours and aim for 7.5–8h sleep. Next recommended session: ${nextRecommendedSplit}.`;

  const deterministicVolumeLine =
    totalVolumeKg > 0 && totalCardioMinutes > 0
      ? `Logged ${todaysSets.length}/${prescribedTotal} sets: ${totalVolumeKg.toLocaleString()} kg lifting tonnage${volumeDeltaText} plus ${totalCardioMinutes} min cardio.`
      : totalCardioMinutes > 0
      ? `Logged ${totalCardioMinutes} minutes of cardio across ${cardioSets.length} block(s).`
      : `Logged ${todaysSets.length}/${prescribedTotal} working sets across ${exerciseIds.length} exercise(s) for ${totalVolumeKg.toLocaleString()} kg total tonnage${volumeDeltaText}.`;

  const prLine =
    prsHit.length > 0
      ? ` New 4-week e1RM PRs: ${prsHit.join('; ')}.`
      : prior4Weeks.length === 0
      ? ' Baseline benchmarks recorded for future progression tracking.'
      : '';

  let fallbackReason: string | undefined;

  if (apiKey.trim() && todaysSets.length > 0) {
    try {
      const activeEquipment = EQUIPMENT_INVENTORY.filter((s) =>
        externalGymMode ? true : s.scope === 'riversails'
      ).map((s) => `${s.shortName}: ${s.weightUnitNote}`);

      const perExerciseSummary = exerciseBreakdown.map((b, idx) => ({
        exerciseId: b.exerciseId,
        exerciseName: b.exerciseName,
        setsCompleted: b.setsCompleted,
        prescribedSets: b.prescribedSets,
        topSet: b.topSetSummary,
        avgRpe: b.avgRpe,
        lockedVerdict: b.weightVerdict,
        lockedNextTarget: nextTargetsComputed[idx],
      }));

      const prompt = `You are an elite strength & hypertrophy coach inside ${
        externalGymMode ? 'a Full Commercial Gym' : 'Riversails Condominium Gym'
      }.
Write concise, honest coaching prose explaining these ALREADY VALIDATED deterministic workout metrics.
DO NOT invent different weights or contradict lockedNextTarget or lockedVerdict!

SESSION SUMMARY:
- Split: ${split.toUpperCase()}
- Completion: ${todaysSets.length}/${prescribedTotal} sets (${completionRatePct}%)
- Lifting Tonnage: ${totalVolumeKg} kg${volumeDeltaText}
- Cardio Minutes: ${totalCardioMinutes} min
- Avg RPE: ${avgRpe.toFixed(1)}
- Deterministic Grade: ${sessionGrade}
- Next Recommended Session: ${nextRecommendedSplit}
- 4-Week PRs: ${prsHit.join('; ') || 'None yet'}

LOCKED EXERCISE DECISIONS:
${JSON.stringify(perExerciseSummary, null, 2)}

ACTIVE GYM EQUIPMENT:
${activeEquipment.join('\n')}

Return JSON with concise coaching commentary matching the locked targets.`;

      const reviewSchema = {
        type: 'OBJECT',
        properties: {
          keyTakeaway: { type: 'STRING' },
          volumeAndPrSummary: { type: 'STRING' },
          performanceAndFatigueCritique: { type: 'STRING' },
          recoveryAndMobilityAdvice: { type: 'STRING' },
          improvementAndNextTargets: { type: 'STRING' },
          exerciseNotes: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                exerciseId: { type: 'STRING' },
                analysis: { type: 'STRING' },
              },
              required: ['exerciseId', 'analysis'],
            },
          },
        },
        required: [
          'keyTakeaway',
          'volumeAndPrSummary',
          'performanceAndFatigueCritique',
          'recoveryAndMobilityAdvice',
          'improvementAndNextTargets',
        ],
      };

      const aiRes = await callGeminiJson<{
        keyTakeaway: string;
        volumeAndPrSummary: string;
        performanceAndFatigueCritique: string;
        recoveryAndMobilityAdvice: string;
        improvementAndNextTargets: string;
        exerciseNotes?: Array<{ exerciseId: string; analysis: string }>;
      }>(apiKey, model, prompt, {
        responseSchema: reviewSchema,
        timeoutMs: 15000,
        signal,
      });

      const noteMap = new Map((aiRes.exerciseNotes ?? []).map((n) => [n.exerciseId, n.analysis]));
      const enrichedBreakdown = exerciseBreakdown.map((b) => ({
        ...b,
        analysis: (b.exerciseId && noteMap.get(b.exerciseId)?.trim()) || b.analysis,
      }));

      return {
        id: `fb_${sessionId}`,
        revision: 1,
        sessionId,
        createdAt: new Date().toISOString(),
        split,
        source: 'gemini',
        modelUsed: model,
        sessionGrade,
        completionRatePct,
        stimulusToFatigue,
        totalVolumeKg,
        totalCardioMinutes,
        totalSets: todaysSets.length,
        prescribedSets: prescribedTotal,
        avgRpe: Number(avgRpe.toFixed(1)),
        keyTakeaway: aiRes.keyTakeaway?.trim() || keyTakeaway,
        volumeAndPrSummary: aiRes.volumeAndPrSummary?.trim() || `${deterministicVolumeLine}${prLine}`,
        performanceAndFatigueCritique:
          aiRes.performanceAndFatigueCritique?.trim() ||
          `Completed ${todaysSets.length}/${prescribedTotal} sets at average RPE ${avgRpe.toFixed(1)}.`,
        exerciseBreakdown: enrichedBreakdown,
        recoveryAndMobilityAdvice: aiRes.recoveryAndMobilityAdvice?.trim() || recoveryAdvice,
        nextRecommendedSplit,
        improvementAndNextTargets:
          aiRes.improvementAndNextTargets?.trim() ||
          `Follow the validated load targets below on your next ${split.toUpperCase()} session.`,
        nextTargets: nextTargetsComputed,
        synced: false,
      };
    } catch (err) {
      fallbackReason =
        err instanceof Error
          ? `${err.message} — generated deterministic local review`
          : 'Gemini unavailable — generated deterministic local review';
    }
  } else {
    fallbackReason = 'Local progression coach (add Gemini API key in Settings for AI narrative)';
  }

  const critiqueLine =
    completionRatePct < 50
      ? `Only ${todaysSets.length} of ${prescribedTotal} prescribed sets were completed (${completionRatePct}%). Treating this as a partial session — all loads stay conservative so next session can build cleanly.`
      : avgRpe >= 9.2
      ? `Average RPE hit ${avgRpe.toFixed(
          1
        )} (high systemic/local fatigue). Protect your recovery window and keep early sets around RPE 7.5–8 next time.`
      : avgRpe >= 7.5
      ? `Average RPE landed right in the optimal hypertrophy zone (${avgRpe.toFixed(
          1
        )}) across ${todaysSets.length}/${prescribedTotal} sets.`
      : `Average RPE stayed conservative (${avgRpe.toFixed(
          1
        )}) — pushing final sets to RPE 8–8.5 next session will drive stronger progression.`;

  return {
    id: `fb_${sessionId}`,
    revision: 1,
    sessionId,
    createdAt: new Date().toISOString(),
    split,
    source: 'offline-coach',
    modelUsed: apiKey.trim() ? `${model} (local fallback)` : 'Riversails Deterministic Coach',
    fallbackReason,
    sessionGrade,
    completionRatePct,
    stimulusToFatigue,
    totalVolumeKg,
    totalCardioMinutes,
    totalSets: todaysSets.length,
    prescribedSets: prescribedTotal,
    avgRpe: Number(avgRpe.toFixed(1)),
    keyTakeaway,
    volumeAndPrSummary: `${deterministicVolumeLine}${prLine}`,
    performanceAndFatigueCritique: critiqueLine,
    exerciseBreakdown,
    recoveryAndMobilityAdvice: recoveryAdvice,
    nextRecommendedSplit,
    improvementAndNextTargets: `Next ${split.toUpperCase()} session: follow the unified Riversails plate/pin targets below (100% synced with your next-day workout planner).`,
    nextTargets: nextTargetsComputed,
    synced: false,
  };
}

/**
 * Evaluates a recorded/uploaded set clip using Hybrid Pose Telemetry + Gemini Multimodal Vision,
 * falling back cleanly to deterministic on-device pose assessment when offline or without an API key.
 */
export async function analyzeExerciseFormWithGemini(params: {
  exercise: Exercise;
  analyzed: AnalyzedVideoData;
  captureMode: 'camera' | 'upload';
  apiKey: string;
  model: string;
  userNotes?: string;
  signal?: AbortSignal;
}): Promise<FormCheckReport> {
  const { exercise, analyzed, captureMode, apiKey, model, userNotes, signal } = params;
  const station = STATION_MAP[exercise.stationId];
  const offlineFallback = buildOfflinePoseAssessment(exercise, analyzed);
  const reportId = `fc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  let fallbackReason: string | undefined;

  if (apiKey.trim() && analyzed.visionFramesBase64.length > 0) {
    const prompt = [
      `You are the Riversails Condominium Gym AI Biomechanics & Strength Form Coach.`,
      `Evaluate the user's technique strictly from the ${analyzed.visionFramesBase64.length} sequential keyframe photos attached and the measured pose telemetry below.`,
      ``,
      `EXERCISE: ${exercise.name} (${exercise.movementPattern})`,
      `CONDO GYM STATION: ${station?.name ?? exercise.stationId} — ${station?.brandModel ?? ''}`,
      `SETUP REFERENCE: Bench="${exercise.setup.benchAngle ?? 'N/A'}" | Seat="${exercise.setup.seatHeight ?? 'N/A'}" | Pulley/Rack="${exercise.setup.pulleyLevel ?? 'N/A'}" | Attachment="${exercise.setup.attachment ?? 'N/A'}"`,
      `TARGET STEPS: ${exercise.steps.map((s) => `${s.phase}: ${s.instruction}`).join(' | ')}`,
      `KNOWN MISTAKES TO WATCH: ${exercise.commonMistakes.join(' ; ')}`,
      `SAFETY CUES: ${exercise.safetyCues.join(' ; ')}`,
      userNotes?.trim() ? `USER NOTE/CONCERN: ${userNotes.trim()}` : '',
      ``,
      `ON-DEVICE MEDIAPIPE TELEMETRY:`,
      `- Duration: ${analyzed.durationSec}s | Est. Reps: ${analyzed.metrics.estimatedReps} | Avg Tempo: ${analyzed.metrics.tempoSecondsPerRep ?? 'N/A'}s/rep`,
      `- ${analyzed.metrics.primaryAngleLabel}: min=${analyzed.metrics.minPrimaryAngleDeg ?? 'N/A'}°, max=${analyzed.metrics.maxPrimaryAngleDeg ?? 'N/A'}°, ROM=${analyzed.metrics.romDegrees ?? 'N/A'}°`,
      `- L/R Symmetry Diff: ${analyzed.metrics.symmetryDiffDeg ?? 'N/A'}° | Joint Visibility: ${analyzed.metrics.landmarkVisibilityPct}%`,
      ``,
      `FRAMES ATTACHED IN CHRONOLOGICAL ORDER:`,
      analyzed.visionFramesBase64
        .map((f, idx) => `Frame ${idx + 1}: ${f.label} at ${f.timestampSec}s`)
        .join('\n'),
      ``,
      `RULES: Be honest — if camera angle, lighting, or body obstruction hides any joint, state that clearly in cameraAngleFeedback instead of guessing. Give practical cues specific to this Riversails machine/equipment.`,
    ]
      .filter(Boolean)
      .join('\n');

    const extraParts: Array<Record<string, unknown>> = analyzed.visionFramesBase64.map((f) => ({
      inline_data: {
        mime_type: 'image/jpeg',
        data: f.base64Jpeg,
      },
    }));

    const formSchema = {
      type: 'OBJECT',
      properties: {
        overallScore: { type: 'NUMBER' },
        verdict: {
          type: 'STRING',
          enum: ['Dialed In', 'Solid Form', 'Minor Tune-Up', 'Fix Priority Cue'],
        },
        cameraAngleFeedback: { type: 'STRING' },
        equipmentSetupCheck: { type: 'STRING' },
        phaseBreakdown: {
          type: 'OBJECT',
          properties: {
            setupAndStart: { type: 'STRING' },
            eccentricAndDepth: { type: 'STRING' },
            concentricAndLockout: { type: 'STRING' },
          },
          required: ['setupAndStart', 'eccentricAndDepth', 'concentricAndLockout'],
        },
        whatLookedGood: { type: 'ARRAY', items: { type: 'STRING' } },
        priorityFixes: { type: 'ARRAY', items: { type: 'STRING' } },
        nextSetCue: { type: 'STRING' },
      },
      required: [
        'overallScore',
        'verdict',
        'cameraAngleFeedback',
        'equipmentSetupCheck',
        'phaseBreakdown',
        'whatLookedGood',
        'priorityFixes',
        'nextSetCue',
      ],
    };

    try {
      const aiRes = await callGeminiJson<{
        overallScore: number;
        verdict: FormVerdict;
        cameraAngleFeedback: string;
        equipmentSetupCheck: string;
        phaseBreakdown: {
          setupAndStart: string;
          eccentricAndDepth: string;
          concentricAndLockout: string;
        };
        whatLookedGood: string[];
        priorityFixes: string[];
        nextSetCue: string;
      }>(apiKey, model, prompt, {
        responseSchema: formSchema,
        extraParts,
        timeoutMs: 28000,
        signal,
        maxRetries: 1,
      });

      const score = Math.min(100, Math.max(35, Math.round(aiRes.overallScore || offlineFallback.overallScore)));
      const source =
        analyzed.poseEngineStatus === 'mediapipe-ready' ? 'hybrid-gemini-vision' : 'gemini-vision';

      return {
        id: reportId,
        createdAt: new Date().toISOString(),
        exerciseId: exercise.id,
        exerciseName: exercise.name,
        stationName: station?.shortName ?? exercise.stationId,
        captureMode,
        durationSec: analyzed.durationSec,
        source,
        modelUsed: model,
        overallScore: score,
        verdict: aiRes.verdict || offlineFallback.verdict,
        metrics: analyzed.metrics,
        cameraAngleFeedback: aiRes.cameraAngleFeedback || offlineFallback.cameraAngleFeedback,
        equipmentSetupCheck: aiRes.equipmentSetupCheck || offlineFallback.equipmentSetupCheck,
        phaseBreakdown: aiRes.phaseBreakdown || offlineFallback.phaseBreakdown,
        whatLookedGood:
          Array.isArray(aiRes.whatLookedGood) && aiRes.whatLookedGood.length > 0
            ? aiRes.whatLookedGood
            : offlineFallback.whatLookedGood,
        priorityFixes:
          Array.isArray(aiRes.priorityFixes) && aiRes.priorityFixes.length > 0
            ? aiRes.priorityFixes
            : offlineFallback.priorityFixes,
        nextSetCue: aiRes.nextSetCue || offlineFallback.nextSetCue,
        startSnapshotUrl: analyzed.startSnapshotUrl,
        depthSnapshotUrl: analyzed.depthSnapshotUrl,
        peakSnapshotUrl: analyzed.peakSnapshotUrl,
      };
    } catch (err) {
      fallbackReason =
        err instanceof Error
          ? `${err.message} — used on-device pose analysis`
          : 'Gemini unavailable — used on-device pose analysis';
    }
  } else {
    fallbackReason = apiKey.trim()
      ? 'No decodable keyframes extracted'
      : 'On-device pose coach (add Gemini API key in Gym & Sync for visual AI critique)';
  }

  return {
    id: reportId,
    createdAt: new Date().toISOString(),
    exerciseId: exercise.id,
    exerciseName: exercise.name,
    stationName: station?.shortName ?? exercise.stationId,
    captureMode,
    durationSec: analyzed.durationSec,
    source: 'offline-pose',
    modelUsed: apiKey.trim() ? `${model} (offline pose fallback)` : 'MediaPipe Pose + Biomechanics Coach',
    fallbackReason,
    overallScore: offlineFallback.overallScore,
    verdict: offlineFallback.verdict,
    metrics: analyzed.metrics,
    cameraAngleFeedback: offlineFallback.cameraAngleFeedback,
    equipmentSetupCheck: offlineFallback.equipmentSetupCheck,
    phaseBreakdown: offlineFallback.phaseBreakdown,
    whatLookedGood: offlineFallback.whatLookedGood,
    priorityFixes: offlineFallback.priorityFixes,
    nextSetCue: offlineFallback.nextSetCue,
    startSnapshotUrl: analyzed.startSnapshotUrl,
    depthSnapshotUrl: analyzed.depthSnapshotUrl,
    peakSnapshotUrl: analyzed.peakSnapshotUrl,
  };
}
