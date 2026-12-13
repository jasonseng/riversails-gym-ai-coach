import {
  EQUIPMENT_INVENTORY,
  roundToAvailableWeight,
  STATION_MAP,
  stepAvailableWeight,
} from '../data/equipmentInventory';
import { EXERCISE_MAP, getAvailableExercises } from '../data/exercises';
import { formatRiversailsLoadingCue } from '../engine/dailyPlanner';
import type {
  AICoachingFeedback,
  Exercise,
  ExerciseReviewBreakdown,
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

  const kgMatches = Array.from(lower.matchAll(/(\d+(?:\.\d+)?)\s*kg/g)).map((m) => Number(m[1]));
  const mentionedOnlyFree = lower.includes('only') || lower.includes('free');

  const validCandidates = candidatePool.filter((ex) => !blockedStations.has(ex.stationId));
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
    }.${weightNote} (Tip: add your Gemini API key in Gym & Sync to enable live gemini-3.8-flash reasoning.)`,
    source: 'offline-coach',
  };
}

/**
 * Generates an optional AI-enhanced Pre-Workout Game Plan right before starting today's session.
 */
export async function getAiPreWorkoutNote(params: {
  split: SplitType;
  plannedExercises: Array<{ name: string; weightKg: number; repRange: [number, number]; note: string }>;
  recentLogs: LoggedSet[];
  apiKey: string;
  model?: string;
}): Promise<{ coachNote: string; topFocus: string; weightSelectionTip: string } | null> {
  if (!params.apiKey.trim()) return null;
  try {
    const prompt = `You are a concise, elite personal strength coach inside Riversails Condominium Gym.
The athlete is about to start today's ${params.split.toUpperCase()} workout.
PLANNED EXERCISES:
${JSON.stringify(params.plannedExercises, null, 2)}

RECENT LOGS & FORM NOTES (last 15 sets):
${JSON.stringify(
  params.recentLogs.slice(-15).map((s) => ({
    date: s.timestamp.slice(0, 10),
    ex: s.exerciseName,
    kg: s.actualWeightKg,
    reps: s.actualReps,
    rpe: s.rpe,
    notes: s.notes,
  })),
  null,
  2
)}

Return ONLY valid JSON:
{
  "coachNote": "2-3 sentence tailored pre-workout briefing referencing their recent lifts/notes.",
  "topFocus": "1 crisp primary execution focus for today's workout.",
  "weightSelectionTip": "1-2 sentence practical rule on choosing weights across Set 1 to Set 4 today."
}`;

    return await callGeminiJson<{
      coachNote: string;
      topFocus: string;
      weightSelectionTip: string;
    }>(params.apiKey, params.model || 'gemini-3.8-flash', prompt);
  } catch {
    return null;
  }
}

/**
 * Generates a comprehensive Post-Workout AI Coaching Review (`gemini-3.8-flash` + rich local engine)
 * including Executive Scorecard, Volume & PR breakdown, Exercise-by-Exercise Weight/Form Analysis,
 * Recovery & Mobility advice, and Exact Next-Session Loading Targets.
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

  const totalVolumeKg = Math.round(
    todaysSets.reduce((sum, s) => sum + Math.max(1, s.actualWeightKg) * s.actualReps, 0)
  );
  const avgRpe =
    todaysSets.reduce((sum, s) => sum + s.rpe, 0) / Math.max(1, todaysSets.length);

  // Compare total session volume to average of prior sessions of the same split
  const priorSameSplitSessionIds = Array.from(
    new Set(
      allHistoricalLogs
        .filter((l) => l.sessionId !== sessionId && l.split === split)
        .map((l) => l.sessionId)
    )
  );
  let volumeDeltaText = '';
  if (priorSameSplitSessionIds.length > 0) {
    const priorVolumes = priorSameSplitSessionIds.map((sid) =>
      allHistoricalLogs
        .filter((l) => l.sessionId === sid)
        .reduce((sum, s) => sum + Math.max(1, s.actualWeightKg) * s.actualReps, 0)
    );
    const avgPriorVol = priorVolumes.reduce((a, b) => a + b, 0) / priorVolumes.length;
    if (avgPriorVol > 0) {
      const pct = Math.round(((totalVolumeKg - avgPriorVol) / avgPriorVol) * 100);
      volumeDeltaText =
        pct >= 0
          ? ` That's +${pct}% vs your recent ${split.toUpperCase()} average (${Math.round(avgPriorVol).toLocaleString()} kg).`
          : ` That's ${pct}% vs your recent ${split.toUpperCase()} average (${Math.round(avgPriorVol).toLocaleString()} kg).`;
    }
  }

  const prsHit: string[] = [];
  const exerciseBreakdown: ExerciseReviewBreakdown[] = [];
  const nextTargetsComputed: AICoachingFeedback['nextTargets'] = [];

  for (const exId of exerciseIds) {
    const ex = EXERCISE_MAP[exId];
    const exSets = todaysSets.filter((s) => s.exerciseId === exId);
    const exHistory = prior4Weeks.filter((s) => s.exerciseId === exId);

    const bestSet = exSets.reduce((best, cur) =>
      cur.actualWeightKg * (1 + cur.actualReps / 30) >
      best.actualWeightKg * (1 + best.actualReps / 30)
        ? cur
        : best
    );
    const bestE1rmToday = bestSet.actualWeightKg * (1 + bestSet.actualReps / 30);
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
    const maxReps = Math.max(...exSets.map((s) => s.actualReps));
    const exAvgRpe = exSets.reduce((sum, s) => sum + s.rpe, 0) / Math.max(1, exSets.length);
    const maxRange = ex?.repRange[1] ?? 12;
    const minRange = ex?.repRange[0] ?? 8;
    const repDrop = exSets[0].actualReps - exSets[exSets.length - 1].actualReps;
    const exNotes = exSets
      .map((s) => s.notes.trim())
      .filter(Boolean)
      .join('; ');

    let weightVerdict: ExerciseReviewBreakdown['weightVerdict'] = 'Spot On';
    let exAnalysis = '';
    let nextWeight = lastWeight;
    let nextRepTarget = `${minRange}–${maxRange}`;
    let cue = 'Hold weight, push +1 rep per set with clean 3-second eccentric control.';

    if (ex && !ex.isBodyweight && !ex.isCardio) {
      if (minReps >= maxRange && exAvgRpe <= 8.5) {
        weightVerdict = 'Too Light — Bump Up';
        nextWeight = stepAvailableWeight(lastWeight, ex.stationId, 1);
        nextRepTarget = `${minRange}–${minRange + 2}`;
        cue = `Double progression unlocked! Jump to ${nextWeight} kg next session and own ${minRange}–${minRange + 2} reps.`;
        exAnalysis = `You cleared the top of the rep range (${minReps}–${maxReps} reps) at manageable effort (avg RPE ${exAvgRpe.toFixed(1)}). Ready to graduate to the next Riversails increment (${nextWeight} kg).`;
      } else if (exAvgRpe >= 9.3 || minReps < minRange) {
        weightVerdict = 'Too Heavy — Trim Slightly';
        nextWeight =
          minReps < minRange
            ? stepAvailableWeight(lastWeight, ex.stationId, -1)
            : roundToAvailableWeight(lastWeight, ex.stationId, 'nearest');
        nextRepTarget = `${minRange}–${maxRange}`;
        cue =
          nextWeight < lastWeight
            ? `Step back to ${nextWeight} kg to restore clean ${minRange}–${maxRange} reps @ RPE 8–8.5.`
            : `Keep ${nextWeight} kg, add +30s rest between sets, and stop 1 rep before breakdown.`;
        exAnalysis = `High strain detected (avg RPE ${exAvgRpe.toFixed(1)}${
          minReps < minRange ? `, dipped below ${minRange} target reps` : ''
        }).${repDrop >= 3 ? ` Rep drop-off of ${repDrop} reps across sets indicates short rest or slight overloading.` : ''}`;
      } else if (exAvgRpe <= 7.2) {
        weightVerdict = 'Too Light — Bump Up';
        nextWeight = stepAvailableWeight(lastWeight, ex.stationId, 1);
        cue = `Load felt conservative (RPE ${exAvgRpe.toFixed(1)}) — test ${nextWeight} kg on Set 1 next time.`;
        exAnalysis = `Consistent reps (${minReps}–${maxReps}) with 3+ reps left in reserve (avg RPE ${exAvgRpe.toFixed(1)}). Pushing closer to RPE 8–8.5 or stepping to ${nextWeight} kg will unlock faster hypertrophy.`;
      } else {
        weightVerdict = repDrop <= 1 ? 'Spot On' : 'Solid Build';
        exAnalysis = `Dialed-in weight selection at ${lastWeight} kg (${minReps}–${maxReps} reps @ avg RPE ${exAvgRpe.toFixed(1)}).${
          repDrop >= 2
            ? ` Small ${repDrop}-rep fade on final sets is normal — rest the full ${ex.defaultRestSeconds}s to keep output high.`
            : ' Excellent rep stability across every working set.'
        }`;
      }
    } else {
      exAnalysis = `Logged ${exSets.length} set(s) averaging RPE ${exAvgRpe.toFixed(1)}. Maintain strict range of motion and progressive volume.`;
    }

    if (exNotes) {
      exAnalysis += ` Your note: "${exNotes}".`;
    }

    exerciseBreakdown.push({
      exerciseName: ex?.name ?? bestSet.exerciseName,
      setsCompleted: exSets.length,
      topSetSummary: `${bestSet.actualWeightKg} kg × ${bestSet.actualReps} @ RPE ${bestSet.rpe}`,
      avgRpe: Number(exAvgRpe.toFixed(1)),
      weightVerdict,
      analysis: exAnalysis,
    });

    nextTargetsComputed.push({
      exerciseName: ex?.name ?? bestSet.exerciseName,
      nextWeightKg: nextWeight,
      nextRepTarget,
      loadingCue: ex
        ? formatRiversailsLoadingCue(nextWeight, ex.stationId, ex.isPerHand)
        : `${nextWeight} kg`,
      cue,
    });
  }

  // Grade & Stimulus-to-Fatigue verdict
  const sessionGrade =
    todaysSets.length >= 10 && avgRpe >= 7.5 && avgRpe <= 8.8
      ? 'A'
      : todaysSets.length >= 6 && avgRpe >= 7.2 && avgRpe <= 9.2
      ? 'A-'
      : avgRpe > 9.3
      ? 'B+'
      : 'B+';

  const stimulusToFatigue =
    avgRpe >= 9.2
      ? `High Fatigue (Avg RPE ${avgRpe.toFixed(1)}) — Recovery Priority`
      : avgRpe >= 7.6
      ? `Optimal Hypertrophy Zone (Avg RPE ${avgRpe.toFixed(1)})`
      : `Conservative / RIR High (Avg RPE ${avgRpe.toFixed(1)})`;

  const recoveryBySplit: Record<SplitType, string> = {
    push: 'Spend 5 minutes on the Impulse IT7004 Stretch Trainer (chest & thoracic opener) before leaving Riversails. Expect 48–72h pec/delt recovery — hit ~35–40 g protein within 2 hours and hydrate well. Next optimal Push session: in 3–4 days (Pull is primed tomorrow!).',
    pull: 'Decompress lats and upper back for 5 minutes on the Impulse IT7004 Stretch Trainer + light forearm stretches. Expect 48–72h lat/biceps recovery — aim for 7.5–8h sleep and ~1.8–2.2 g/kg daily protein. Legs & Core are fresh for your next session!',
    legs: 'Do a 5-minute easy 85 RPM cooldown flush on the Gymost Recumbent/Upright Bike + 5 minutes on the Impulse IT7004 Stretch Trainer (hamstrings, glute figure-4, hip flexors) to reduce 48h DOMS. Prioritize carbs + 40 g protein post-session; give quads/hamstrings a full 72h before heavy lower loading.',
    upper: 'Cool down with 5 minutes of shoulder & thoracic mobility on the Impulse IT7004 Stretch Trainer. Upper movers will recover over 48–72h — lower body or Zone-2 Incline Treadmill walk fits cleanly tomorrow.',
    lower: 'Flush legs with 5 minutes easy cycling on the Gymost Bike + Impulse IT7004 posterior-chain stretch circuit. Refuel with protein + electrolytes and allow 72h recovery before next heavy hinge/squat.',
    full_body: 'Complete a 5-minute full-body stretch on the Impulse IT7004 Stretch Trainer. Since both upper and lower tissues were stimulated, take a rest or Zone-2 cardio day tomorrow before repeating in 48–72h.',
  };

  if (apiKey.trim() && todaysSets.length > 0) {
    try {
      const stationSpecs = EQUIPMENT_INVENTORY.filter((s) => s.scope === 'riversails').map(
        (s) => `${s.shortName}: ${s.weightUnitNote}`
      );
      const prompt = `You are an elite 1-on-1 strength & hypertrophy coach inside Riversails Condominium Gym.
Deliver a DETAILED, thorough, encouraging yet honest post-workout review, analysis, and coaching plan for today's ${split.toUpperCase()} session.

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
  "sessionGrade": "e.g. A, A-, B+",
  "stimulusToFatigue": "short 4-7 word rating with avg RPE",
  "volumeAndPrSummary": "Detailed 3-4 sentence volume, tonnage trend, and PR breakdown.",
  "performanceAndFatigueCritique": "Deep 3-4 sentence analysis of RPE pacing, rep consistency across sets, weight-selection accuracy, and form notes.",
  "exerciseBreakdown": [
    {
      "exerciseName": "exact exercise name",
      "setsCompleted": number,
      "topSetSummary": "e.g. 50 kg x 10 @ RPE 8.5",
      "avgRpe": number,
      "weightVerdict": "Spot On" | "Too Light — Bump Up" | "Too Heavy — Trim Slightly" | "Solid Build",
      "analysis": "2 specific coaching sentences analyzing weight selection, rep drop-off, and form for this lift."
    }
  ],
  "recoveryAndMobilityAdvice": "Detailed 3 sentence post-workout cooldown (referencing Riversails Impulse IT7004 Stretch Trainer / Gymost bike/treadmill), 72h recovery timeline, and nutrition/sleep advice.",
  "improvementAndNextTargets": "Actionable 3 sentence strategy for the next session.",
  "nextTargets": [
    { "exerciseName": "string", "nextWeightKg": number, "nextRepTarget": "e.g. 8-10", "cue": "specific weight/technique cue" }
  ]
}`;

      const aiRes = await callGeminiJson<{
        sessionGrade?: string;
        stimulusToFatigue?: string;
        volumeAndPrSummary: string;
        performanceAndFatigueCritique: string;
        exerciseBreakdown?: ExerciseReviewBreakdown[];
        recoveryAndMobilityAdvice?: string;
        improvementAndNextTargets: string;
        nextTargets: AICoachingFeedback['nextTargets'];
      }>(apiKey, model, prompt);

      const mergedTargets =
        aiRes.nextTargets && aiRes.nextTargets.length > 0
          ? aiRes.nextTargets.map((t) => {
              const matchedComputed = nextTargetsComputed.find(
                (c) => c.exerciseName.toLowerCase() === t.exerciseName.toLowerCase()
              );
              return {
                ...t,
                loadingCue: t.loadingCue || matchedComputed?.loadingCue,
              };
            })
          : nextTargetsComputed;

      return {
        id: `fb_${Date.now()}`,
        sessionId,
        createdAt: new Date().toISOString(),
        split,
        source: 'gemini',
        modelUsed: model,
        sessionGrade: aiRes.sessionGrade || sessionGrade,
        stimulusToFatigue: aiRes.stimulusToFatigue || stimulusToFatigue,
        totalVolumeKg,
        totalSets: todaysSets.length,
        avgRpe: Number(avgRpe.toFixed(1)),
        volumeAndPrSummary: aiRes.volumeAndPrSummary,
        performanceAndFatigueCritique: aiRes.performanceAndFatigueCritique,
        exerciseBreakdown:
          aiRes.exerciseBreakdown && aiRes.exerciseBreakdown.length > 0
            ? aiRes.exerciseBreakdown
            : exerciseBreakdown,
        recoveryAndMobilityAdvice: aiRes.recoveryAndMobilityAdvice || recoveryBySplit[split],
        improvementAndNextTargets: aiRes.improvementAndNextTargets,
        nextTargets: mergedTargets,
        synced: false,
      };
    } catch {
      // Fallback cleanly to comprehensive local coach report below
    }
  }

  const prLine =
    prsHit.length > 0
      ? `New 4-week e1RM PRs unlocked on: ${prsHit.join('; ')}.`
      : prior4Weeks.length === 0
      ? 'Baseline Riversails benchmarks established across every lift — future sessions will track e1RM PRs and volume delta automatically.'
      : 'Strong volume consolidation right alongside your recent 4-week strength peaks.';

  const bumpedCount = exerciseBreakdown.filter((e) => e.weightVerdict === 'Too Light — Bump Up').length;
  const heavyCount = exerciseBreakdown.filter((e) => e.weightVerdict === 'Too Heavy — Trim Slightly').length;
  const weightAccuracyNote =
    bumpedCount > 0
      ? ` ${bumpedCount} lift(s) are ready to step up 1 real Riversails increment next session.`
      : heavyCount > 0
      ? ` ${heavyCount} lift(s) trended slightly heavy — trimming 1 increment or adding +30s rest will sharpen hypertrophy quality.`
      : ' Weight selection across all logged stations stayed tightly calibrated inside target RPE.';

  const fatigueLine =
    avgRpe >= 9.0
      ? `Average session RPE hit ${avgRpe.toFixed(
          1
        )} (high systemic & local fatigue). Protect your recovery window over the next 72 hours and keep early working sets at RPE 7.5–8 next time.${weightAccuracyNote}`
      : avgRpe >= 7.5
      ? `Average session RPE landed squarely in the optimal hypertrophy sweet spot (${avgRpe.toFixed(
          1
        )}). Your stimulus-to-fatigue ratio is dialed in for steady progressive overload.${weightAccuracyNote}`
      : `Average session RPE stayed conservative (${avgRpe.toFixed(
          1
        )}), leaving 2–3+ reps in reserve across sets. Push your final 2 working sets closer to RPE 8–8.5 next session to maximize mechanical tension.${weightAccuracyNote}`;

  return {
    id: `fb_${Date.now()}`,
    sessionId,
    createdAt: new Date().toISOString(),
    split,
    source: 'offline-coach',
    modelUsed: apiKey.trim() ? `${model} (offline fallback)` : 'Riversails Deep Progression Coach',
    sessionGrade,
    stimulusToFatigue,
    totalVolumeKg,
    totalSets: todaysSets.length,
    avgRpe: Number(avgRpe.toFixed(1)),
    volumeAndPrSummary: `Logged ${todaysSets.length} working sets across ${exerciseIds.length} exercise(s) for ${totalVolumeKg.toLocaleString()} kg total tonnage.${volumeDeltaText} ${prLine}`,
    performanceAndFatigueCritique: fatigueLine,
    exerciseBreakdown,
    recoveryAndMobilityAdvice: recoveryBySplit[split],
    improvementAndNextTargets: `Next ${split.toUpperCase()} session: follow the exact Riversails plate/pin targets below. On exercises crossing larger condo jumps (5 kg Smith steps, 20→25 kg DBs, or 6.8 kg Life Fitness plates), own a crisp 3-second eccentric and hit the top of the rep range on all sets before stepping up.`,
    nextTargets: nextTargetsComputed,
    synced: false,
  };
}
