import {
  EQUIPMENT_INVENTORY,
  roundToAvailableWeight,
  STATION_MAP,
  stepAvailableWeight,
} from '../data/equipmentInventory';
import { EXERCISE_MAP, getAvailableExercises } from '../data/exercises';
import type {
  AICoachingFeedback,
  Exercise,
  LoggedSet,
  SplitType,
} from '../types/gym';

export interface LiveSwapRecommendation {
  recommendedExerciseId: string;
  exerciseName: string;
  stationName: string;
  targetWeightKg: number;
  repRange: [number, number];
  tempo: string;
  setupCue: string;
  rationale: string;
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
  prompt: string
): Promise<T> {
  const response = await fetch(buildGeminiEndpoint(model, apiKey), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.35,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Gemini API HTTP ${response.status}: ${errText.slice(0, 140)}`);
  }

  const data = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  return JSON.parse(cleaned) as T;
}

/**
 * Real-Time Floor Constraint Swap ("What's Free Right Now?"):
 * Calls `gemini-3.8-flash` (with smart deterministic offline fallback) to pick the best
 * biomechanically matched Riversails exercise, exact available weight, reps & tempo.
 */
export async function getLiveConstraintSwap(params: {
  currentExercise: Exercise;
  currentWeightKg: number;
  currentRepRange: [number, number];
  constraintText: string;
  externalGymMode: boolean;
  apiKey: string;
  model?: string;
}): Promise<LiveSwapRecommendation> {
  const {
    currentExercise,
    currentWeightKg,
    currentRepRange,
    constraintText,
    externalGymMode,
    apiKey,
    model = 'gemini-3.8-flash',
  } = params;

  const catalog = getAvailableExercises(externalGymMode);
  const candidatePool = catalog.filter(
    (ex) =>
      ex.id !== currentExercise.id &&
      (ex.primaryMuscles.some((m) => currentExercise.primaryMuscles.includes(m)) ||
        currentExercise.alternatives.some((a) => a.exerciseId === ex.id))
  );

  // Try live Gemini call when API key is configured
  if (apiKey.trim()) {
    try {
      const compactCandidates = candidatePool.map((ex) => ({
        id: ex.id,
        name: ex.name,
        stationId: ex.stationId,
        station: STATION_MAP[ex.stationId]?.shortName,
        availableWeightsKg: STATION_MAP[ex.stationId]?.availableWeightsKg,
        primaryMuscles: ex.primaryMuscles,
        defaultRepRange: ex.repRange,
      }));

      const prompt = `You are an elite strength & hypertrophy coach inside Riversails Condominium Gym.
The athlete is scheduled to perform:
- Exercise: ${currentExercise.name} (id: ${currentExercise.id})
- Station: ${STATION_MAP[currentExercise.stationId]?.name}
- Target Load: ${currentWeightKg} kg (${currentExercise.isPerHand ? 'per hand' : 'total'})
- Target Reps: ${currentRepRange[0]}-${currentRepRange[1]}

LIVE GYM FLOOR CONSTRAINT FROM ATHLETE:
"${constraintText}"

AVAILABLE ALTERNATIVE EXERCISES (MUST choose an id from this list, or keep currentExercise.id if only the weight needs adjusting):
${JSON.stringify(compactCandidates, null, 2)}

Rules:
1. Respect EVERY station or dumbbell weight the athlete said is occupied/unavailable.
2. Round targetWeightKg to an EXACT number in the chosen station's availableWeightsKg list.
3. If using lighter dumbbells/cables than optimal, increase reps and slow tempo (e.g. "4-1-1-1") to preserve hypertrophy stimulus.
4. Return ONLY valid JSON with exact keys:
{
  "recommendedExerciseId": "string",
  "targetWeightKg": number,
  "repMin": number,
  "repMax": number,
  "tempo": "string",
  "setupCue": "string",
  "rationale": "string"
}`;

      const res = await callGeminiJson<{
        recommendedExerciseId: string;
        targetWeightKg: number;
        repMin: number;
        repMax: number;
        tempo: string;
        setupCue: string;
        rationale: string;
      }>(apiKey, model, prompt);

      const chosen = EXERCISE_MAP[res.recommendedExerciseId] || candidatePool[0] || currentExercise;
      const roundedKg = roundToAvailableWeight(res.targetWeightKg, chosen.stationId, 'nearest');

      return {
        recommendedExerciseId: chosen.id,
        exerciseName: chosen.name,
        stationName: STATION_MAP[chosen.stationId]?.shortName || chosen.stationId,
        targetWeightKg: roundedKg,
        repRange: [Math.max(5, Math.round(res.repMin)), Math.max(8, Math.round(res.repMax))],
        tempo: res.tempo || chosen.tempo,
        setupCue: res.setupCue || chosen.setup.pulleyLevel || chosen.setup.benchAngle || 'Standard setup',
        rationale: res.rationale,
        source: 'gemini',
      };
    } catch {
      // Fall through cleanly to offline biomechanical solver
    }
  }

  // Deterministic Offline Coach Solver parsing natural-language floor constraints
  const lower = constraintText.toLowerCase();
  const blockedStations = new Set<string>();
  if (lower.includes('smith')) blockedStations.add('bh-smith-machine');
  if (lower.includes('cable') || lower.includes('pulley')) blockedStations.add('bh-dual-cable');
  if (lower.includes('life fitness') || lower.includes('machine') || lower.includes('optima')) {
    blockedStations.add('life-fitness-multipress');
    blockedStations.add('life-fitness-lat-row');
    blockedStations.add('life-fitness-leg-ext-curl');
  }
  if (lower.includes('bench') && !lower.includes('only')) {
    blockedStations.add('dumbbells-benches');
  }

  // Check if user specified a max/available dumbbell weight like "only 15 kg" or "14kg free"
  const kgMatches = Array.from(lower.matchAll(/(\d+(?:\.\d+)?)\s*kg/g)).map((m) => Number(m[1]));
  const mentionedOnlyFree = lower.includes('only') || lower.includes('free');

  const validCandidates = candidatePool.filter((ex) => !blockedStations.has(ex.stationId));
  // Prefer station explicitly mentioned as free
  let picked = validCandidates[0] || candidatePool[0] || currentExercise;
  if (lower.includes('cable') && lower.includes('free')) {
    const cableMatch = validCandidates.find((ex) => ex.stationId === 'bh-dual-cable');
    if (cableMatch) picked = cableMatch;
  } else if ((lower.includes('dumbbell') || lower.includes('db')) && lower.includes('free')) {
    const dbMatch = validCandidates.find((ex) => ex.stationId === 'dumbbells-benches');
    if (dbMatch) picked = dbMatch;
  }

  const altMeta = currentExercise.alternatives.find((a) => a.exerciseId === picked.id);
  let computedWeight = altMeta
    ? altMeta.weightFactor > 0
      ? currentWeightKg * altMeta.weightFactor
      : picked.startingWeightKg
    : picked.startingWeightKg;

  // Adjust if user specifically mentioned an available lighter weight
  let newRepRange: [number, number] = [...picked.repRange];
  let newTempo = picked.tempo;
  let weightNote = '';

  if (kgMatches.length > 0 && mentionedOnlyFree) {
    const freeKg = kgMatches[kgMatches.length - 1];
    const stationRounded = roundToAvailableWeight(freeKg, picked.stationId, 'down');
    if (stationRounded < computedWeight && stationRounded > 0) {
      computedWeight = stationRounded;
      newRepRange = [picked.repRange[0] + 4, picked.repRange[1] + 4];
      newTempo = '4-1-1-1';
      weightNote = ` Adjusted to available ${stationRounded} kg with +4 reps & slow 4-1-1-1 eccentric pause to preserve hypertrophy tension.`;
    }
  } else {
    computedWeight = roundToAvailableWeight(computedWeight, picked.stationId, 'nearest');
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
    rationale: `Matched primary muscles (${picked.primaryMuscles.join(', ')}) on open station ${
      STATION_MAP[picked.stationId]?.shortName
    }.${weightNote} (Tip: add your Gemini API key in Settings to enable live gemini-3.8-flash reasoning.)`,
    source: 'offline-coach',
  };
}

/**
 * Generates Post-Workout AI Coaching Review (`gemini-3.8-flash`) using today's session
 * + 4-week history for those exact lifts.
 */
export async function getPostWorkoutReview(params: {
  sessionId: string;
  split: SplitType;
  todaysSets: LoggedSet[];
  allHistoricalLogs: LoggedSet[];
  apiKey: string;
  model?: string;
}): Promise<AICoachingFeedback> {
  const {
    sessionId,
    split,
    todaysSets,
    allHistoricalLogs,
    apiKey,
    model = 'gemini-3.8-flash',
  } = params;

  const fourWeeksAgoMs = Date.now() - 28 * 24 * 60 * 60 * 1000;
  const exerciseIds = Array.from(new Set(todaysSets.map((s) => s.exerciseId)));

  const prior4Weeks = allHistoricalLogs.filter(
    (l) =>
      l.sessionId !== sessionId &&
      exerciseIds.includes(l.exerciseId) &&
      Date.parse(l.timestamp) >= fourWeeksAgoMs
  );

  // Compute deterministic PR & volume metrics to ground both Gemini and Offline coach
  const totalVolumeKg = Math.round(
    todaysSets.reduce((sum, s) => sum + Math.max(1, s.actualWeightKg) * s.actualReps, 0)
  );
  const avgRpe =
    todaysSets.reduce((sum, s) => sum + s.rpe, 0) / Math.max(1, todaysSets.length);

  const prsHit: string[] = [];
  const nextTargetsComputed: AICoachingFeedback['nextTargets'] = [];

  for (const exId of exerciseIds) {
    const ex = EXERCISE_MAP[exId];
    const exSets = todaysSets.filter((s) => s.exerciseId === exId);
    const exHistory = prior4Weeks.filter((s) => s.exerciseId === exId);
    const bestE1rmToday = Math.max(
      ...exSets.map((s) => s.actualWeightKg * (1 + s.actualReps / 30))
    );
    const bestE1rmPrior =
      exHistory.length > 0
        ? Math.max(...exHistory.map((s) => s.actualWeightKg * (1 + s.actualReps / 30)))
        : 0;

    if (bestE1rmToday > bestE1rmPrior && bestE1rmPrior > 0) {
      prsHit.push(
        `${ex?.name ?? exId} (+${Math.round(bestE1rmToday - bestE1rmPrior)} kg est. 1RM)`
      );
    }

    const lastWeight = exSets[exSets.length - 1]?.actualWeightKg ?? ex?.startingWeightKg ?? 0;
    const minReps = Math.min(...exSets.map((s) => s.actualReps));
    const exAvgRpe = exSets.reduce((sum, s) => sum + s.rpe, 0) / Math.max(1, exSets.length);
    const maxRange = ex?.repRange[1] ?? 12;
    const minRange = ex?.repRange[0] ?? 8;

    let nextWeight = lastWeight;
    let nextRepTarget = `${minRange}–${maxRange}`;
    let cue = 'Hold weight, push +1 rep per set with clean 3s eccentric.';

    if (ex && !ex.isBodyweight && !ex.isCardio) {
      if (minReps >= maxRange && exAvgRpe <= 8.5) {
        nextWeight = stepAvailableWeight(lastWeight, ex.stationId, 1);
        nextRepTarget = `${minRange}–${minRange + 2}`;
        cue = `Step up to next Riversails increment (${nextWeight} kg) and own bottom-range reps.`;
      } else if (exAvgRpe >= 9.5) {
        nextWeight = roundToAvailableWeight(lastWeight, ex.stationId, 'nearest');
        nextRepTarget = `${minRange}–${maxRange}`;
        cue = 'High RPE fatigue — repeat weight focusing on crisp form & 120s rest.';
      }
    }

    nextTargetsComputed.push({
      exerciseName: ex?.name ?? exSets[0]?.exerciseName ?? exId,
      nextWeightKg: nextWeight,
      nextRepTarget,
      cue,
    });
  }

  if (apiKey.trim() && todaysSets.length > 0) {
    try {
      const stationSpecs = EQUIPMENT_INVENTORY.filter((s) => s.scope === 'riversails').map(
        (s) => `${s.shortName}: ${s.weightUnitNote}`
      );
      const prompt = `You are the athlete's personal strength & hypertrophy coach for Riversails Condominium Gym.
Analyze today's ${split.toUpperCase()} session against their 4-week lift history and real Riversails equipment increments.

TODAY'S LOGGED SETS (${todaysSets.length} sets, total volume ${totalVolumeKg} kg, avg RPE ${avgRpe.toFixed(1)}):
${JSON.stringify(
  todaysSets.map((s) => ({
    exercise: s.exerciseName,
    station: s.stationName,
    set: s.setNumber,
    targetKg: s.targetWeightKg,
    actualKg: s.actualWeightKg,
    reps: s.actualReps,
    rpe: s.rpe,
    notes: s.notes,
  })),
  null,
  2
)}

4-WEEK HISTORY FOR THESE LIFTS (${prior4Weeks.length} sets):
${JSON.stringify(
  prior4Weeks.slice(-24).map((s) => ({
    date: s.timestamp.slice(0, 10),
    exercise: s.exerciseName,
    kg: s.actualWeightKg,
    reps: s.actualReps,
    rpe: s.rpe,
  })),
  null,
  2
)}

RIVERSAILS GYM REAL WEIGHT INCREMENTS:
${stationSpecs.join('\n')}

Return ONLY valid JSON with exact keys:
{
  "volumeAndPrSummary": "Concise 2-3 sentence summary highlighting total volume, working sets, and PRs/milestones.",
  "performanceAndFatigueCritique": "Sharp 2-4 sentence critique of RPE management, rep drop-off, form notes, and 72h recovery implications.",
  "improvementAndNextTargets": "Actionable 2-3 sentence game plan for the next session.",
  "nextTargets": [
    { "exerciseName": "string", "nextWeightKg": number, "nextRepTarget": "e.g. 8-10", "cue": "short coaching cue" }
  ]
}`;

      const aiRes = await callGeminiJson<{
        volumeAndPrSummary: string;
        performanceAndFatigueCritique: string;
        improvementAndNextTargets: string;
        nextTargets: AICoachingFeedback['nextTargets'];
      }>(apiKey, model, prompt);

      return {
        id: `fb_${Date.now()}`,
        sessionId,
        createdAt: new Date().toISOString(),
        split,
        source: 'gemini',
        modelUsed: model,
        volumeAndPrSummary: aiRes.volumeAndPrSummary,
        performanceAndFatigueCritique: aiRes.performanceAndFatigueCritique,
        improvementAndNextTargets: aiRes.improvementAndNextTargets,
        nextTargets:
          aiRes.nextTargets && aiRes.nextTargets.length > 0
            ? aiRes.nextTargets
            : nextTargetsComputed,
        synced: false,
      };
    } catch {
      // Fallback cleanly to deterministic coach engine below
    }
  }

  const prLine =
    prsHit.length > 0
      ? `New 4-week e1RM PRs unlocked on: ${prsHit.join('; ')}.`
      : prior4Weeks.length === 0
      ? 'Baseline Riversails benchmarks established across all logged lifts — future sessions will track e1RM PRs automatically.'
      : 'Solid volume accumulation matching recent 4-week strength peaks.';

  const fatigueLine =
    avgRpe >= 9.0
      ? `Average session RPE hit ${avgRpe.toFixed(
          1
        )} (high central & local fatigue). Prioritize 72h recovery, 8h sleep, and avoid pushing secondary isolation sets to failure next session.`
      : avgRpe >= 7.5
      ? `Average session RPE landed right in the optimal hypertrophy zone (${avgRpe.toFixed(
          1
        )}). Rep stability and stimulus-to-fatigue ratio look dialed in.`
      : `Average session RPE was conservative (${avgRpe.toFixed(
          1
        )}). You have 2–3 reps in reserve on most sets — push closer to RPE 8–8.5 next session to trigger faster overload.`;

  const notesMentioned = todaysSets
    .filter((s) => s.notes.trim())
    .map((s) => `${s.exerciseName}: "${s.notes.trim()}"`)
    .slice(0, 2);

  return {
    id: `fb_${Date.now()}`,
    sessionId,
    createdAt: new Date().toISOString(),
    split,
    source: 'offline-coach',
    modelUsed: apiKey.trim() ? `${model} (offline fallback)` : 'Riversails Local Progression Coach',
    volumeAndPrSummary: `Logged ${todaysSets.length} working sets across ${exerciseIds.length} exercises for ${totalVolumeKg.toLocaleString()} kg total volume. ${prLine}`,
    performanceAndFatigueCritique: `${fatigueLine}${
      notesMentioned.length > 0 ? ` Form log check: ${notesMentioned.join(' | ')}.` : ''
    }`,
    improvementAndNextTargets: `Use exact Riversails double progression on your next ${split.toUpperCase()} day: lock in controlled 3-second eccentrics before jumping the larger 5 kg (Smith/20→25 kg DB) or 6.8 kg (Life Fitness) increments.`,
    nextTargets: nextTargetsComputed,
    synced: false,
  };
}
