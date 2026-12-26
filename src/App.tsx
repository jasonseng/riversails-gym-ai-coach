import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  Cloud,
  CloudOff,
  Dumbbell,
  Flame,
  Loader2,
  Play,
  Plus,
  RotateCcw,
  Settings2,
  Sparkles,
  Undo2,
  Video,
  X,
  Zap,
} from 'lucide-react';
import { AlternativeModal } from './components/AlternativeModal';
import { EncyclopediaView } from './components/EncyclopediaView';
import { ExerciseDetailDrawer } from './components/ExerciseDetailDrawer';
import { prefetchExerciseThumbs } from './components/ExerciseVisual';
import { FormCheckView } from './components/FormCheckView';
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
  computeSplitReadiness,
  generateSampleHistoryLogs,
  recommendTodaysSplit,
  SPLIT_DEFINITIONS,
} from './engine/dailyPlanner';
import { getPostWorkoutReview } from './services/geminiCoach';
import { isRecordPendingForDestination, syncToGoogleSheets } from './services/sheetsSync';
import {
  clearLastStorageError,
  computeSetVolumeKg,
  getLastStorageError,
  hydrateFromIndexedDbIfNeeded,
  loadActiveDraft,
  loadDemoMode,
  loadFeedbackHistory,
  loadFormCheckReports,
  loadLoggedSets,
  loadRestTimer,
  loadSettings,
  saveActiveDraft,
  saveDemoMode,
  saveFeedbackHistory,
  saveFormCheckReports,
  saveLoggedSets,
  saveRestTimer,
  saveSettings,
  type ActiveDraft,
  type PersistedRestTimer,
} from './services/storage';
import type {
  AICoachingFeedback,
  AppSettings,
  Exercise,
  FormCheckReport,
  LoggedSet,
  PlannedExercise,
  ReadinessFeel,
  SessionDurationMinutes,
  SetSafetyFlag,
  SplitType,
} from './types/gym';

type TabId = 'today' | 'encyclopedia' | 'formcheck' | 'schedule' | 'settings';

const SPLIT_TABS: SplitType[] = ['push', 'pull', 'legs', 'upper', 'lower', 'full_body'];

function getTodayDateKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

function createFreshDraft(
  split: SplitType,
  duration: SessionDurationMinutes,
  readinessFeel: ReadinessFeel = 'normal'
): ActiveDraft {
  const today = getTodayDateKey();
  return {
    sessionId: `sess_${today}_${Date.now().toString(36)}`,
    dateKey: today,
    split,
    status: 'planned',
    startedAtIso: new Date().toISOString(),
    activeSlotIndex: 0,
    readinessFeel,
    sessionDurationMinutes: duration,
    swaps: {},
    endedSlots: {},
    extraExerciseIds: [],
  };
}

/**
 * Isolated elapsed workout timer displayed only inside the active Workout Mode bar
 * so App.tsx never re-renders every second.
 */
const WorkoutElapsedClock: React.FC<{ startedAtIso: string }> = ({ startedAtIso }) => {
  const [elapsedSec, setElapsedSec] = useState(() =>
    Math.max(0, Math.floor((Date.now() - Date.parse(startedAtIso)) / 1000))
  );

  useEffect(() => {
    const update = () =>
      setElapsedSec(Math.max(0, Math.floor((Date.now() - Date.parse(startedAtIso)) / 1000)));
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [startedAtIso]);

  const mins = Math.floor(elapsedSec / 60);
  const secs = elapsedSec % 60;
  return (
    <span className="font-mono text-xs font-bold text-cyan-300">
      {mins}:{String(secs).padStart(2, '0')}
    </span>
  );
};

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('today');
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [logs, setLogs] = useState<LoggedSet[]>(() => loadLoggedSets());
  const [feedbackHistory, setFeedbackHistory] = useState<AICoachingFeedback[]>(() =>
    loadFeedbackHistory()
  );
  const [formCheckReports, setFormCheckReports] = useState<FormCheckReport[]>(() =>
    loadFormCheckReports()
  );
  const [formCheckExerciseId, setFormCheckExerciseId] = useState<string>('smith-incline-bench-press');
  const [demoMode, setDemoMode] = useState<boolean>(() => loadDemoMode());
  const demoLogs = useMemo(() => (demoMode ? generateSampleHistoryLogs() : []), [demoMode]);

  const [storageError, setStorageError] = useState<string | null>(() => getLastStorageError());

  // Effective logs/feedback displayed (Demo Mode is 100% isolated from real logs & sync!)
  const displayedLogs = demoMode ? demoLogs : logs;
  const displayedFeedback = demoMode ? [] : feedbackHistory;

  const recommended = useMemo(
    () => recommendTodaysSplit(displayedLogs, settings.profile),
    [displayedLogs, settings.profile]
  );

  const [draft, setDraft] = useState<ActiveDraft>(() => {
    const saved = loadActiveDraft();
    const today = getTodayDateKey();
    const initialSettings = loadSettings();
    if (saved) {
      // Preserve an active workout even across midnight so the user never loses mid-session state!
      if (saved.status === 'active' || saved.dateKey === today) {
        return {
          ...saved,
          status: saved.status ?? 'planned',
          activeSlotIndex: saved.activeSlotIndex ?? 0,
          readinessFeel: saved.readinessFeel ?? 'normal',
          sessionDurationMinutes:
            saved.sessionDurationMinutes ?? initialSettings.profile.sessionDurationMinutes,
          endedSlots: saved.endedSlots ?? {},
        };
      }
    }
    const initLogs = loadLoggedSets();
    return createFreshDraft(
      recommendTodaysSplit(initLogs, initialSettings.profile).split,
      initialSettings.profile.sessionDurationMinutes
    );
  });

  // Modals & Drawers
  const [detailExercise, setDetailExercise] = useState<Exercise | null>(null);
  const [swapTarget, setSwapTarget] = useState<{
    slotId: string;
    exercise: Exercise;
    currentWeightKg: number;
    currentRepRange: [number, number];
  } | null>(null);
  const [activeReview, setActiveReview] = useState<AICoachingFeedback | null>(null);
  const [finishingWorkout, setFinishingWorkout] = useState(false);
  const [showAddExerciseModal, setShowAddExerciseModal] = useState(false);
  const [addSearch, setAddSearch] = useState('');
  const [lastLoggedSetId, setLastLoggedSetId] = useState<string | null>(null);

  // Sync state + serialization lock (Fixes P0-01 race condition!)
  const [syncing, setSyncing] = useState(false);
  const [lastSyncMessage, setLastSyncMessage] = useState('');
  const syncInFlightRef = useRef(false);

  // Persisted drift-free Rest Timer (Fixes P2-16)
  const [restTimer, setRestTimer] = useState<PersistedRestTimer | null>(() => loadRestTimer());

  // Hydrate from IndexedDB on boot (timestamp-aware: newer IndexedDB wins!)
  useEffect(() => {
    void hydrateFromIndexedDbIfNeeded().then((hydrated) => {
      if (hydrated.logs.length > 0) setLogs(hydrated.logs);
      if (hydrated.feedback.length > 0) setFeedbackHistory(hydrated.feedback);
      if (hydrated.formChecks.length > 0) setFormCheckReports(hydrated.formChecks);
    });
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [activeTab]);

  useEffect(() => {
    saveActiveDraft(draft);
    const err = getLastStorageError();
    if (err) setStorageError(err);
  }, [draft]);

  useEffect(() => {
    saveRestTimer(restTimer);
  }, [restTimer]);

  // Optional Screen Wake Lock during active Workout Mode (P1-07)
  useEffect(() => {
    if (draft.status !== 'active' || !settings.wakeLockEnabled) return;
    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
    };
    if (!nav.wakeLock) return;

    let sentinel: { release: () => Promise<void> } | null = null;
    const acquire = async () => {
      try {
        sentinel = await nav.wakeLock!.request('screen');
      } catch {
        // Ignore if battery saver or background tab denies wake lock
      }
    };
    void acquire();
    const onVis = () => {
      if (document.visibilityState === 'visible') void acquire();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      void sentinel?.release().catch(() => undefined);
    };
  }, [draft.status, settings.wakeLockEnabled]);

  const recoveryList = useMemo(() => calculateMuscleRecovery72h(displayedLogs), [displayedLogs]);

  // Selected split estimated readiness (SEPARATE from recommended split readiness! Fixes P1-09)
  const selectedSplitReadiness = useMemo(() => {
    const base = computeSplitReadiness(draft.split, recoveryList);
    if (draft.readinessFeel === 'tired') return Math.max(0, base - 12);
    if (draft.readinessFeel === 'fresh') return Math.min(100, base + 4);
    return base;
  }, [draft.split, draft.readinessFeel, recoveryList]);

  const priorLogs = useMemo(
    () => displayedLogs.filter((l) => !l.deleted && l.sessionId !== draft.sessionId),
    [displayedLogs, draft.sessionId]
  );

  const todaysSets = useMemo(
    () => displayedLogs.filter((l) => !l.deleted && l.sessionId === draft.sessionId),
    [displayedLogs, draft.sessionId]
  );

  const plannedExercises = useMemo<PlannedExercise[]>(() => {
    const base = buildDailyWorkoutPlan(draft.split, settings.externalGymMode, priorLogs, {
      swaps: draft.swaps,
      sessionDurationMinutes: draft.sessionDurationMinutes,
      readinessFeel: draft.readinessFeel,
      profile: settings.profile,
    });
    const extras: PlannedExercise[] = [];
    (draft.extraExerciseIds ?? []).forEach((exId, idx) => {
      const ex = EXERCISE_MAP[exId];
      if (!ex) return;
      const prog = computeDoubleProgressionTarget(ex.id, priorLogs);
      extras.push({
        slotId: `extra_${idx}_${ex.id}`,
        exerciseId: ex.id,
        targetWeightKg: prog.targetWeightKg,
        sets: ex.defaultSets,
        repRange: prog.repRange,
        restSeconds: ex.defaultRestSeconds,
        tempo: ex.tempo,
        progressionNote: `Added finisher · ${prog.progressionNote}`,
        requiresCalibration: prog.requiresCalibration,
      });
    });
    return [...base, ...extras];
  }, [
    draft.split,
    draft.swaps,
    draft.extraExerciseIds,
    draft.sessionDurationMinutes,
    draft.readinessFeel,
    settings.externalGymMode,
    settings.profile,
    priorLogs,
  ]);

  // Keep activeSlotIndex in bounds and prefetch next exercise's lightweight thumbnails (P2-15)
  const safeActiveIndex = Math.min(
    Math.max(0, draft.activeSlotIndex),
    Math.max(0, plannedExercises.length - 1)
  );

  useEffect(() => {
    const nextPlan = plannedExercises[safeActiveIndex + 1];
    if (nextPlan) {
      const nextEx = EXERCISE_MAP[nextPlan.exerciseId];
      if (nextEx?.hasGeneratedImages) {
        prefetchExerciseThumbs(nextEx.slug);
      }
    }
  }, [plannedExercises, safeActiveIndex]);

  const getSetsForSlot = (plan: PlannedExercise): LoggedSet[] =>
    todaysSets.filter((s) =>
      s.slotId ? s.slotId === plan.slotId : s.exerciseId === plan.exerciseId
    );

  const todaysVolumeKg = useMemo(
    () => Math.round(todaysSets.reduce((sum, s) => sum + computeSetVolumeKg(s), 0)),
    [todaysSets]
  );

  const totalPrescribedSets = useMemo(
    () => plannedExercises.reduce((sum, p) => sum + p.sets, 0),
    [plannedExercises]
  );

  const preWorkoutBrief = useMemo(
    () =>
      buildPreWorkoutCoachingBrief(
        draft.split,
        plannedExercises,
        recoveryList,
        priorLogs,
        draft.readinessFeel
      ),
    [draft.split, plannedExercises, recoveryList, priorLogs, draft.readinessFeel]
  );

  const pendingSyncCount = useMemo(() => {
    if (demoMode) return 0;
    const realLogsPending = logs.filter(
      (l) => !l.deleted && !l.id.startsWith('demo_') && isRecordPendingForDestination(l, settings.sheetsWebAppUrl)
    ).length;
    const realFbPending = feedbackHistory.filter(
      (f) => !f.id.startsWith('demo_') && isRecordPendingForDestination(f, settings.sheetsWebAppUrl)
    ).length;
    return realLogsPending + realFbPending;
  }, [demoMode, logs, feedbackHistory, settings.sheetsWebAppUrl]);

  const handleUpdateSettings = (next: AppSettings) => {
    setSettings(next);
    saveSettings(next);
  };

  const handleSwitchSplit = (split: SplitType) => {
    if (draft.status === 'active' && todaysSets.length > 0 && draft.split !== split) {
      // Switching splits mid-workout creates a clean planned session for the new split
      setDraft(createFreshDraft(split, draft.sessionDurationMinutes, draft.readinessFeel));
      return;
    }
    setDraft((prev) => ({
      ...prev,
      split,
      swaps: {},
      endedSlots: {},
      activeSlotIndex: 0,
      status: prev.status === 'completed' ? 'planned' : prev.status,
      reviewId: prev.status === 'completed' ? undefined : prev.reviewId,
    }));
  };

  const handleStartWorkout = () => {
    setDraft((prev) => ({
      ...prev,
      status: 'active',
      startedAtIso: todaysSets.length > 0 ? prev.startedAtIso : new Date().toISOString(),
    }));
  };

  const handleStartNewSession = () => {
    setRestTimer(null);
    setLastLoggedSetId(null);
    setDraft(
      createFreshDraft(
        recommended.split,
        settings.profile.sessionDurationMinutes,
        'normal'
      )
    );
  };

  const handleLogSet = (payload: {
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
  }) => {
    if (demoMode) {
      setLastSyncMessage('Exit Demo Mode in Gym & Sync to log real workouts.');
      return;
    }

    const newSet: LoggedSet = {
      id: `set_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      revision: 1,
      deleted: false,
      timestamp: new Date().toISOString(),
      sessionId: draft.sessionId,
      slotId: payload.slotId,
      split: draft.split,
      exerciseId: payload.exercise.id,
      exerciseName: payload.exercise.name,
      stationName: STATION_MAP[payload.exercise.stationId]?.shortName || payload.exercise.stationId,
      setNumber: payload.setNumber,
      prescribedWeightKg: payload.prescribedWeightKg,
      targetWeightKg: payload.targetWeightKg,
      actualWeightKg: payload.actualWeightKg,
      targetReps: payload.targetReps,
      actualReps: payload.actualReps,
      rpe: payload.rpe,
      safetyFlag: payload.safetyFlag,
      isCardio: payload.exercise.isCardio,
      isBodyweight: payload.exercise.isBodyweight,
      isPerHand: payload.exercise.isPerHand,
      notes: payload.notes,
      synced: false,
    };

    // Functional update guarantees no race with concurrent sync! (P0-01)
    setLogs((prev) => {
      const next = [...prev, newSet];
      saveLoggedSets(next);
      return next;
    });
    setLastLoggedSetId(newSet.id);

    // Ensure session is active once a set is logged
    if (draft.status !== 'active') {
      setDraft((prev) => ({ ...prev, status: 'active' }));
    }

    // Start drift-free Rest Timer with any extra rest bonus recommended by the coach
    const totalRest = (payload.exercise.defaultRestSeconds || 0) + (payload.restBonusSeconds || 0);
    if (totalRest > 0) {
      setRestTimer({
        endAtMs: Date.now() + totalRest * 1000,
        totalSeconds: totalRest,
        exerciseName: payload.exercise.name,
      });
    }

    // Auto-advance to the next incomplete exercise when all sets of current slot are done
    const currentPlan = plannedExercises[safeActiveIndex];
    if (currentPlan && currentPlan.slotId === payload.slotId) {
      const nextCompletedCount = getSetsForSlot(currentPlan).length + 1;
      if (nextCompletedCount >= currentPlan.sets) {
        const nextIdx = plannedExercises.findIndex(
          (p, i) =>
            i > safeActiveIndex &&
            !(draft.endedSlots ?? {})[p.slotId] &&
            getSetsForSlot(p).length < p.sets
        );
        if (nextIdx !== -1) {
          setDraft((prev) => ({ ...prev, activeSlotIndex: nextIdx }));
        }
      }
    }
  };

  const handleEditSet = (
    setId: string,
    updates: { actualWeightKg: number; actualReps: number; rpe: number; safetyFlag: SetSafetyFlag }
  ) => {
    setLogs((prev) => {
      const next = prev.map((s) =>
        s.id === setId
          ? {
              ...s,
              ...updates,
              revision: (s.revision ?? 1) + 1,
              synced: false,
            }
          : s
      );
      saveLoggedSets(next);
      return next;
    });
  };

  const handleDeleteSet = (setId: string) => {
    // Soft-delete tombstone if already synced, or remove cleanly if unsynced
    setLogs((prev) => {
      const next = prev.map((s) =>
        s.id === setId
          ? { ...s, deleted: true, revision: (s.revision ?? 1) + 1, synced: false }
          : s
      );
      saveLoggedSets(next);
      return next;
    });
    if (lastLoggedSetId === setId) setLastLoggedSetId(null);
  };

  const handleEndExerciseSlot = (slotId: string) => {
    setDraft((prev) => {
      const ended = { ...(prev.endedSlots ?? {}), [slotId]: 'Ended early' };
      const nextIdx = plannedExercises.findIndex(
        (p, i) =>
          i > safeActiveIndex &&
          !ended[p.slotId] &&
          getSetsForSlot(p).length < p.sets
      );
      return {
        ...prev,
        endedSlots: ended,
        activeSlotIndex: nextIdx !== -1 ? nextIdx : prev.activeSlotIndex,
      };
    });
  };

  /**
   * Race-Safe Google Sheets Sync (Fixes P0-01 & P0-02):
   * - Serializes overlapping requests via syncInFlightRef.
   * - Snapshots (id -> revision) before await.
   * - Uses functional setState AFTER await, acknowledging ONLY records returned in
   *   res.acknowledgedLogIds / res.acknowledgedFeedbackIds whose revision has NOT changed!
   */
  const runSheetsSync = async (
    snapshotLogs: LoggedSet[],
    snapshotFeedback: AICoachingFeedback[],
    forceAll: boolean = false
  ) => {
    if (demoMode) {
      return { synced: false, message: 'Sync disabled in Demo Mode.' };
    }
    if (syncInFlightRef.current) {
      return { synced: false, message: 'Sync already in progress — please wait a second.' };
    }

    syncInFlightRef.current = true;
    setSyncing(true);
    try {
      const sentLogRevs = new Map<string, number>();
      snapshotLogs.forEach((l) => sentLogRevs.set(l.id, l.revision ?? 1));
      const sentFbRevs = new Map<string, number>();
      snapshotFeedback.forEach((f) => sentFbRevs.set(f.id, f.revision ?? 1));

      const res = await syncToGoogleSheets(
        settings.sheetsWebAppUrl,
        snapshotLogs,
        snapshotFeedback,
        forceAll
      );
      setLastSyncMessage(res.message);

      if (res.ok && (res.acknowledgedLogIds.length > 0 || res.acknowledgedFeedbackIds.length > 0)) {
        const ackLogs = new Set(res.acknowledgedLogIds);
        const ackFb = new Set(res.acknowledgedFeedbackIds);

        // Merge acknowledgements into the LATEST state (concurrent sets logged mid-sync are NEVER lost!)
        setLogs((latestLogs) => {
          const merged = latestLogs.map((l) => {
            const currentRev = l.revision ?? 1;
            const sentRev = sentLogRevs.get(l.id);
            if (ackLogs.has(l.id) && sentRev === currentRev) {
              return {
                ...l,
                synced: true,
                syncedRevision: currentRev,
                syncedDestination: res.destination,
              };
            }
            return l;
          });
          saveLoggedSets(merged);
          return merged;
        });

        setFeedbackHistory((latestFb) => {
          const merged = latestFb.map((f) => {
            const currentRev = f.revision ?? 1;
            const sentRev = sentFbRevs.get(f.id);
            if (ackFb.has(f.id) && sentRev === currentRev) {
              return {
                ...f,
                synced: true,
                syncedRevision: currentRev,
                syncedDestination: res.destination,
              };
            }
            return f;
          });
          saveFeedbackHistory(merged);
          return merged;
        });

        return { synced: true, message: res.message };
      }
      return { synced: res.ok && res.syncedSetsCount === 0 && res.syncedFeedbackCount === 0, message: res.message };
    } finally {
      syncInFlightRef.current = false;
      setSyncing(false);
    }
  };

  /**
   * Idempotent Session Finish (Fixes P1-08: prevents duplicate finishes & locks completed lifecycle).
   */
  const handleFinishWorkout = async () => {
    if (todaysSets.length === 0) return;

    // If this session was already completed, open its existing review instead of duplicating!
    if (draft.status === 'completed' && draft.reviewId) {
      const existing = feedbackHistory.find((f) => f.id === draft.reviewId);
      if (existing) {
        setActiveReview(existing);
        return;
      }
    }

    setFinishingWorkout(true);
    setRestTimer(null); // Stop rest timer on session finish

    try {
      const prescribedByExercise: Record<string, number> = {};
      plannedExercises.forEach((p) => {
        prescribedByExercise[p.exerciseId] =
          (prescribedByExercise[p.exerciseId] ?? 0) + p.sets;
      });

      const fb = await getPostWorkoutReview({
        sessionId: draft.sessionId,
        split: draft.split,
        todaysSets,
        allHistoricalLogs: displayedLogs,
        prescribedSetsTotal: totalPrescribedSets,
        prescribedByExercise,
        externalGymMode: settings.externalGymMode,
        profile: settings.profile,
        apiKey: settings.geminiApiKey,
        model: settings.geminiModel,
      });

      // Lock session lifecycle immediately & save locally FIRST
      setDraft((prev) => ({
        ...prev,
        status: 'completed',
        completedAtIso: new Date().toISOString(),
        reviewId: fb.id,
      }));

      let updatedFeedbackList = feedbackHistory;
      if (!demoMode) {
        updatedFeedbackList = [
          fb,
          ...feedbackHistory.filter((existing) => existing.sessionId !== draft.sessionId),
        ];
        setFeedbackHistory(updatedFeedbackList);
        saveFeedbackHistory(updatedFeedbackList);
      }

      let finalFb = fb;
      if (!demoMode && settings.sheetsWebAppUrl.trim()) {
        const syncOutcome = await runSheetsSync(logs, updatedFeedbackList, false);
        if (syncOutcome.synced) {
          finalFb = { ...fb, synced: true };
        }
      } else if (!demoMode) {
        setLastSyncMessage(
          'Saved locally to IndexedDB & device storage. Add Apps Script URL in Gym & Sync to push to Riversails_Workout_Log.'
        );
      }

      setActiveReview(finalFb);
    } finally {
      setFinishingWorkout(false);
    }
  };

  const activeSplitDef = SPLIT_DEFINITIONS[draft.split];
  const activePlan = plannedExercises[safeActiveIndex];
  const activeExercise = activePlan ? EXERCISE_MAP[activePlan.exerciseId] : undefined;
  const progressPct =
    totalPrescribedSets > 0
      ? Math.min(100, Math.round((todaysSets.length / totalPrescribedSets) * 100))
      : 0;

  return (
    <div className="min-h-screen bg-[#0b0f14] text-slate-100">
      {/* Sticky Mobile Top Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#0b0f14]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-md items-center justify-between px-4 py-2.5">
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
                  className={settings.externalGymMode ? 'text-purple-300' : 'text-emerald-400'}
                >
                  {settings.externalGymMode ? 'External Gym' : 'Riversails Condo'}
                </span>
                {demoMode && (
                  <>
                    <span className="text-slate-600">•</span>
                    <span className="text-amber-300">DEMO MODE</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`flex min-h-[38px] items-center gap-1 rounded-full border px-3 text-[11px] font-bold transition ${
              demoMode
                ? 'border-amber-400/50 bg-amber-500/15 text-amber-300'
                : pendingSyncCount === 0
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
            }`}
          >
            {demoMode ? (
              <>Demo</>
            ) : pendingSyncCount === 0 ? (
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

      {/* Main Mobile-First Container (Generous pb-44 when Rest Timer is active so Finish never overlaps!) */}
      <main
        className={`mx-auto max-w-md px-3.5 pt-3 ${
          restTimer ? 'pb-48' : 'pb-28'
        }`}
      >
        {/* Global Demo Mode Banner */}
        {demoMode && (
          <div className="mb-3 flex items-center justify-between gap-2 rounded-2xl border border-amber-500/40 bg-amber-950/30 px-3.5 py-2.5 text-xs text-amber-200">
            <span>
              <strong>Demo Mode:</strong> Previewing sample history (real logs &amp; cloud sync are safe).
            </span>
            <button
              type="button"
              onClick={() => {
                setDemoMode(false);
                saveDemoMode(false);
              }}
              className="shrink-0 rounded-lg bg-amber-400 px-2.5 py-1 text-[11px] font-extrabold text-slate-950"
            >
              Exit
            </button>
          </div>
        )}

        {/* Global Storage Failure Banner */}
        {storageError && activeTab !== 'settings' && (
          <div className="mb-3 flex items-center justify-between gap-2 rounded-2xl border border-rose-500/40 bg-rose-950/35 px-3 py-2 text-xs text-rose-200">
            <span className="flex items-center gap-1.5">
              <AlertTriangle className="h-4 w-4 shrink-0" /> {storageError}
            </span>
            <button
              type="button"
              onClick={() => {
                clearLastStorageError();
                setStorageError(null);
              }}
              className="shrink-0 rounded-lg bg-rose-500/20 px-2 py-1 text-[10px] font-bold"
            >
              OK
            </button>
          </div>
        )}

        {activeTab === 'today' && (
          <div className="space-y-3.5">
            {/* ==================== STATE 1: COMPLETED SESSION SUMMARY ==================== */}
            {draft.status === 'completed' && (
              <section className="rounded-3xl border border-emerald-500/45 bg-gradient-to-br from-emerald-950/45 via-[#101924] to-[#0e141d] p-4 space-y-3">
                <div className="flex items-center gap-2 text-emerald-300">
                  <CheckCircle2 className="h-5 w-5" />
                  <span className="text-xs font-extrabold uppercase tracking-wider">
                    Session Completed &amp; Saved
                  </span>
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-white">{activeSplitDef.label}</h2>
                  <p className="mt-0.5 text-xs text-slate-300">
                    Logged {todaysSets.length}/{totalPrescribedSets} sets ·{' '}
                    {todaysVolumeKg.toLocaleString()} kg lifting tonnage
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => void handleFinishWorkout()}
                    className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-2xl bg-emerald-500 text-xs font-extrabold text-slate-950"
                  >
                    <Sparkles className="h-4 w-4" /> View Review
                  </button>
                  <button
                    type="button"
                    onClick={handleStartNewSession}
                    className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-2xl border border-slate-700 bg-slate-900 text-xs font-bold text-white"
                  >
                    <RotateCcw className="h-4 w-4" /> New Session
                  </button>
                </div>
              </section>
            )}

            {/* ==================== STATE 2: BEFORE TRAINING (PLANNED START SCREEN) ==================== */}
            {draft.status === 'planned' && (
              <>
                <section className="rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-[#102022] via-[#101823] to-[#0e141d] p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                        <Zap className="h-3 w-3" />
                        {recommended.isRestDayRecommended
                          ? 'Rest Day Suggested'
                          : draft.split === recommended.split
                          ? 'Recommended Today'
                          : `Rec: ${recommended.recommendedLabel} (~${recommended.avgRecovery}%)`}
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

                    {/* Selected Split Estimated Readiness (NEVER shows another split's score!) */}
                    <div className="shrink-0 rounded-2xl border border-emerald-500/30 bg-slate-950/80 px-2.5 py-1.5 text-center">
                      <div className="text-[9px] font-bold uppercase text-slate-400">
                        {activeSplitDef.shortLabel} Est.
                      </div>
                      <div
                        className={`text-base font-extrabold ${
                          selectedSplitReadiness >= 80
                            ? 'text-emerald-400'
                            : selectedSplitReadiness >= 65
                            ? 'text-amber-300'
                            : 'text-rose-400'
                        }`}
                      >
                        ~{selectedSplitReadiness}%
                      </div>
                    </div>
                  </div>

                  {/* Split / Day Selector Pills */}
                  <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
                    {SPLIT_TABS.map((s) => {
                      const isSelected = draft.split === s;
                      const isRec = recommended.split === s && !recommended.isRestDayRecommended;
                      return (
                        <button
                          key={s}
                          type="button"
                          onClick={() => handleSwitchSplit(s)}
                          className={`flex min-h-[40px] shrink-0 items-center gap-1 rounded-xl px-3 text-xs font-bold transition ${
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

                  {/* Primary START WORKOUT CTA right in the first viewport! (Fixes P1-07) */}
                  <button
                    type="button"
                    onClick={handleStartWorkout}
                    className="mt-3 flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-4 text-sm font-extrabold text-slate-950 shadow-xl shadow-emerald-500/20 transition active:scale-[0.98]"
                  >
                    <Play className="h-5 w-5 fill-slate-950" />
                    {todaysSets.length > 0 ? 'Resume Workout Mode' : 'Start Workout'} ·{' '}
                    {plannedExercises.length} lifts ({totalPrescribedSets} sets · ~
                    {draft.sessionDurationMinutes}m)
                  </button>
                </section>

                {/* Compact Duration / Feel Selector + Collapsible Warm-Up Brief */}
                <PreWorkoutBriefCard
                  split={draft.split}
                  brief={preWorkoutBrief}
                  plannedForAi={plannedExercises.map((p) => ({
                    name: EXERCISE_MAP[p.exerciseId]?.name ?? p.exerciseId,
                    weightKg: p.targetWeightKg,
                    repRange: p.repRange,
                    note: p.progressionNote,
                  }))}
                  recentLogs={priorLogs}
                  geminiApiKey={settings.geminiApiKey}
                  geminiModel={settings.geminiModel}
                  sessionDurationMinutes={draft.sessionDurationMinutes}
                  onChangeDuration={(mins) =>
                    setDraft((prev) => ({ ...prev, sessionDurationMinutes: mins }))
                  }
                  readinessFeel={draft.readinessFeel}
                  onChangeReadinessFeel={(feel) =>
                    setDraft((prev) => ({ ...prev, readinessFeel: feel }))
                  }
                  defaultExpanded={false}
                />

                {/* Compact Upcoming Exercise Preview List (Tap to jump straight in or swap) */}
                <section className="rounded-3xl border border-slate-800 bg-[#121923] p-3.5">
                  <div className="mb-2 flex items-center justify-between px-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Today&apos;s Lineup ({plannedExercises.length} Exercises)
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowAddExerciseModal(true)}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-slate-800 px-2.5 text-[11px] font-bold text-emerald-300"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add
                    </button>
                  </div>
                  <div className="space-y-2">
                    {plannedExercises.map((plan, idx) => {
                      const ex = EXERCISE_MAP[plan.exerciseId];
                      if (!ex) return null;
                      return (
                        <button
                          key={plan.slotId}
                          type="button"
                          onClick={() => {
                            setDraft((prev) => ({
                              ...prev,
                              status: 'active',
                              activeSlotIndex: idx,
                            }));
                          }}
                          className="flex w-full items-center justify-between gap-2 rounded-2xl border border-slate-800/80 bg-slate-950/65 p-3 text-left transition hover:border-emerald-500/40"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-800 text-[10px] font-extrabold text-emerald-300">
                                {idx + 1}
                              </span>
                              <span className="truncate text-xs font-bold text-white">
                                {ex.name}
                              </span>
                            </div>
                            <div className="mt-0.5 pl-6 text-[11px] text-slate-400">
                              {STATION_MAP[ex.stationId]?.shortName} ·{' '}
                              <span className="font-semibold text-emerald-300">
                                {plan.sets} × {plan.repRange[0]}–{plan.repRange[1]} @{' '}
                                {plan.targetWeightKg} kg
                              </span>
                            </div>
                          </div>
                          <ChevronRight className="h-4 w-4 shrink-0 text-slate-500" />
                        </button>
                      );
                    })}
                  </div>
                </section>
              </>
            )}

            {/* ==================== STATE 3: DEDICATED ACTIVE WORKOUT MODE (Fixes P1-07!) ==================== */}
            {draft.status === 'active' && activePlan && activeExercise && (
              <>
                {/* Compact Active Workout HUD */}
                <section className="rounded-2xl border border-emerald-500/35 bg-[#101824] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-lg bg-emerald-500/20 px-2 py-0.5 text-[11px] font-extrabold uppercase text-emerald-300">
                        {activeSplitDef.shortLabel}
                      </span>
                      <span className="text-xs font-extrabold text-white">
                        {todaysSets.length}/{totalPrescribedSets} sets
                      </span>
                      <span className="text-slate-600">·</span>
                      <WorkoutElapsedClock startedAtIso={draft.startedAtIso} />
                    </div>

                    <div className="flex items-center gap-1.5">
                      {lastLoggedSetId && (
                        <button
                          type="button"
                          onClick={() => handleDeleteSet(lastLoggedSetId)}
                          className="flex min-h-[36px] items-center gap-1 rounded-xl border border-amber-500/40 bg-amber-500/15 px-2.5 text-[11px] font-bold text-amber-200"
                        >
                          <Undo2 className="h-3.5 w-3.5" /> Undo
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setDraft((prev) => ({ ...prev, status: 'planned' }))}
                        className="min-h-[36px] rounded-xl bg-slate-800 px-2.5 text-[11px] font-bold text-slate-300"
                      >
                        Overview
                      </button>
                    </div>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </section>

                {/* SINGLE ACTIVE EXERCISE CARD — Zero scrolling needed to log! */}
                <WorkoutExerciseCard
                  key={activePlan.slotId}
                  index={safeActiveIndex}
                  plan={activePlan}
                  exercise={activeExercise}
                  loggedSetsForExercise={getSetsForSlot(activePlan)}
                  isEndedEarly={Boolean((draft.endedSlots ?? {})[activePlan.slotId])}
                  onLogSet={handleLogSet}
                  onEditSet={handleEditSet}
                  onDeleteSet={handleDeleteSet}
                  onAddExtraRest={(extraSec) =>
                    setRestTimer((prev) => {
                      const baseEnd = prev ? Math.max(Date.now(), prev.endAtMs) : Date.now();
                      return {
                        endAtMs: baseEnd + extraSec * 1000,
                        totalSeconds: (prev?.totalSeconds ?? 0) + extraSec,
                        exerciseName: activeExercise.name,
                      };
                    })
                  }
                  onEndExercise={() => handleEndExerciseSlot(activePlan.slotId)}
                  onOpenSwap={() =>
                    setSwapTarget({
                      slotId: activePlan.slotId,
                      exercise: activeExercise,
                      currentWeightKg: activePlan.targetWeightKg,
                      currentRepRange: activePlan.repRange,
                    })
                  }
                  onRevertSwap={
                    activePlan.swappedFromId
                      ? () =>
                          setDraft((prev) => {
                            const nextSwaps = { ...prev.swaps };
                            delete nextSwaps[activePlan.slotId];
                            if (activePlan.swappedFromId) delete nextSwaps[activePlan.swappedFromId];
                            return { ...prev, swaps: nextSwaps };
                          })
                      : undefined
                  }
                  onOpenFullGuide={() => setDetailExercise(activeExercise)}
                  onOpenFormCheck={() => {
                    setFormCheckExerciseId(activeExercise.id);
                    setActiveTab('formcheck');
                  }}
                />

                {/* Collapsible Exercise Queue (Tap any station to switch immediately!) */}
                <section className="rounded-3xl border border-slate-800 bg-[#121923] p-3.5">
                  <div className="mb-2 flex items-center justify-between px-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Exercise Queue ({plannedExercises.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowAddExerciseModal(true)}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-slate-800 px-2.5 text-[11px] font-bold text-emerald-300"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Finisher
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {plannedExercises.map((plan, idx) => {
                      const ex = EXERCISE_MAP[plan.exerciseId];
                      if (!ex) return null;
                      const slotSets = getSetsForSlot(plan);
                      const isEnded = Boolean((draft.endedSlots ?? {})[plan.slotId]);
                      const isDone = slotSets.length >= plan.sets || isEnded;
                      const isActive = idx === safeActiveIndex;

                      return (
                        <button
                          key={plan.slotId}
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({ ...prev, activeSlotIndex: idx }))
                          }
                          className={`flex min-h-[48px] w-full items-center justify-between gap-2 rounded-2xl border px-3 py-2 text-left transition ${
                            isActive
                              ? 'border-cyan-400/70 bg-cyan-950/35'
                              : isDone
                              ? 'border-emerald-500/30 bg-emerald-950/15'
                              : 'border-slate-800 bg-slate-950/60'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <span
                              className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold ${
                                isDone
                                  ? 'bg-emerald-500 text-slate-950'
                                  : isActive
                                  ? 'bg-cyan-400 text-slate-950'
                                  : 'bg-slate-800 text-slate-300'
                              }`}
                            >
                              {isDone ? <Check className="h-3.5 w-3.5 stroke-[3]" /> : idx + 1}
                            </span>
                            <div className="min-w-0">
                              <div className="truncate text-xs font-bold text-white">
                                {ex.name}
                              </div>
                              <div className="text-[10px] text-slate-400">
                                {STATION_MAP[ex.stationId]?.shortName} · {plan.targetWeightKg} kg
                              </div>
                            </div>
                          </div>
                          <span
                            className={`shrink-0 rounded-lg px-2 py-0.5 font-mono text-[11px] font-bold ${
                              isDone
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'bg-slate-800 text-slate-300'
                            }`}
                          >
                            {isEnded ? 'Ended' : `${slotSets.length}/${plan.sets}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Finish Workout & Get Coaching Review CTA */}
                <section className="rounded-3xl border border-cyan-500/30 bg-gradient-to-r from-emerald-950/40 to-cyan-950/40 p-4">
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span className="font-bold text-white">Done for today?</span>
                    <span>
                      {todaysSets.length}/{totalPrescribedSets} sets ·{' '}
                      {todaysVolumeKg.toLocaleString()} kg
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={todaysSets.length === 0 || finishingWorkout}
                    onClick={() => void handleFinishWorkout()}
                    className="mt-2.5 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-4 text-sm font-extrabold text-slate-950 shadow-xl shadow-emerald-500/20 transition active:scale-[0.98] disabled:opacity-40"
                  >
                    {finishingWorkout ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Generating Coaching Review...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" /> Finish Workout &amp; Get Coaching Review
                      </>
                    )}
                  </button>
                </section>
              </>
            )}
          </div>
        )}

        {activeTab === 'encyclopedia' && (
          <EncyclopediaView
            externalGymMode={settings.externalGymMode}
            onSelectExercise={(ex) => setDetailExercise(ex)}
          />
        )}

        {activeTab === 'formcheck' && (
          <FormCheckView
            selectedExerciseId={formCheckExerciseId}
            externalGymMode={settings.externalGymMode}
            geminiApiKey={settings.geminiApiKey}
            geminiModel={settings.geminiModel}
            soundEnabled={settings.restSoundEnabled}
            reports={formCheckReports}
            onSelectExerciseId={(id) => setFormCheckExerciseId(id)}
            onSaveReport={(rep) => {
              setFormCheckReports((prev) => {
                const next = [rep, ...prev.filter((r) => r.id !== rep.id)].slice(0, 20);
                saveFormCheckReports(next);
                return next;
              });
            }}
            onDeleteReport={(id) => {
              setFormCheckReports((prev) => {
                const next = prev.filter((r) => r.id !== id);
                saveFormCheckReports(next);
                return next;
              });
            }}
            onOpenExerciseGuide={(ex) => setDetailExercise(ex)}
          />
        )}

        {activeTab === 'schedule' && (
          <ScheduleProgressView
            recoveryList={recoveryList}
            logs={displayedLogs}
            feedbackHistory={displayedFeedback}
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
            demoMode={demoMode}
            syncing={syncing}
            lastSyncMessage={lastSyncMessage}
            storageError={storageError}
            onDismissStorageError={() => {
              clearLastStorageError();
              setStorageError(null);
            }}
            onUpdateSettings={handleUpdateSettings}
            onManualSync={async (forceAll) => {
              await runSheetsSync(logs, feedbackHistory, Boolean(forceAll));
            }}
            onImportComplete={() => {
              setLogs(loadLoggedSets());
              setFeedbackHistory(loadFeedbackHistory());
            }}
            onToggleDemoMode={() => {
              const next = !demoMode;
              setDemoMode(next);
              saveDemoMode(next);
            }}
            onClearAllData={() => {
              setLogs([]);
              saveLoggedSets([]);
              setFeedbackHistory([]);
              saveFeedbackHistory([]);
              setFormCheckReports([]);
              saveFormCheckReports([]);
              setRestTimer(null);
              setDraft(
                createFreshDraft('push', settings.profile.sessionDurationMinutes, 'normal')
              );
            }}
          />
        )}
      </main>

      {/* Isolated, Drift-Free Rest Timer Bar (Fixes P2-16) */}
      <RestTimerBar
        timer={restTimer}
        soundEnabled={settings.restSoundEnabled}
        onAdjust={(delta) =>
          setRestTimer((prev) => {
            if (!prev) return null;
            const currentRem = Math.max(0, Math.ceil((prev.endAtMs - Date.now()) / 1000));
            const nextRem = Math.max(0, currentRem + delta);
            return {
              ...prev,
              endAtMs: Date.now() + nextRem * 1000,
              totalSeconds: Math.max(prev.totalSeconds, nextRem),
            };
          })
        }
        onDismiss={() => setRestTimer(null)}
      />

      {/* Mobile Bottom Navigation Bar */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-800/90 bg-[#0b0f14]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md">
        <div className="mx-auto grid max-w-md grid-cols-5 px-1.5 py-1.5">
          {[
            { id: 'today' as TabId, label: 'Today', icon: Flame },
            { id: 'encyclopedia' as TabId, label: 'Guides', icon: BookOpen },
            { id: 'formcheck' as TabId, label: 'Form', icon: Video },
            { id: 'schedule' as TabId, label: 'Schedule', icon: CalendarDays },
            { id: 'settings' as TabId, label: 'Sync', icon: Settings2 },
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
        onOpenFormCheck={(ex) => {
          setFormCheckExerciseId(ex.id);
          setActiveTab('formcheck');
        }}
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
          onSkipExercise={() => handleEndExerciseSlot(swapTarget.slotId)}
          onApplySwap={(swap) => {
            setDraft((prev) => ({
              ...prev,
              swaps: {
                ...prev.swaps,
                [swapTarget.slotId]: swap,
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
                <h3 className="text-sm font-extrabold text-white">
                  Add Exercise to Today&apos;s Session
                </h3>
                <p className="text-[11px] text-slate-400">
                  Append a finisher, cardio block, or Impulse Stretch circuit
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddExerciseModal(false)}
                aria-label="Close add exercise modal"
                className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-800 text-slate-300"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="border-b border-slate-800 p-3">
              <input
                type="text"
                value={addSearch}
                onChange={(e) => setAddSearch(e.target.value)}
                placeholder="Search treadmill, stretch, face pull, pike..."
                className="min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none"
              />
            </div>
            <div className="flex-1 space-y-2 overflow-y-auto p-3">
              {getAvailableExercises(settings.externalGymMode)
                .filter((ex) => {
                  const alreadyIn = plannedExercises.some((p) => p.exerciseId === ex.id);
                  if (alreadyIn) return false;
                  const q = addSearch.trim().toLowerCase();
                  if (!q) return true;
                  return `${ex.name} ${STATION_MAP[ex.stationId]?.shortName} ${ex.primaryMuscles.join(
                    ' '
                  )}`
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
                    className="flex min-h-[52px] w-full items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-3 text-left hover:border-emerald-500/40"
                  >
                    <div>
                      <div className="text-xs font-bold text-white">{ex.name}</div>
                      <div className="text-[10px] text-slate-400">
                        {STATION_MAP[ex.stationId]?.shortName} · {ex.defaultSets} ×{' '}
                        {ex.repRange[0]}–{ex.repRange[1]}
                      </div>
                    </div>
                    <span className="rounded-lg bg-emerald-500/20 px-3 py-1.5 text-[11px] font-bold text-emerald-300">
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
