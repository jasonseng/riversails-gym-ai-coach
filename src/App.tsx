import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CalendarDays,
  Cloud,
  CloudOff,
  Dumbbell,
  Flame,
  Loader2,
  Plus,
  Settings2,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { AlternativeModal } from './components/AlternativeModal';
import { EncyclopediaView } from './components/EncyclopediaView';
import { ExerciseDetailDrawer } from './components/ExerciseDetailDrawer';
import { GymSyncSettingsView } from './components/GymSyncSettingsView';
import { PostWorkoutReviewModal } from './components/PostWorkoutReviewModal';
import { PreWorkoutBriefCard } from './components/PreWorkoutBriefCard';
import { RestTimerBar } from './components/RestTimerBar';
import { ScheduleProgressView } from './components/ScheduleProgressView';
import { WorkoutExerciseCard } from './components/WorkoutExerciseCard';
import { STATION_MAP } from './data/equipmentInventory';
import { EXERCISE_MAP, getAvailableExercises } from './data/exercises';
import {
  buildDailyWorkoutPlan,
  buildPreWorkoutCoachingBrief,
  calculateMuscleRecovery72h,
  computeDoubleProgressionTarget,
  generateSampleHistoryLogs,
  recommendTodaysSplit,
  SPLIT_DEFINITIONS,
} from './engine/dailyPlanner';
import { getPostWorkoutReview } from './services/geminiCoach';
import { syncToGoogleSheets } from './services/sheetsSync';
import {
  hydrateFromIndexedDbIfNeeded,
  loadActiveDraft,
  loadFeedbackHistory,
  loadLoggedSets,
  loadSettings,
  saveActiveDraft,
  saveFeedbackHistory,
  saveLoggedSets,
  saveSettings,
  type ActiveDraft,
} from './services/storage';
import type {
  AICoachingFeedback,
  AppSettings,
  Exercise,
  LoggedSet,
  PlannedExercise,
  SplitType,
} from './types/gym';

type TabId = 'today' | 'encyclopedia' | 'schedule' | 'settings';

const SPLIT_TABS: SplitType[] = ['push', 'pull', 'legs', 'upper', 'lower', 'full_body'];

function getTodayDateKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('today');
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [logs, setLogs] = useState<LoggedSet[]>(() => loadLoggedSets());
  const [feedbackHistory, setFeedbackHistory] = useState<AICoachingFeedback[]>(() =>
    loadFeedbackHistory()
  );

  const recommended = useMemo(() => recommendTodaysSplit(logs), [logs]);

  const [draft, setDraft] = useState<ActiveDraft>(() => {
    const saved = loadActiveDraft();
    const today = getTodayDateKey();
    if (saved && saved.dateKey === today) return saved;
    return {
      sessionId: `sess_${today}_${Date.now().toString(36)}`,
      dateKey: today,
      split: recommendTodaysSplit(loadLoggedSets()).split,
      startedAtIso: new Date().toISOString(),
      swaps: {},
    };
  });

  // Modals & Drawers
  const [detailExercise, setDetailExercise] = useState<Exercise | null>(null);
  const [swapTarget, setSwapTarget] = useState<{
    originalId: string;
    exercise: Exercise;
    currentWeightKg: number;
    currentRepRange: [number, number];
  } | null>(null);
  const [activeReview, setActiveReview] = useState<AICoachingFeedback | null>(null);
  const [finishingWorkout, setFinishingWorkout] = useState(false);
  const [showAddExerciseModal, setShowAddExerciseModal] = useState(false);
  const [addSearch, setAddSearch] = useState('');

  // Sync state
  const [syncing, setSyncing] = useState(false);
  const [lastSyncMessage, setLastSyncMessage] = useState('');

  // Rest Timer state
  const [restTimer, setRestTimer] = useState<{
    remaining: number;
    total: number;
    exerciseName: string;
  }>({ remaining: 0, total: 0, exerciseName: '' });

  // Hydrate from IndexedDB fallback on boot (mobile offline protection)
  useEffect(() => {
    void hydrateFromIndexedDbIfNeeded().then((hydrated) => {
      if (hydrated.logs.length > logs.length) setLogs(hydrated.logs);
      if (hydrated.feedback.length > feedbackHistory.length) {
        setFeedbackHistory(hydrated.feedback);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Scroll to top cleanly when switching bottom navigation tabs
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [activeTab]);

  // Persist active draft changes
  useEffect(() => {
    saveActiveDraft(draft);
  }, [draft]);

  // Rest Timer tick
  useEffect(() => {
    if (restTimer.total <= 0 || restTimer.remaining <= 0) return;
    const timer = window.setInterval(() => {
      setRestTimer((prev) =>
        prev.remaining > 0 ? { ...prev, remaining: prev.remaining - 1 } : prev
      );
    }, 1000);
    return () => window.clearInterval(timer);
  }, [restTimer.total, restTimer.remaining]);

  const recoveryList = useMemo(() => calculateMuscleRecovery72h(logs), [logs]);

  // Historical logs excluding current active session (so double progression calculates off prior sessions)
  const priorLogs = useMemo(
    () => logs.filter((l) => l.sessionId !== draft.sessionId),
    [logs, draft.sessionId]
  );

  const todaysSets = useMemo(
    () => logs.filter((l) => l.sessionId === draft.sessionId),
    [logs, draft.sessionId]
  );

  const plannedExercises = useMemo<PlannedExercise[]>(() => {
    const base = buildDailyWorkoutPlan(
      draft.split,
      settings.externalGymMode,
      priorLogs,
      draft.swaps
    );
    const extras: PlannedExercise[] = [];
    for (const exId of draft.extraExerciseIds ?? []) {
      const ex = EXERCISE_MAP[exId];
      if (!ex) continue;
      const prog = computeDoubleProgressionTarget(ex.id, priorLogs);
      extras.push({
        exerciseId: ex.id,
        targetWeightKg: prog.targetWeightKg,
        sets: ex.defaultSets,
        repRange: prog.repRange,
        restSeconds: ex.defaultRestSeconds,
        tempo: ex.tempo,
        progressionNote: `Added finisher · ${prog.progressionNote}`,
      });
    }
    return [...base, ...extras];
  }, [draft.split, draft.swaps, draft.extraExerciseIds, settings.externalGymMode, priorLogs]);

  const todaysVolumeKg = useMemo(
    () =>
      Math.round(
        todaysSets.reduce((sum, s) => sum + Math.max(1, s.actualWeightKg) * s.actualReps, 0)
      ),
    [todaysSets]
  );

  const totalPrescribedSets = useMemo(
    () => plannedExercises.reduce((sum, p) => sum + p.sets, 0),
    [plannedExercises]
  );

  const preWorkoutBrief = useMemo(
    () => buildPreWorkoutCoachingBrief(draft.split, plannedExercises, recoveryList, priorLogs),
    [draft.split, plannedExercises, recoveryList, priorLogs]
  );

  const pendingSyncCount = useMemo(
    () =>
      logs.filter((l) => !l.synced).length +
      feedbackHistory.filter((f) => !f.synced).length,
    [logs, feedbackHistory]
  );

  const handleUpdateSettings = (next: AppSettings) => {
    setSettings(next);
    saveSettings(next);
  };

  const handleSwitchSplit = (split: SplitType) => {
    setDraft((prev) => ({
      ...prev,
      split,
      swaps: {},
    }));
  };

  const handleLogSet = (payload: {
    exercise: Exercise;
    setNumber: number;
    targetWeightKg: number;
    actualWeightKg: number;
    targetReps: number;
    actualReps: number;
    rpe: number;
    notes: string;
  }) => {
    const newSet: LoggedSet = {
      id: `set_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      sessionId: draft.sessionId,
      split: draft.split,
      exerciseId: payload.exercise.id,
      exerciseName: payload.exercise.name,
      stationName: STATION_MAP[payload.exercise.stationId]?.shortName || payload.exercise.stationId,
      setNumber: payload.setNumber,
      targetWeightKg: payload.targetWeightKg,
      actualWeightKg: payload.actualWeightKg,
      targetReps: payload.targetReps,
      actualReps: payload.actualReps,
      rpe: payload.rpe,
      notes: payload.notes,
      synced: false,
    };

    const updated = [...logs, newSet];
    setLogs(updated);
    saveLoggedSets(updated);

    if (payload.exercise.defaultRestSeconds > 0) {
      setRestTimer({
        remaining: payload.exercise.defaultRestSeconds,
        total: payload.exercise.defaultRestSeconds,
        exerciseName: payload.exercise.name,
      });
    }
  };

  const handleDeleteSet = (setId: string) => {
    const updated = logs.filter((s) => s.id !== setId);
    setLogs(updated);
    saveLoggedSets(updated);
  };

  const runSheetsSync = async (
    currentLogs: LoggedSet[],
    currentFeedback: AICoachingFeedback[],
    forceAll: boolean = false
  ) => {
    setSyncing(true);
    try {
      const res = await syncToGoogleSheets(
        settings.sheetsWebAppUrl,
        currentLogs,
        currentFeedback,
        forceAll
      );
      setLastSyncMessage(res.message);
      if (res.ok && (res.syncedSetsCount > 0 || res.syncedFeedbackCount > 0)) {
        const nextLogs = currentLogs.map((l) => ({ ...l, synced: true }));
        const nextFb = currentFeedback.map((f) => ({ ...f, synced: true }));
        setLogs(nextLogs);
        saveLoggedSets(nextLogs);
        setFeedbackHistory(nextFb);
        saveFeedbackHistory(nextFb);
        return { synced: true, message: res.message };
      }
      return { synced: res.ok, message: res.message };
    } finally {
      setSyncing(false);
    }
  };

  const handleFinishWorkout = async () => {
    if (todaysSets.length === 0) return;
    setFinishingWorkout(true);
    try {
      const fb = await getPostWorkoutReview({
        sessionId: draft.sessionId,
        split: draft.split,
        todaysSets,
        allHistoricalLogs: logs,
        apiKey: settings.geminiApiKey,
        model: settings.geminiModel,
      });

      const nextFeedback = [fb, ...feedbackHistory];
      setFeedbackHistory(nextFeedback);
      saveFeedbackHistory(nextFeedback);

      let finalFb = fb;
      if (settings.sheetsWebAppUrl.trim()) {
        const syncOutcome = await runSheetsSync(logs, nextFeedback);
        if (syncOutcome.synced) {
          finalFb = { ...fb, synced: true };
        }
      } else {
        setLastSyncMessage(
          'Saved locally to device & IndexedDB. Add Google Apps Script URL in Gym & Sync to push to Riversails_Workout_Log.'
        );
      }

      setActiveReview(finalFb);
    } finally {
      setFinishingWorkout(false);
    }
  };

  const activeSplitDef = SPLIT_DEFINITIONS[draft.split];

  return (
    <div className="min-h-screen bg-[#0b0f14] text-slate-100">
      {/* Sticky Mobile Top Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#0b0f14]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-md items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 text-slate-950 shadow-lg shadow-emerald-500/20">
              <Dumbbell className="h-5 w-5 stroke-[2.5]" />
            </div>
            <div>
              <h1 className="text-sm font-extrabold tracking-tight text-white">
                Riversails Gym AI Coach
              </h1>
              <div className="flex items-center gap-1.5 text-[10px] font-semibold">
                <span
                  className={
                    settings.externalGymMode ? 'text-purple-300' : 'text-emerald-400'
                  }
                >
                  {settings.externalGymMode ? 'External Full Gym' : 'Riversails Condo Gym'}
                </span>
                <span className="text-slate-600">•</span>
                <span className="text-slate-400">{settings.geminiModel}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-bold transition ${
              pendingSyncCount === 0
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
            }`}
          >
            {pendingSyncCount === 0 ? (
              <>
                <Cloud className="h-3.5 w-3.5" /> Synced
              </>
            ) : (
              <>
                <CloudOff className="h-3.5 w-3.5" /> {pendingSyncCount} local
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main Mobile-First Container */}
      <main className="mx-auto max-w-md px-3.5 pb-28 pt-3.5">
        {activeTab === 'today' && (
          <div className="space-y-4">
            {/* Daily Smart Recommender Card */}
            <section className="rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-[#102022] via-[#101823] to-[#0e141d] p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                    <Zap className="h-3 w-3" /> 72h Smart Recommendation
                  </div>
                  <h2 className="mt-1.5 text-base font-extrabold text-white">
                    {activeSplitDef.label}
                  </h2>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-300">
                    {draft.split === recommended.split
                      ? recommended.reason
                      : activeSplitDef.subtitle}
                  </p>
                </div>
                <div className="shrink-0 rounded-2xl border border-emerald-500/30 bg-slate-950/80 px-2.5 py-1.5 text-center">
                  <div className="text-[9px] font-bold uppercase text-slate-400">Ready</div>
                  <div className="text-base font-extrabold text-emerald-400">
                    {recommended.avgRecovery}%
                  </div>
                </div>
              </div>

              {/* Split / Day Selector Pills */}
              <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
                {SPLIT_TABS.map((s) => {
                  const isSelected = draft.split === s;
                  const isRec = recommended.split === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => handleSwitchSplit(s)}
                      className={`flex min-h-[34px] shrink-0 items-center gap-1 rounded-xl px-3 text-xs font-bold transition ${
                        isSelected
                          ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                          : 'bg-slate-900/90 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {SPLIT_DEFINITIONS[s].shortLabel}
                      {isRec && !isSelected && (
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Live Session Progress Ribbon */}
              <div className="mt-3 grid grid-cols-3 gap-2 rounded-2xl border border-slate-800/90 bg-slate-950/75 p-2.5 text-center">
                <div>
                  <div className="text-[10px] font-semibold text-slate-400">Sets Logged</div>
                  <div className="text-sm font-extrabold text-white">
                    {todaysSets.length}{' '}
                    <span className="text-xs font-normal text-slate-500">
                      / {totalPrescribedSets}
                    </span>
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-semibold text-slate-400">Volume</div>
                  <div className="text-sm font-extrabold text-emerald-300">
                    {todaysVolumeKg.toLocaleString()} kg
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-semibold text-slate-400">Est. Time</div>
                  <div className="text-sm font-extrabold text-cyan-300">
                    ~{activeSplitDef.estimatedMinutes}m
                  </div>
                </div>
              </div>
            </section>

            {/* Start-of-Workout Coaching Brief (Warm-Up, Readiness, RPE & Loading Plan) */}
            <PreWorkoutBriefCard
              split={draft.split}
              brief={preWorkoutBrief}
              todaysSetCount={todaysSets.length}
              plannedForAi={plannedExercises.map((p) => ({
                name: EXERCISE_MAP[p.exerciseId]?.name ?? p.exerciseId,
                weightKg: p.targetWeightKg,
                repRange: p.repRange,
                note: p.progressionNote,
              }))}
              recentLogs={priorLogs}
              geminiApiKey={settings.geminiApiKey}
              geminiModel={settings.geminiModel}
            />

            {/* Exercise Cards */}
            <div className="space-y-3.5">
              {plannedExercises.map((plan, idx) => {
                const ex = EXERCISE_MAP[plan.exerciseId];
                if (!ex) return null;
                const origId = plan.swappedFromId ?? plan.exerciseId;
                const setsForEx = todaysSets.filter((s) => s.exerciseId === ex.id);

                return (
                  <WorkoutExerciseCard
                    key={`${origId}-${ex.id}`}
                    index={idx}
                    plan={plan}
                    exercise={ex}
                    loggedSetsForExercise={setsForEx}
                    onLogSet={handleLogSet}
                    onDeleteSet={handleDeleteSet}
                    onOpenSwap={() =>
                      setSwapTarget({
                        originalId: origId,
                        exercise: ex,
                        currentWeightKg: plan.targetWeightKg,
                        currentRepRange: plan.repRange,
                      })
                    }
                    onRevertSwap={
                      plan.swappedFromId
                        ? () =>
                            setDraft((prev) => {
                              const nextSwaps = { ...prev.swaps };
                              delete nextSwaps[origId];
                              return { ...prev, swaps: nextSwaps };
                            })
                        : undefined
                    }
                    onOpenFullGuide={() => setDetailExercise(ex)}
                  />
                );
              })}
            </div>

            {/* Add Extra Exercise / Cardio / Stretch Finisher */}
            <button
              type="button"
              onClick={() => setShowAddExerciseModal(true)}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 text-xs font-bold text-slate-300 transition hover:border-emerald-500/50 hover:text-emerald-300"
            >
              <Plus className="h-4 w-4" /> Add Finisher, Cardio or Stretch Exercise
            </button>

            {/* Finish Workout & Get AI Coaching Review CTA */}
            <section className="rounded-3xl border border-cyan-500/30 bg-gradient-to-r from-emerald-950/40 to-cyan-950/40 p-4">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span className="font-bold text-white">Ready to wrap up?</span>
                <span>{todaysSets.length} sets logged today</span>
              </div>
              <button
                type="button"
                disabled={todaysSets.length === 0 || finishingWorkout}
                onClick={() => void handleFinishWorkout()}
                className="mt-2.5 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-4 text-sm font-extrabold text-slate-950 shadow-xl shadow-emerald-500/20 transition active:scale-[0.98] disabled:opacity-40"
              >
                {finishingWorkout ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Analyzing 4-Week History with{' '}
                    {settings.geminiModel}...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" /> Finish Workout &amp; Get AI Feedback
                  </>
                )}
              </button>
              {todaysSets.length === 0 && (
                <p className="mt-1.5 text-center text-[11px] text-slate-400">
                  Log at least 1 set above to unlock your AI Coaching Review &amp; Google Sheets sync.
                </p>
              )}
            </section>
          </div>
        )}

        {activeTab === 'encyclopedia' && (
          <EncyclopediaView
            externalGymMode={settings.externalGymMode}
            onSelectExercise={(ex) => setDetailExercise(ex)}
          />
        )}

        {activeTab === 'schedule' && (
          <ScheduleProgressView
            recoveryList={recoveryList}
            logs={logs}
            feedbackHistory={feedbackHistory}
            activeSplit={draft.split}
            onStartSplit={(split) => {
              handleSwitchSplit(split);
              setActiveTab('today');
            }}
            onViewFeedback={(fb) => setActiveReview(fb)}
          />
        )}

        {activeTab === 'settings' && (
          <GymSyncSettingsView
            settings={settings}
            logs={logs}
            feedbackHistory={feedbackHistory}
            syncing={syncing}
            lastSyncMessage={lastSyncMessage}
            onUpdateSettings={handleUpdateSettings}
            onManualSync={async (forceAll) => {
              await runSheetsSync(logs, feedbackHistory, Boolean(forceAll));
            }}
            onImportComplete={() => {
              setLogs(loadLoggedSets());
              setFeedbackHistory(loadFeedbackHistory());
            }}
            onLoadDemoHistory={() => {
              const demo = generateSampleHistoryLogs();
              const existingIds = new Set(logs.map((l) => l.id));
              const merged = [...demo.filter((d) => !existingIds.has(d.id)), ...logs];
              setLogs(merged);
              saveLoggedSets(merged);
            }}
            onClearAllData={() => {
              setLogs([]);
              saveLoggedSets([]);
              setFeedbackHistory([]);
              saveFeedbackHistory([]);
              setDraft((prev) => ({ ...prev, swaps: {}, extraExerciseIds: [] }));
            }}
          />
        )}
      </main>

      {/* Floating Rest Timer Bar */}
      <RestTimerBar
        remainingSeconds={restTimer.remaining}
        totalSeconds={restTimer.total}
        exerciseName={restTimer.exerciseName}
        soundEnabled={settings.restSoundEnabled}
        onAdjust={(delta) =>
          setRestTimer((prev) => ({
            ...prev,
            remaining: Math.max(0, prev.remaining + delta),
            total: Math.max(prev.total, prev.remaining + delta),
          }))
        }
        onDismiss={() => setRestTimer({ remaining: 0, total: 0, exerciseName: '' })}
      />

      {/* Mobile Bottom Navigation Bar */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-800/90 bg-[#0b0f14]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md">
        <div className="mx-auto grid max-w-md grid-cols-4 px-2 py-1.5">
          {[
            { id: 'today' as TabId, label: 'Today', icon: Flame },
            { id: 'encyclopedia' as TabId, label: 'Guides', icon: BookOpen },
            { id: 'schedule' as TabId, label: 'Schedule', icon: CalendarDays },
            { id: 'settings' as TabId, label: 'Gym & Sync', icon: Settings2 },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex min-h-[50px] flex-col items-center justify-center gap-0.5 rounded-2xl text-[10px] font-bold transition ${
                  active ? 'bg-emerald-500/15 text-emerald-400' : 'text-slate-400'
                }`}
              >
                <Icon className={`h-5 w-5 ${active ? 'stroke-[2.5]' : ''}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals & Drawers */}
      <ExerciseDetailDrawer
        exercise={detailExercise}
        onClose={() => setDetailExercise(null)}
      />

      {swapTarget && (
        <AlternativeModal
          open={true}
          exercise={swapTarget.exercise}
          currentWeightKg={swapTarget.currentWeightKg}
          currentRepRange={swapTarget.currentRepRange}
          externalGymMode={settings.externalGymMode}
          geminiApiKey={settings.geminiApiKey}
          geminiModel={settings.geminiModel}
          onClose={() => setSwapTarget(null)}
          onApplySwap={(swap) => {
            setDraft((prev) => ({
              ...prev,
              swaps: {
                ...prev.swaps,
                [swapTarget.originalId]: swap,
              },
            }));
          }}
        />
      )}

      <PostWorkoutReviewModal
        feedback={activeReview}
        syncStatusMessage={lastSyncMessage}
        onClose={() => setActiveReview(null)}
      />

      {/* Quick Add Extra Exercise / Cardio / Mobility Modal */}
      {showAddExerciseModal && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setShowAddExerciseModal(false)}
        >
          <div
            className="flex max-h-[82vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-slate-800 bg-[#0e141d] sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3.5">
              <div>
                <h3 className="text-sm font-extrabold text-white">Add Exercise to Today&apos;s Session</h3>
                <p className="text-[11px] text-slate-400">Append a finisher, cardio block, or Impulse Stretch circuit</p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddExerciseModal(false)}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-800 text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="border-b border-slate-800 p-3">
              <input
                type="text"
                value={addSearch}
                onChange={(e) => setAddSearch(e.target.value)}
                placeholder="Search treadmill, stretch, face pull, pike..."
                className="min-h-[40px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none"
              />
            </div>
            <div className="flex-1 space-y-2 overflow-y-auto p-3">
              {getAvailableExercises(settings.externalGymMode)
                .filter((ex) => {
                  const alreadyIn = plannedExercises.some((p) => p.exerciseId === ex.id);
                  if (alreadyIn) return false;
                  const q = addSearch.trim().toLowerCase();
                  if (!q) return true;
                  return `${ex.name} ${STATION_MAP[ex.stationId]?.shortName} ${ex.primaryMuscles.join(' ')}`
                    .toLowerCase()
                    .includes(q);
                })
                .map((ex) => (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => {
                      setDraft((prev) => ({
                        ...prev,
                        extraExerciseIds: [...(prev.extraExerciseIds ?? []), ex.id],
                      }));
                      setShowAddExerciseModal(false);
                      setAddSearch('');
                    }}
                    className="flex w-full items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-3 text-left hover:border-emerald-500/40"
                  >
                    <div>
                      <div className="text-xs font-bold text-white">{ex.name}</div>
                      <div className="text-[10px] text-slate-400">
                        {STATION_MAP[ex.stationId]?.shortName} · {ex.defaultSets} × {ex.repRange[0]}–
                        {ex.repRange[1]}
                      </div>
                    </div>
                    <span className="rounded-lg bg-emerald-500/20 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
                      + Add
                    </span>
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
