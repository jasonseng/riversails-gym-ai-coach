import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  Cloud,
  CloudOff,
  Dumbbell,
  Flame,
  Keyboard,
  Loader2,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Settings2,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Undo2,
  Video,
  X,
  Zap,
  ZoomOut,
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
import { forceRefreshApp } from './services/pwaRefresh';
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
    removedSlots: {},
    endedSlots: {},
    extraExerciseIds: [],
    extraExerciseOverrides: {},
  };
}

const UI_SCALE_CYCLE: Array<'standard' | 'comfort' | 'compact'> = [
  'standard',
  'comfort',
  'compact',
];

const UI_SCALE_LABELS: Record<'standard' | 'comfort' | 'compact', string> = {
  standard: '100%',
  comfort: '92%',
  compact: '84%',
};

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
    const initLogs = loadLoggedSets();
    if (saved) {
      const savedSetCount = initLogs.filter(
        (l) => !l.deleted && l.sessionId === saved.sessionId
      ).length;
      const isToday = saved.dateKey === today;
      const isStaleEmptyActive = saved.status === 'active' && !isToday && savedSetCount === 0;

      // Never reopen an empty abandoned workout from an earlier day; keep active ones WITH logged sets!
      if (!isStaleEmptyActive && (isToday || (saved.status === 'active' && savedSetCount > 0))) {
        return {
          ...saved,
          status: saved.status ?? 'planned',
          activeSlotIndex: saved.activeSlotIndex ?? 0,
          readinessFeel: saved.readinessFeel ?? 'normal',
          sessionDurationMinutes:
            saved.sessionDurationMinutes ?? initialSettings.profile.sessionDurationMinutes,
          removedSlots: saved.removedSlots ?? {},
          extraExerciseOverrides: saved.extraExerciseOverrides ?? {},
          endedSlots: saved.endedSlots ?? {},
        };
      }
    }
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
  const [addCustomWeight, setAddCustomWeight] = useState('');
  const [addCustomSets, setAddCustomSets] = useState('');
  const [lastLoggedSetId, setLastLoggedSetId] = useState<string | null>(null);

  // Mobile UX: Update prompt, Refresh spinner, Virtual keyboard focus, Exit menu, Inline lineup edit
  const [swUpdateReady, setSwUpdateReady] = useState(false);
  const [refreshingApp, setRefreshingApp] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [showExitMenu, setShowExitMenu] = useState(false);
  const [expandedPlanSlotId, setExpandedPlanSlotId] = useState<string | null>(null);
  const [planWeightDraft, setPlanWeightDraft] = useState('');
  const [planSetsDraft, setPlanSetsDraft] = useState('');
  const [planMinRepDraft, setPlanMinRepDraft] = useState('');
  const [planMaxRepDraft, setPlanMaxRepDraft] = useState('');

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

  // Apply 1-tap UI zoom/scale density on root <html>
  useEffect(() => {
    document.documentElement.dataset.uiScale = settings.uiScale ?? 'standard';
  }, [settings.uiScale]);

  // Listen for Service Worker update notifications
  useEffect(() => {
    const onSwUpdate = () => setSwUpdateReady(true);
    window.addEventListener('rs-sw-update-ready', onSwUpdate);
    return () => window.removeEventListener('rs-sw-update-ready', onSwUpdate);
  }, []);

  // Track mobile virtual keyboard input focus so fixed bottom bars never crowd typing
  useEffect(() => {
    const isTextEntry = (el: EventTarget | null): boolean => {
      if (!(el instanceof HTMLElement)) return false;
      if (el.tagName === 'TEXTAREA') return true;
      if (el.tagName === 'INPUT') {
        const type = (el as HTMLInputElement).type.toLowerCase();
        return !['checkbox', 'radio', 'file', 'range', 'button', 'submit', 'reset'].includes(type);
      }
      return false;
    };
    const onFocusIn = (e: FocusEvent) => {
      if (isTextEntry(e.target)) setIsInputFocused(true);
    };
    const onFocusOut = () => {
      window.setTimeout(() => {
        setIsInputFocused(isTextEntry(document.activeElement));
      }, 60);
    };
    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('focusout', onFocusOut);
    return () => {
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
    };
  }, []);

  // Auto-reset abandoned empty active session when returning on a new day
  useEffect(() => {
    const checkStaleDay = () => {
      if (document.visibilityState !== 'visible') return;
      const today = getTodayDateKey();
      const setCount = displayedLogs.filter(
        (l) => !l.deleted && l.sessionId === draft.sessionId
      ).length;
      if (draft.status === 'active' && draft.dateKey !== today && setCount === 0) {
        setRestTimer(null);
        setShowExitMenu(false);
        setDraft(
          createFreshDraft(recommended.split, settings.profile.sessionDurationMinutes, 'normal')
        );
      }
    };
    document.addEventListener('visibilitychange', checkStaleDay);
    return () => document.removeEventListener('visibilitychange', checkStaleDay);
  }, [
    draft.status,
    draft.dateKey,
    draft.sessionId,
    displayedLogs,
    recommended.split,
    settings.profile.sessionDurationMinutes,
  ]);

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
      removedSlots: draft.removedSlots,
      sessionDurationMinutes: draft.sessionDurationMinutes,
      readinessFeel: draft.readinessFeel,
      profile: settings.profile,
    });
    const extras: PlannedExercise[] = [];
    (draft.extraExerciseIds ?? []).forEach((exId, idx) => {
      const ex = EXERCISE_MAP[exId];
      if (!ex) return;
      const slotId = `extra_${idx}_${ex.id}`;
      if (draft.removedSlots?.[slotId]) return;
      const prog = computeDoubleProgressionTarget(ex.id, priorLogs);
      const ov = draft.extraExerciseOverrides?.[ex.id];
      const swap = draft.swaps?.[slotId];
      const activeEx =
        swap?.toExerciseId && EXERCISE_MAP[swap.toExerciseId]
          ? EXERCISE_MAP[swap.toExerciseId]
          : ex;
      extras.push({
        slotId,
        exerciseId: activeEx.id,
        targetWeightKg:
          swap?.customWeightKg ?? ov?.customWeightKg ?? prog.targetWeightKg,
        sets: swap?.customSets ?? ov?.customSets ?? activeEx.defaultSets,
        repRange: swap?.customRepRange ?? ov?.customRepRange ?? prog.repRange,
        restSeconds: activeEx.defaultRestSeconds,
        tempo: swap?.customTempo ?? activeEx.tempo,
        progressionNote: swap?.reason
          ? `Swapped: ${swap.reason}`
          : `Added finisher · ${prog.progressionNote}`,
        swappedFromId: swap && swap.toExerciseId !== ex.id ? ex.id : undefined,
        requiresCalibration: swap?.requiresCalibration ?? prog.requiresCalibration,
      });
    });
    return [...base, ...extras];
  }, [
    draft.split,
    draft.swaps,
    draft.removedSlots,
    draft.extraExerciseIds,
    draft.extraExerciseOverrides,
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
    setExpandedPlanSlotId(null);
    setShowExitMenu(false);
    if (draft.status === 'active' && todaysSets.length > 0 && draft.split !== split) {
      // Switching splits mid-workout creates a clean planned session for the new split
      setDraft(createFreshDraft(split, draft.sessionDurationMinutes, draft.readinessFeel));
      return;
    }
    setDraft((prev) => ({
      ...prev,
      split,
      swaps: {},
      removedSlots: {},
      endedSlots: {},
      extraExerciseIds: [],
      extraExerciseOverrides: {},
      activeSlotIndex: 0,
      status: prev.status === 'completed' ? 'planned' : prev.status,
      reviewId: prev.status === 'completed' ? undefined : prev.reviewId,
    }));
  };

  const handleStartWorkout = () => {
    setExpandedPlanSlotId(null);
    setShowExitMenu(false);
    setDraft((prev) => ({
      ...prev,
      status: 'active',
      startedAtIso: todaysSets.length > 0 ? prev.startedAtIso : new Date().toISOString(),
    }));
  };

  const handleStartNewSession = () => {
    setRestTimer(null);
    setLastLoggedSetId(null);
    setShowExitMenu(false);
    setExpandedPlanSlotId(null);
    setDraft(
      createFreshDraft(
        recommended.split,
        settings.profile.sessionDurationMinutes,
        'normal'
      )
    );
  };

  const handleDiscardSessionSets = () => {
    if (!demoMode) {
      setLogs((prev) => {
        const next = prev.filter((l) => l.sessionId !== draft.sessionId);
        saveLoggedSets(next);
        return next;
      });
    }
    handleStartNewSession();
  };

  const handleCycleUiScale = () => {
    const cur = settings.uiScale ?? 'standard';
    const idx = UI_SCALE_CYCLE.indexOf(cur);
    const next = UI_SCALE_CYCLE[(idx + 1) % UI_SCALE_CYCLE.length];
    handleUpdateSettings({ ...settings, uiScale: next });
  };

  const handleTriggerRefresh = () => {
    if (refreshingApp) return;
    setRefreshingApp(true);
    void forceRefreshApp();
  };

  const openInlinePlanEditor = (plan: PlannedExercise) => {
    if (expandedPlanSlotId === plan.slotId) {
      setExpandedPlanSlotId(null);
      return;
    }
    setExpandedPlanSlotId(plan.slotId);
    setPlanWeightDraft(String(plan.targetWeightKg));
    setPlanSetsDraft(String(plan.sets));
    setPlanMinRepDraft(String(plan.repRange[0]));
    setPlanMaxRepDraft(String(plan.repRange[1]));
  };

  const applyInlinePlanOverride = (
    plan: PlannedExercise,
    overrides: { weightKg?: number; sets?: number; minRep?: number; maxRep?: number }
  ) => {
    const nextWeight =
      overrides.weightKg !== undefined && Number.isFinite(overrides.weightKg)
        ? Math.max(0, overrides.weightKg)
        : plan.targetWeightKg;
    const nextSets =
      overrides.sets !== undefined && Number.isFinite(overrides.sets)
        ? Math.min(8, Math.max(1, Math.round(overrides.sets)))
        : plan.sets;
    const rawMin =
      overrides.minRep !== undefined && Number.isFinite(overrides.minRep)
        ? Math.max(1, Math.round(overrides.minRep))
        : plan.repRange[0];
    const rawMax =
      overrides.maxRep !== undefined && Number.isFinite(overrides.maxRep)
        ? Math.max(rawMin, Math.round(overrides.maxRep))
        : Math.max(rawMin, plan.repRange[1]);

    setDraft((prev) => ({
      ...prev,
      swaps: {
        ...prev.swaps,
        [plan.slotId]: {
          ...(prev.swaps[plan.slotId] ?? { toExerciseId: plan.exerciseId }),
          toExerciseId: prev.swaps[plan.slotId]?.toExerciseId ?? plan.exerciseId,
          customWeightKg: nextWeight,
          customSets: nextSets,
          customRepRange: [rawMin, rawMax],
          reason: prev.swaps[plan.slotId]?.reason,
        },
      },
    }));
  };

  const handleRemovePlanSlot = (slotId: string) => {
    if (plannedExercises.length <= 1) return;
    setExpandedPlanSlotId(null);
    setDraft((prev) => ({
      ...prev,
      removedSlots: {
        ...(prev.removedSlots ?? {}),
        [slotId]: true,
      },
    }));
  };

  const handleResetPlanCustomizations = () => {
    setExpandedPlanSlotId(null);
    setDraft((prev) => ({
      ...prev,
      swaps: {},
      removedSlots: {},
      extraExerciseIds: [],
      extraExerciseOverrides: {},
      endedSlots: {},
    }));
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
  };

  const handleEditSet = (
    setId: string,
    updates: {
      actualWeightKg: number;
      actualReps: number;
      rpe: number;
      safetyFlag: SetSafetyFlag;
      notes: string;
    }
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
  const nextIncompleteIdx = plannedExercises.findIndex(
    (p, i) =>
      i > safeActiveIndex &&
      !(draft.endedSlots ?? {})[p.slotId] &&
      getSetsForSlot(p).length < p.sets
  );
  const nextExerciseObj =
    nextIncompleteIdx !== -1 ? EXERCISE_MAP[plannedExercises[nextIncompleteIdx].exerciseId] : undefined;
  const isStaleDatedActiveSession =
    draft.status === 'active' && draft.dateKey !== getTodayDateKey() && todaysSets.length > 0;
  const hasPlanCustomizations =
    Object.keys(draft.swaps ?? {}).length > 0 ||
    Object.keys(draft.removedSlots ?? {}).length > 0 ||
    (draft.extraExerciseIds?.length ?? 0) > 0;
  const currentUiScale = settings.uiScale ?? 'standard';
  const progressPct =
    totalPrescribedSets > 0
      ? Math.min(100, Math.round((todaysSets.length / totalPrescribedSets) * 100))
      : 0;

  return (
    <div className="min-h-screen bg-[#0b0f14] text-slate-100">
      {/* Sticky Mobile Top Header with Safe Area, 1-Tap Zoom-Out & Refresh */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#0b0f14]/95 pt-[max(0.625rem,env(safe-area-inset-top))] backdrop-blur-md">
        <div className="mx-auto flex max-w-md items-center justify-between gap-2 px-3 pb-2.5">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 text-slate-950 shadow-lg shadow-emerald-500/20">
              <Dumbbell className="h-4 w-4 stroke-[2.5]" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-[13px] font-extrabold tracking-tight text-white">
                Riversails AI Coach
              </h1>
              <div className="flex items-center gap-1 truncate text-[10px] font-semibold">
                <span
                  className={settings.externalGymMode ? 'text-purple-300' : 'text-emerald-400'}
                >
                  {settings.externalGymMode ? 'External Gym' : 'Riversails'}
                </span>
                {demoMode && (
                  <>
                    <span className="text-slate-600">•</span>
                    <span className="text-amber-300">DEMO</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {isInputFocused && (
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => (document.activeElement as HTMLElement | null)?.blur()}
                aria-label="Hide keyboard"
                className="flex min-h-[36px] items-center gap-1 rounded-full border border-cyan-500/40 bg-cyan-500/15 px-2.5 text-[10px] font-bold text-cyan-200 sm:hidden"
              >
                <Keyboard className="h-3.5 w-3.5" /> Done
              </button>
            )}
            <button
              type="button"
              onClick={handleCycleUiScale}
              title={`Interface zoom (${UI_SCALE_LABELS[currentUiScale]}) — tap to zoom out or reset`}
              aria-label={`Change interface zoom scale, currently ${UI_SCALE_LABELS[currentUiScale]}`}
              className="flex min-h-[36px] items-center gap-1 rounded-full border border-slate-700/80 bg-slate-900/90 px-2.5 text-[10px] font-bold text-slate-200 active:scale-95"
            >
              <ZoomOut className="h-3.5 w-3.5 text-cyan-400" />
              <span>{UI_SCALE_LABELS[currentUiScale]}</span>
            </button>
            <button
              type="button"
              onClick={handleTriggerRefresh}
              disabled={refreshingApp}
              title="Refresh & update app shell (keeps all logs)"
              aria-label="Refresh and update app"
              className={`relative flex h-9 w-9 items-center justify-center rounded-full border transition active:scale-95 ${
                swUpdateReady
                  ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                  : 'border-slate-700/80 bg-slate-900/90 text-slate-200'
              }`}
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshingApp ? 'animate-spin' : ''}`} />
              {swUpdateReady && (
                <span className="absolute right-0.5 top-0.5 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-[#0b0f14]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className={`flex min-h-[36px] items-center gap-1 rounded-full border px-2.5 text-[10px] font-bold transition ${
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
                  <CloudOff className="h-3.5 w-3.5" /> {pendingSyncCount}
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Mobile-First Container (Generous pb-48 when Rest Timer is active so Finish never overlaps!) */}
      <main
        className={`mx-auto max-w-md px-3.5 pt-3 ${
          isInputFocused ? 'pb-16 sm:pb-28' : restTimer ? 'pb-48' : 'pb-28'
        }`}
      >
        {/* Non-intrusive App Update Ready Banner */}
        {swUpdateReady && (
          <div className="mb-3 flex items-center justify-between gap-2 rounded-2xl border border-emerald-500/45 bg-emerald-950/35 px-3.5 py-2.5 text-xs text-emerald-200">
            <span className="font-semibold">
              New app update ready — refresh keeps all saved logs.
            </span>
            <button
              type="button"
              onClick={handleTriggerRefresh}
              className="shrink-0 rounded-lg bg-emerald-400 px-3 py-1.5 text-[11px] font-extrabold text-slate-950"
            >
              Refresh Now
            </button>
          </div>
        )}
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
            {/* Stale Previous-Day Active Session Banner */}
            {isStaleDatedActiveSession && (
              <div className="space-y-2 rounded-2xl border border-amber-500/45 bg-amber-950/30 p-3.5 text-xs text-amber-100">
                <div className="font-bold text-amber-200">
                  Open session from {draft.dateKey} ({todaysSets.length} sets logged)
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={finishingWorkout}
                    onClick={() => void handleFinishWorkout()}
                    className="min-h-[38px] rounded-xl bg-emerald-500 px-3 text-[11px] font-extrabold text-slate-950"
                  >
                    Finish &amp; Save Review
                  </button>
                  <button
                    type="button"
                    onClick={handleStartNewSession}
                    className="min-h-[38px] rounded-xl border border-slate-600 bg-slate-900 px-3 text-[11px] font-bold text-white"
                  >
                    Start Fresh Session Today
                  </button>
                </div>
              </div>
            )}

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
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => void handleFinishWorkout()}
                    className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-2xl bg-emerald-500 px-3 text-xs font-extrabold text-slate-950"
                  >
                    <Sparkles className="h-4 w-4" /> View Review
                  </button>
                  <button
                    type="button"
                    onClick={() => setDraft((prev) => ({ ...prev, status: 'active' }))}
                    className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-2xl border border-cyan-500/40 bg-cyan-950/30 px-3 text-xs font-bold text-cyan-200"
                  >
                    <Play className="h-3.5 w-3.5" /> Resume / Edit Sets
                  </button>
                  <button
                    type="button"
                    onClick={handleStartNewSession}
                    className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-2xl border border-slate-700 bg-slate-900 px-3 text-xs font-bold text-white"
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

                {/* Customizable Upcoming Exercise Preview List (Tap to key in kg/sets/reps before starting!) */}
                <section className="rounded-3xl border border-slate-800 bg-[#121923] p-3.5">
                  <div className="mb-2 flex items-center justify-between gap-2 px-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Today&apos;s Lineup ({plannedExercises.length})
                    </span>
                    <div className="flex items-center gap-1.5">
                      {hasPlanCustomizations && (
                        <button
                          type="button"
                          onClick={handleResetPlanCustomizations}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-slate-800/80 px-2.5 text-[11px] font-bold text-slate-300"
                        >
                          <RotateCcw className="h-3 w-3" /> Reset Plan
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setShowAddExerciseModal(true)}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-slate-800 px-2.5 text-[11px] font-bold text-emerald-300"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add
                      </button>
                    </div>
                  </div>
                  <div className="mb-2 px-1 text-[10px] text-slate-500">
                    Tap any lift to edit target weight, sets, reps, swap, or start directly.
                  </div>
                  <div className="space-y-2">
                    {plannedExercises.map((plan, idx) => {
                      const ex = EXERCISE_MAP[plan.exerciseId];
                      if (!ex) return null;
                      const isExpanded = expandedPlanSlotId === plan.slotId;
                      return (
                        <div
                          key={plan.slotId}
                          className={`overflow-hidden rounded-2xl border transition ${
                            isExpanded
                              ? 'border-cyan-500/50 bg-slate-950/90'
                              : 'border-slate-800/80 bg-slate-950/65 hover:border-emerald-500/40'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => openInlinePlanEditor(plan)}
                            className="flex w-full items-center justify-between gap-2 p-3 text-left"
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
                            <SlidersHorizontal
                              className={`h-4 w-4 shrink-0 ${
                                isExpanded ? 'text-cyan-400' : 'text-slate-500'
                              }`}
                            />
                          </button>

                          {isExpanded && (
                            <div className="space-y-2.5 border-t border-slate-800/80 bg-[#0d141d] p-3">
                              <div className="grid grid-cols-4 gap-1.5">
                                <label className="text-[10px] font-bold uppercase text-slate-400">
                                  Target kg
                                  <input
                                    type="text"
                                    inputMode="decimal"
                                    value={planWeightDraft}
                                    onFocus={(e) => e.currentTarget.select()}
                                    onChange={(e) => {
                                      const raw = e.target.value.replace(',', '.');
                                      if (!/^\d*\.?\d*$/.test(raw)) return;
                                      setPlanWeightDraft(raw);
                                      const val = Number(raw);
                                      if (raw && !Number.isNaN(val) && val >= 0) {
                                        applyInlinePlanOverride(plan, { weightKg: val });
                                      }
                                    }}
                                    className="mt-1 min-h-[40px] w-full rounded-xl border border-slate-700 bg-slate-950 px-2 text-center font-mono text-base font-bold text-white focus:border-emerald-400 focus:outline-none"
                                  />
                                </label>
                                <label className="text-[10px] font-bold uppercase text-slate-400">
                                  Sets
                                  <input
                                    type="text"
                                    inputMode="numeric"
                                    value={planSetsDraft}
                                    onFocus={(e) => e.currentTarget.select()}
                                    onChange={(e) => {
                                      const raw = e.target.value.replace(/[^\d]/g, '');
                                      setPlanSetsDraft(raw);
                                      const val = Number(raw);
                                      if (raw && !Number.isNaN(val) && val >= 1 && val <= 8) {
                                        applyInlinePlanOverride(plan, { sets: val });
                                      }
                                    }}
                                    className="mt-1 min-h-[40px] w-full rounded-xl border border-slate-700 bg-slate-950 px-2 text-center font-mono text-base font-bold text-emerald-300 focus:border-emerald-400 focus:outline-none"
                                  />
                                </label>
                                <label className="text-[10px] font-bold uppercase text-slate-400">
                                  Min Rep
                                  <input
                                    type="text"
                                    inputMode="numeric"
                                    value={planMinRepDraft}
                                    onFocus={(e) => e.currentTarget.select()}
                                    onChange={(e) => {
                                      const raw = e.target.value.replace(/[^\d]/g, '');
                                      setPlanMinRepDraft(raw);
                                      const val = Number(raw);
                                      if (raw && !Number.isNaN(val) && val >= 1) {
                                        applyInlinePlanOverride(plan, { minRep: val });
                                      }
                                    }}
                                    className="mt-1 min-h-[40px] w-full rounded-xl border border-slate-700 bg-slate-950 px-2 text-center font-mono text-base font-bold text-white focus:border-cyan-400 focus:outline-none"
                                  />
                                </label>
                                <label className="text-[10px] font-bold uppercase text-slate-400">
                                  Max Rep
                                  <input
                                    type="text"
                                    inputMode="numeric"
                                    value={planMaxRepDraft}
                                    onFocus={(e) => e.currentTarget.select()}
                                    onChange={(e) => {
                                      const raw = e.target.value.replace(/[^\d]/g, '');
                                      setPlanMaxRepDraft(raw);
                                      const val = Number(raw);
                                      if (raw && !Number.isNaN(val) && val >= 1) {
                                        applyInlinePlanOverride(plan, { maxRep: val });
                                      }
                                    }}
                                    className="mt-1 min-h-[40px] w-full rounded-xl border border-slate-700 bg-slate-950 px-2 text-center font-mono text-base font-bold text-white focus:border-cyan-400 focus:outline-none"
                                  />
                                </label>
                              </div>

                              <div className="flex flex-wrap items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setSwapTarget({
                                      slotId: plan.slotId,
                                      exercise: ex,
                                      currentWeightKg: plan.targetWeightKg,
                                      currentRepRange: plan.repRange,
                                    })
                                  }
                                  className="flex min-h-[38px] items-center gap-1 rounded-xl border border-amber-500/40 bg-amber-500/15 px-2.5 text-[11px] font-bold text-amber-200"
                                >
                                  <ArrowLeftRight className="h-3.5 w-3.5" /> Swap
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDetailExercise(ex)}
                                  className="flex min-h-[38px] items-center gap-1 rounded-xl bg-slate-800 px-2.5 text-[11px] font-bold text-cyan-300"
                                >
                                  <BookOpen className="h-3.5 w-3.5" /> Guide
                                </button>
                                {plannedExercises.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => handleRemovePlanSlot(plan.slotId)}
                                    className="flex min-h-[38px] items-center gap-1 rounded-xl border border-rose-500/30 bg-rose-950/25 px-2.5 text-[11px] font-bold text-rose-300"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" /> Remove
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => {
                                    setExpandedPlanSlotId(null);
                                    setShowExitMenu(false);
                                    setDraft((prev) => ({
                                      ...prev,
                                      status: 'active',
                                      activeSlotIndex: idx,
                                    }));
                                  }}
                                  className="ml-auto flex min-h-[38px] items-center gap-1 rounded-xl bg-emerald-500 px-3 text-[11px] font-extrabold text-slate-950"
                                >
                                  Train This Lift <ArrowRight className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              </>
            )}

            {/* ==================== STATE 3: DEDICATED ACTIVE WORKOUT MODE (Fixes P1-07!) ==================== */}
            {draft.status === 'active' && activePlan && activeExercise && (
              <>
                {/* Compact Active Workout HUD with Clear Exit & Escape Options */}
                <section className="rounded-2xl border border-emerald-500/35 bg-[#101824] p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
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
                        onClick={() => {
                          setShowExitMenu(false);
                          setDraft((prev) => ({ ...prev, status: 'planned' }));
                        }}
                        className="flex min-h-[36px] items-center gap-1 rounded-xl bg-slate-800 px-2.5 text-[11px] font-bold text-slate-200"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" /> Plan
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (todaysSets.length === 0) {
                            handleStartNewSession();
                          } else {
                            setShowExitMenu((v) => !v);
                          }
                        }}
                        className="min-h-[36px] rounded-xl border border-rose-500/40 bg-rose-950/35 px-2.5 text-[11px] font-bold text-rose-200"
                      >
                        Exit / New
                      </button>
                    </div>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>

                  {showExitMenu && (
                    <div className="mt-2.5 space-y-2 rounded-xl border border-rose-500/35 bg-slate-950/90 p-2.5 text-xs">
                      <div className="font-bold text-white">
                        Exit this workout ({todaysSets.length} sets logged)?
                      </div>
                      <div className="grid grid-cols-1 gap-1.5">
                        <button
                          type="button"
                          disabled={finishingWorkout}
                          onClick={() => {
                            setShowExitMenu(false);
                            void handleFinishWorkout();
                          }}
                          className="min-h-[40px] rounded-xl bg-emerald-500 px-3 text-[11px] font-extrabold text-slate-950"
                        >
                          Finish &amp; Review ({todaysSets.length} sets)
                        </button>
                        <button
                          type="button"
                          onClick={handleStartNewSession}
                          className="min-h-[40px] rounded-xl border border-cyan-500/40 bg-cyan-950/30 px-3 text-[11px] font-bold text-cyan-200"
                        >
                          New Session (Keep {todaysSets.length} Logged Sets)
                        </button>
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={handleDiscardSessionSets}
                            className="min-h-[38px] rounded-xl border border-rose-500/50 bg-rose-950/40 px-2.5 text-[11px] font-bold text-rose-200"
                          >
                            Discard Today&apos;s {todaysSets.length} Sets
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowExitMenu(false)}
                            className="min-h-[38px] rounded-xl bg-slate-800 px-2.5 text-[11px] font-bold text-slate-300"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </section>

                {/* SINGLE ACTIVE EXERCISE CARD — Zero scrolling needed to log! */}
                <WorkoutExerciseCard
                  key={activePlan.slotId}
                  index={safeActiveIndex}
                  plan={activePlan}
                  exercise={activeExercise}
                  loggedSetsForExercise={getSetsForSlot(activePlan)}
                  isEndedEarly={Boolean((draft.endedSlots ?? {})[activePlan.slotId])}
                  nextExerciseName={nextExerciseObj?.name}
                  onAdvanceNextExercise={
                    nextIncompleteIdx !== -1
                      ? () =>
                          setDraft((prev) => ({
                            ...prev,
                            activeSlotIndex: nextIncompleteIdx,
                          }))
                      : undefined
                  }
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

                {/* Finish Workout / Exit Plan CTA */}
                <section className="rounded-3xl border border-cyan-500/30 bg-gradient-to-r from-emerald-950/40 to-cyan-950/40 p-4">
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span className="font-bold text-white">Done for today?</span>
                    <span>
                      {todaysSets.length}/{totalPrescribedSets} sets ·{' '}
                      {todaysVolumeKg.toLocaleString()} kg
                    </span>
                  </div>
                  {todaysSets.length === 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setShowExitMenu(false);
                        setDraft((prev) => ({ ...prev, status: 'planned' }));
                      }}
                      className="mt-2.5 flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl border border-slate-700 bg-slate-900 px-4 text-sm font-extrabold text-slate-200 transition active:scale-[0.98]"
                    >
                      <ArrowLeft className="h-4 w-4" /> Exit Workout Mode / Change Plan
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={finishingWorkout}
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
                  )}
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

      {/* Isolated, Drift-Free Rest Timer Bar (Shifts compactly when typing on mobile) */}
      <RestTimerBar
        timer={restTimer}
        soundEnabled={settings.restSoundEnabled}
        compactForKeyboard={isInputFocused}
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

      {/* Mobile Bottom Navigation Bar (Auto-hidden on mobile while typing in an input!) */}
      <nav
        className={`fixed inset-x-0 bottom-0 z-30 border-t border-slate-800/90 bg-[#0b0f14]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md ${
          isInputFocused ? 'hidden sm:block' : ''
        }`}
      >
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
            className="flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-slate-800 bg-[#0e141d] pb-[env(safe-area-inset-bottom)] sm:rounded-3xl sm:pb-0"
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
            <div className="space-y-2 border-b border-slate-800 p-3">
              <input
                type="text"
                value={addSearch}
                onChange={(e) => setAddSearch(e.target.value)}
                placeholder="Search treadmill, stretch, face pull, pike..."
                className="min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-base text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  inputMode="decimal"
                  value={addCustomWeight}
                  onChange={(e) => {
                    const raw = e.target.value.replace(',', '.');
                    if (/^\d*\.?\d*$/.test(raw)) setAddCustomWeight(raw);
                  }}
                  placeholder="Optional start kg"
                  className="min-h-[40px] w-full rounded-xl border border-slate-800 bg-slate-950 px-3 text-base text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none"
                />
                <input
                  type="text"
                  inputMode="numeric"
                  value={addCustomSets}
                  onChange={(e) =>
                    setAddCustomSets(e.target.value.replace(/[^\d]/g, ''))
                  }
                  placeholder="Optional sets (1–8)"
                  className="min-h-[40px] w-full rounded-xl border border-slate-800 bg-slate-950 px-3 text-base text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none"
                />
              </div>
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
                      const wParsed = addCustomWeight ? Number(addCustomWeight) : undefined;
                      const sParsed = addCustomSets ? Number(addCustomSets) : undefined;
                      setDraft((prev) => ({
                        ...prev,
                        extraExerciseIds: [...(prev.extraExerciseIds ?? []), ex.id],
                        extraExerciseOverrides:
                          (wParsed !== undefined && Number.isFinite(wParsed)) ||
                          (sParsed !== undefined && Number.isFinite(sParsed) && sParsed >= 1)
                            ? {
                                ...(prev.extraExerciseOverrides ?? {}),
                                [ex.id]: {
                                  customWeightKg:
                                    wParsed !== undefined && Number.isFinite(wParsed)
                                      ? Math.max(0, wParsed)
                                      : undefined,
                                  customSets:
                                    sParsed !== undefined && Number.isFinite(sParsed)
                                      ? Math.min(8, Math.max(1, Math.round(sParsed)))
                                      : undefined,
                                },
                              }
                            : prev.extraExerciseOverrides,
                      }));
                      setShowAddExerciseModal(false);
                      setAddSearch('');
                      setAddCustomWeight('');
                      setAddCustomSets('');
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
