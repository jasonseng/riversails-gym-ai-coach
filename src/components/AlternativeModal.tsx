import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Bot,
  CheckCircle2,
  Dumbbell,
  Loader2,
  Scale,
  Sparkles,
  X,
} from 'lucide-react';
import { roundToAvailableWeight, STATION_MAP } from '../data/equipmentInventory';
import { EXERCISE_MAP, getAvailableExercises, MUSCLE_LABELS } from '../data/exercises';
import { recalculateForOccupiedWeight } from '../engine/dailyPlanner';
import {
  getLiveConstraintSwap,
  type LiveSwapRecommendation,
} from '../services/geminiCoach';
import type { Exercise } from '../types/gym';

interface AlternativeModalProps {
  open: boolean;
  exercise: Exercise;
  currentWeightKg: number;
  currentRepRange: [number, number];
  externalGymMode: boolean;
  geminiApiKey: string;
  geminiModel: string;
  onClose: () => void;
  onApplySwap: (swap: {
    toExerciseId: string;
    customWeightKg?: number;
    customRepRange?: [number, number];
    customTempo?: string;
    reason: string;
  }) => void;
}

const QUICK_CONSTRAINTS = [
  'Smith machine is occupied; only cables & dumbbells free',
  '18 kg and 20 kg dumbbells are taken; only 14–16 kg DBs free',
  'Dual-Cable station is occupied; Life Fitness & benches free',
  'Life Fitness machine is taken; Smith & dumbbells available',
  'Shoulder feels tight today — need joint-friendly swap',
];

export const AlternativeModal: React.FC<AlternativeModalProps> = ({
  open,
  exercise,
  currentWeightKg,
  currentRepRange,
  externalGymMode,
  geminiApiKey,
  geminiModel,
  onClose,
  onApplySwap,
}) => {
  const [tab, setTab] = useState<'offline' | 'ai'>('offline');
  const [constraintText, setConstraintText] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiRec, setAiRec] = useState<LiveSwapRecommendation | null>(null);
  const [selectedAvailableKg, setSelectedAvailableKg] = useState<number>(currentWeightKg);

  const station = STATION_MAP[exercise.stationId];

  // Build 3-4 biomechanically equivalent offline replacements grouped by station
  const groupedAlternatives = useMemo(() => {
    const availCatalog = getAvailableExercises(externalGymMode);
    const seen = new Set<string>([exercise.id]);
    const list: Array<{
      altExercise: Exercise;
      reason: string;
      suggestedKg: number;
    }> = [];

    for (const alt of exercise.alternatives) {
      const ex = EXERCISE_MAP[alt.exerciseId];
      if (!ex || seen.has(ex.id)) continue;
      if (!externalGymMode && ex.scope === 'external') continue;
      seen.add(ex.id);
      const rawKg =
        alt.weightFactor > 0 ? currentWeightKg * alt.weightFactor : ex.startingWeightKg;
      list.push({
        altExercise: ex,
        reason: alt.reason,
        suggestedKg: roundToAvailableWeight(rawKg, ex.stationId, 'nearest'),
      });
    }

    // Pad up to 4 biomechanically similar exercises if fewer than 3 explicit alternatives
    if (list.length < 4) {
      for (const ex of availCatalog) {
        if (list.length >= 4) break;
        if (seen.has(ex.id)) continue;
        if (ex.primaryMuscles.some((m) => exercise.primaryMuscles.includes(m))) {
          seen.add(ex.id);
          list.push({
            altExercise: ex,
            reason: `Targets ${ex.primaryMuscles.map((m) => MUSCLE_LABELS[m]).join(' & ')} on ${
              STATION_MAP[ex.stationId]?.shortName
            }.`,
            suggestedKg: roundToAvailableWeight(ex.startingWeightKg, ex.stationId, 'nearest'),
          });
        }
      }
    }

    const byStation = new Map<string, typeof list>();
    for (const item of list) {
      const sName = STATION_MAP[item.altExercise.stationId]?.shortName || 'Other Station';
      const arr = byStation.get(sName) || [];
      arr.push(item);
      byStation.set(sName, arr);
    }
    return Array.from(byStation.entries());
  }, [exercise, currentWeightKg, externalGymMode]);

  // Weight-occupied recalculation preview
  const weightAdjustPreview = useMemo(() => {
    return recalculateForOccupiedWeight(currentWeightKg, selectedAvailableKg, currentRepRange);
  }, [currentWeightKg, selectedAvailableKg, currentRepRange]);

  if (!open) return null;

  const handleAskAi = async (customPrompt?: string) => {
    const query = (customPrompt ?? constraintText).trim();
    if (!query) return;
    setConstraintText(query);
    setAiLoading(true);
    try {
      const rec = await getLiveConstraintSwap({
        currentExercise: exercise,
        currentWeightKg,
        currentRepRange,
        constraintText: query,
        externalGymMode,
        apiKey: geminiApiKey,
        model: geminiModel,
      });
      setAiRec(rec);
    } finally {
      setAiLoading(false);
    }
  };

  const nearbyWeights = (station?.availableWeightsKg ?? []).filter(
    (w) => Math.abs(w - currentWeightKg) <= Math.max(10, currentWeightKg * 0.45) && w > 0
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-slate-800 bg-[#0e141d] sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-800/80 px-4 pb-3 pt-4">
          <div className="pr-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
              <ArrowLeftRight className="h-3 w-3" /> Swap / Machine Unavailable
            </div>
            <h3 className="mt-1.5 text-base font-bold text-white">{exercise.name}</h3>
            <p className="text-xs text-slate-400">
              Currently on {station?.shortName} · Target {currentWeightKg} kg ({currentRepRange[0]}–
              {currentRepRange[1]} reps)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-800/80 text-slate-300 hover:bg-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-2 border-b border-slate-800/80 bg-slate-950/60 p-2.5">
          <button
            type="button"
            onClick={() => setTab('offline')}
            className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition ${
              tab === 'offline'
                ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Dumbbell className="h-3.5 w-3.5" /> Instant Offline Swaps
          </button>
          <button
            type="button"
            onClick={() => setTab('ai')}
            className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition ${
              tab === 'ai'
                ? 'bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-500/20'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Bot className="h-3.5 w-3.5" /> Ask AI ("What's Free?")
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {tab === 'offline' ? (
            <>
              {/* Biomechanical Equivalents Grouped by Station */}
              {groupedAlternatives.map(([stationLabel, items]) => (
                <div key={stationLabel} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Available on {stationLabel}
                    </span>
                  </div>
                  {items.map(({ altExercise, reason, suggestedKg }) => (
                    <div
                      key={altExercise.id}
                      className="rounded-2xl border border-slate-800 bg-slate-900/75 p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-sm font-bold text-white">{altExercise.name}</div>
                          <p className="mt-0.5 text-xs text-slate-400">{reason}</p>
                          <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
                            <span className="rounded-lg bg-emerald-500/15 px-2 py-0.5 font-semibold text-emerald-300">
                              {altExercise.isBodyweight
                                ? 'Bodyweight'
                                : `${suggestedKg} kg${altExercise.isPerHand ? ' / hand' : ''}`}
                            </span>
                            <span className="rounded-lg bg-slate-800 px-2 py-0.5 text-slate-300">
                              {altExercise.repRange[0]}–{altExercise.repRange[1]} reps
                            </span>
                            {altExercise.setup.pulleyLevel && (
                              <span className="rounded-lg bg-cyan-500/15 px-2 py-0.5 text-cyan-300">
                                {altExercise.setup.pulleyLevel.split('(')[0].trim()}
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onApplySwap({
                              toExerciseId: altExercise.id,
                              customWeightKg: suggestedKg,
                              customRepRange: altExercise.repRange,
                              customTempo: altExercise.tempo,
                              reason: `Offline station swap (${stationLabel})`,
                            });
                            onClose();
                          }}
                          className="shrink-0 rounded-xl bg-emerald-500 px-3 py-2 text-xs font-bold text-slate-950 active:scale-95"
                        >
                          Use This
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ))}

              {/* Same Station, Weight Occupied? Quick Recalculator */}
              {!exercise.isBodyweight && !exercise.isCardio && nearbyWeights.length > 0 && (
                <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-3.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                    <Scale className="h-4 w-4" />
                    Same Exercise, Only Another Weight Free?
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Tap the free dumbbell/stack load below to auto-recalculate reps & tempo:
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {nearbyWeights.map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() => setSelectedAvailableKg(w)}
                        className={`min-h-[34px] rounded-lg px-2.5 text-xs font-bold transition ${
                          selectedAvailableKg === w
                            ? 'bg-amber-400 text-slate-950'
                            : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                        }`}
                      >
                        {w} kg
                      </button>
                    ))}
                  </div>
                  {selectedAvailableKg !== currentWeightKg && (
                    <div className="mt-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3">
                      <p className="text-xs text-slate-200">{weightAdjustPreview.explanation}</p>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="flex gap-2 text-xs font-bold">
                          <span className="text-emerald-300">
                            {weightAdjustPreview.newRepRange[0]}–{weightAdjustPreview.newRepRange[1]} reps
                          </span>
                          <span className="text-cyan-300">Tempo {weightAdjustPreview.newTempo}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onApplySwap({
                              toExerciseId: exercise.id,
                              customWeightKg: selectedAvailableKg,
                              customRepRange: weightAdjustPreview.newRepRange,
                              customTempo: weightAdjustPreview.newTempo,
                              reason: `Weight adjusted to free ${selectedAvailableKg} kg`,
                            });
                            onClose();
                          }}
                          className="rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-bold text-slate-950"
                        >
                          Apply Adjustment
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          ) : (
            /* AI LIVE FLOOR CONSTRAINTS TAB */
            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-200">
                  Tell {geminiModel} what&apos;s occupied or free right now:
                </label>
                <textarea
                  value={constraintText}
                  onChange={(e) => setConstraintText(e.target.value)}
                  rows={3}
                  placeholder='e.g. "Smith machine and 20 kg dumbbells are occupied; only dual cables and 14–16 kg dumbbells free"'
                  className="mt-1.5 w-full rounded-2xl border border-slate-700 bg-slate-950 p-3 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {QUICK_CONSTRAINTS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => void handleAskAi(chip)}
                    className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-1 text-left text-[11px] text-slate-300 hover:border-cyan-500/60 hover:text-cyan-200"
                  >
                    {chip}
                  </button>
                ))}
              </div>

              <button
                type="button"
                disabled={aiLoading || !constraintText.trim()}
                onClick={() => void handleAskAi()}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-cyan-400 px-4 text-sm font-extrabold text-slate-950 transition disabled:opacity-40"
              >
                {aiLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Recalculating with {geminiModel}...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" /> Recalculate Exercise, Weight & Tempo
                  </>
                )}
              </button>

              {aiRec && (
                <div className="rounded-2xl border border-cyan-500/40 bg-cyan-950/25 p-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                      <Sparkles className="h-3 w-3" />
                      {aiRec.source === 'gemini' ? `${geminiModel} Live Swap` : 'Smart Floor Solver'}
                    </span>
                    <span className="text-[11px] text-slate-400">{aiRec.stationName}</span>
                  </div>
                  <h4 className="mt-2 text-base font-extrabold text-white">{aiRec.exerciseName}</h4>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    <div className="rounded-xl bg-slate-950/80 p-2 text-center">
                      <div className="text-[10px] uppercase text-slate-400">Target Load</div>
                      <div className="text-sm font-extrabold text-emerald-300">
                        {aiRec.targetWeightKg} kg
                      </div>
                    </div>
                    <div className="rounded-xl bg-slate-950/80 p-2 text-center">
                      <div className="text-[10px] uppercase text-slate-400">Rep Range</div>
                      <div className="text-sm font-extrabold text-white">
                        {aiRec.repRange[0]}–{aiRec.repRange[1]}
                      </div>
                    </div>
                    <div className="rounded-xl bg-slate-950/80 p-2 text-center">
                      <div className="text-[10px] uppercase text-slate-400">Tempo</div>
                      <div className="text-sm font-extrabold text-cyan-300">{aiRec.tempo}</div>
                    </div>
                  </div>
                  <p className="mt-2.5 text-xs text-slate-300">
                    <strong className="text-white">Setup:</strong> {aiRec.setupCue}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{aiRec.rationale}</p>
                  <button
                    type="button"
                    onClick={() => {
                      onApplySwap({
                        toExerciseId: aiRec.recommendedExerciseId,
                        customWeightKg: aiRec.targetWeightKg,
                        customRepRange: aiRec.repRange,
                        customTempo: aiRec.tempo,
                        reason: aiRec.rationale,
                      });
                      onClose();
                    }}
                    className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 text-sm font-bold text-slate-950"
                  >
                    <CheckCircle2 className="h-4 w-4" /> Apply AI Swap to Today&apos;s Workout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
