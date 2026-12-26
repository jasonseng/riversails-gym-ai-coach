import type {
  AICoachingFeedback,
  AppSettings,
  FormCheckReport,
  LoggedSet,
  ReadinessFeel,
  SessionDurationMinutes,
  SessionLifecycleState,
  SplitType,
  WorkoutSessionRecord,
} from '../types/gym';

const DB_NAME = 'RiversailsGymCoachDB';
const DB_VERSION = 2;
const STORE_KV = 'kv_store';

const KEYS = {
  SETTINGS: 'rs_settings_v2',
  LOGS: 'rs_logged_sets_v1',
  SESSIONS: 'rs_sessions_v1',
  FEEDBACK: 'rs_ai_feedback_v1',
  ACTIVE_DRAFT: 'rs_active_session_draft_v2',
  REST_TIMER: 'rs_rest_timer_v1',
  DEMO_MODE: 'rs_demo_mode_v1',
  FORM_CHECKS: 'rs_form_checks_v1',
} as const;

export const DEFAULT_SETTINGS: AppSettings = {
  externalGymMode: false,
  geminiApiKey: '',
  geminiModel: 'gemini-3.8-flash',
  sheetsWebAppUrl: '',
  defaultSplitCycle: ['push', 'pull', 'legs', 'upper', 'lower'],
  restSoundEnabled: true,
  wakeLockEnabled: true,
  uiScale: 'standard',
  bodyweightKg: 75,
  profile: {
    goal: 'hypertrophy',
    experience: 'intermediate',
    daysPerWeek: 4,
    sessionDurationMinutes: 50,
  },
};

export interface PersistedRestTimer {
  endAtMs: number;
  totalSeconds: number;
  exerciseName: string;
  completedNotified?: boolean;
}

export interface ActiveDraft {
  sessionId: string;
  dateKey: string;
  split: SplitType;
  status: SessionLifecycleState;
  startedAtIso: string;
  completedAtIso?: string;
  reviewId?: string;
  activeSlotIndex: number;
  readinessFeel: ReadinessFeel;
  sessionDurationMinutes: SessionDurationMinutes;
  swaps: Record<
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
  extraExerciseIds?: string[];
  extraExerciseOverrides?: Record<
    string,
    {
      customWeightKg?: number;
      customSets?: number;
      customRepRange?: [number, number];
    }
  >;
  removedSlots?: Record<string, boolean>;
  endedSlots?: Record<string, string>;
  sessionNote?: string;
}

let lastStorageError: string | null = null;

export function getLastStorageError(): string | null {
  return lastStorageError;
}

export function clearLastStorageError(): void {
  lastStorageError = null;
}

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_KV)) {
          db.createObjectStore(STORE_KV);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => {
        lastStorageError = 'IndexedDB unavailable; using browser localStorage fallback.';
        resolve(null);
      };
    } catch {
      lastStorageError = 'IndexedDB blocked in this browser mode.';
      resolve(null);
    }
  });
}

async function idbSet<T>(key: string, value: T): Promise<boolean> {
  const db = await openDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_KV, 'readwrite');
      tx.objectStore(STORE_KV).put({ updatedAt: Date.now(), data: value }, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => {
        lastStorageError = 'Failed writing to IndexedDB storage. Export a JSON backup.';
        resolve(false);
      };
    } catch {
      lastStorageError = 'IndexedDB write exception. Export a JSON backup.';
      resolve(false);
    }
  });
}

async function idbGetWrapped<T>(key: string): Promise<{ updatedAt: number; data: T } | null> {
  const db = await openDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_KV, 'readonly');
      const req = tx.objectStore(STORE_KV).get(key);
      req.onsuccess = () => {
        const val = req.result;
        if (!val) return resolve(null);
        if (typeof val === 'object' && val !== null && 'updatedAt' in val && 'data' in val) {
          return resolve(val as { updatedAt: number; data: T });
        }
        return resolve({ updatedAt: 0, data: val as T });
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function lsGet<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as { __ts?: number; data?: T } | T;
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      '__ts' in parsed &&
      'data' in parsed
    ) {
      return (parsed as { data: T }).data;
    }
    return parsed as T;
  } catch {
    return fallback;
  }
}

function lsGetTs(key: string): number {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as { __ts?: number };
    return typeof parsed?.__ts === 'number' ? parsed.__ts : 1;
  } catch {
    return 0;
  }
}

function lsSet<T>(key: string, value: T): boolean {
  let lsOk = true;
  try {
    localStorage.setItem(key, JSON.stringify({ __ts: Date.now(), data: value }));
    lastStorageError = null;
  } catch {
    lsOk = false;
    lastStorageError =
      'Browser localStorage quota reached — persisting to IndexedDB. Please sync or export a backup.';
  }
  void idbSet(key, value);
  return lsOk;
}

export function loadSettings(): AppSettings {
  const legacy = lsGet<Partial<AppSettings>>('rs_settings_v1', {});
  const saved = lsGet<Partial<AppSettings>>(KEYS.SETTINGS, legacy);
  return {
    ...DEFAULT_SETTINGS,
    ...saved,
    profile: {
      ...DEFAULT_SETTINGS.profile,
      ...(saved.profile ?? {}),
    },
  };
}

export function saveSettings(settings: AppSettings): boolean {
  return lsSet(KEYS.SETTINGS, settings);
}

export function loadLoggedSets(): LoggedSet[] {
  const raw = lsGet<LoggedSet[]>(KEYS.LOGS, []);
  return raw.map((s) => ({
    ...s,
    revision: s.revision ?? 1,
  }));
}

export function saveLoggedSets(sets: LoggedSet[]): boolean {
  return lsSet(KEYS.LOGS, sets);
}

export function loadSessions(): WorkoutSessionRecord[] {
  return lsGet<WorkoutSessionRecord[]>(KEYS.SESSIONS, []);
}

export function saveSessions(sessions: WorkoutSessionRecord[]): boolean {
  return lsSet(KEYS.SESSIONS, sessions);
}

export function loadFeedbackHistory(): AICoachingFeedback[] {
  return lsGet<AICoachingFeedback[]>(KEYS.FEEDBACK, []).map((f) => ({
    ...f,
    revision: f.revision ?? 1,
  }));
}

export function saveFeedbackHistory(items: AICoachingFeedback[]): boolean {
  return lsSet(KEYS.FEEDBACK, items);
}

export function loadActiveDraft(): ActiveDraft | null {
  return lsGet<ActiveDraft | null>(KEYS.ACTIVE_DRAFT, null);
}

export function saveActiveDraft(draft: ActiveDraft | null): boolean {
  return lsSet(KEYS.ACTIVE_DRAFT, draft);
}

export function loadRestTimer(): PersistedRestTimer | null {
  return lsGet<PersistedRestTimer | null>(KEYS.REST_TIMER, null);
}

export function saveRestTimer(timer: PersistedRestTimer | null): boolean {
  return lsSet(KEYS.REST_TIMER, timer);
}

export function loadDemoMode(): boolean {
  return lsGet<boolean>(KEYS.DEMO_MODE, false);
}

export function saveDemoMode(enabled: boolean): void {
  lsSet(KEYS.DEMO_MODE, enabled);
}

const MAX_FORM_CHECK_REPORTS = 20;

export function loadFormCheckReports(): FormCheckReport[] {
  return lsGet<FormCheckReport[]>(KEYS.FORM_CHECKS, []);
}

export function saveFormCheckReports(reports: FormCheckReport[]): boolean {
  const trimmed = [...reports]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, MAX_FORM_CHECK_REPORTS);
  return lsSet(KEYS.FORM_CHECKS, trimmed);
}

/**
 * Hydrates from IndexedDB whenever IndexedDB has newer data than localStorage
 * (fixing stale nonempty localStorage overwriting newer IndexedDB records).
 */
export async function hydrateFromIndexedDbIfNeeded(): Promise<{
  logs: LoggedSet[];
  sessions: WorkoutSessionRecord[];
  feedback: AICoachingFeedback[];
  formChecks: FormCheckReport[];
  draft: ActiveDraft | null;
  settings: AppSettings;
}> {
  let logs = loadLoggedSets();
  let sessions = loadSessions();
  let feedback = loadFeedbackHistory();
  let formChecks = loadFormCheckReports();
  let draft = loadActiveDraft();
  let settings = loadSettings();

  const [idbLogs, idbSessions, idbFb, idbFormChecks, idbDraft, idbSettings] = await Promise.all([
    idbGetWrapped<LoggedSet[]>(KEYS.LOGS),
    idbGetWrapped<WorkoutSessionRecord[]>(KEYS.SESSIONS),
    idbGetWrapped<AICoachingFeedback[]>(KEYS.FEEDBACK),
    idbGetWrapped<FormCheckReport[]>(KEYS.FORM_CHECKS),
    idbGetWrapped<ActiveDraft | null>(KEYS.ACTIVE_DRAFT),
    idbGetWrapped<AppSettings>(KEYS.SETTINGS),
  ]);

  if (idbLogs && (idbLogs.updatedAt > lsGetTs(KEYS.LOGS) || (logs.length === 0 && idbLogs.data.length > 0))) {
    logs = idbLogs.data;
    lsSet(KEYS.LOGS, logs);
  }
  if (
    idbSessions &&
    (idbSessions.updatedAt > lsGetTs(KEYS.SESSIONS) ||
      (sessions.length === 0 && idbSessions.data.length > 0))
  ) {
    sessions = idbSessions.data;
    lsSet(KEYS.SESSIONS, sessions);
  }
  if (
    idbFb &&
    (idbFb.updatedAt > lsGetTs(KEYS.FEEDBACK) ||
      (feedback.length === 0 && idbFb.data.length > 0))
  ) {
    feedback = idbFb.data;
    lsSet(KEYS.FEEDBACK, feedback);
  }
  if (
    idbFormChecks &&
    (idbFormChecks.updatedAt > lsGetTs(KEYS.FORM_CHECKS) ||
      (formChecks.length === 0 && idbFormChecks.data.length > 0))
  ) {
    formChecks = idbFormChecks.data;
    lsSet(KEYS.FORM_CHECKS, formChecks);
  }
  if (idbDraft && idbDraft.updatedAt > lsGetTs(KEYS.ACTIVE_DRAFT)) {
    draft = idbDraft.data;
    lsSet(KEYS.ACTIVE_DRAFT, draft);
  }
  if (idbSettings && idbSettings.updatedAt > lsGetTs(KEYS.SETTINGS)) {
    settings = {
      ...DEFAULT_SETTINGS,
      ...idbSettings.data,
      profile: { ...DEFAULT_SETTINGS.profile, ...(idbSettings.data?.profile ?? {}) },
    };
    lsSet(KEYS.SETTINGS, settings);
  }

  return { logs, sessions, feedback, formChecks, draft, settings };
}

/**
 * Computes consistent lifting tonnage (kg) across UI, CSV, Gemini prompt, and Google Sheets.
 * Cardio logs duration only (0 kg tonnage); failed 0-rep attempts contribute 0 kg.
 */
export function computeSetVolumeKg(set: Pick<LoggedSet, 'actualWeightKg' | 'actualReps' | 'isCardio' | 'isPerHand' | 'safetyFlag'>): number {
  if (set.isCardio || set.safetyFlag === 'failed' || set.actualReps <= 0 || set.actualWeightKg <= 0) {
    return 0;
  }
  const multiplier = set.isPerHand ? 2 : 1;
  return Math.round(set.actualWeightKg * set.actualReps * multiplier);
}

/**
 * Exports genuine (non-demo) workout history only, stripping BOTH Gemini API key AND Sheets Web App URL
 * so backup files are completely safe to share or store in cloud drives.
 */
export function exportFullJsonBackup(): string {
  const realLogs = loadLoggedSets().filter((l) => !l.id.startsWith('demo_'));
  const realFeedback = loadFeedbackHistory().filter((f) => !f.id.startsWith('demo_'));
  const payload = {
    app: 'Riversails Gym AI Coach',
    exportedAt: new Date().toISOString(),
    version: 2,
    settings: {
      ...loadSettings(),
      geminiApiKey: '',
      sheetsWebAppUrl: '',
    },
    logs: realLogs,
    sessions: loadSessions(),
    feedback: realFeedback,
  };
  return JSON.stringify(payload, null, 2);
}

/**
 * Strictly validates backup JSON before writing anything so malformed files never corrupt state.
 */
export function importJsonBackup(jsonText: string): { logsCount: number; feedbackCount: number } {
  const parsed = JSON.parse(jsonText) as unknown;
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Backup file must be a valid JSON object.');
  }
  const obj = parsed as {
    app?: string;
    logs?: unknown;
    sessions?: unknown;
    feedback?: unknown;
  };
  if (obj.logs !== undefined && !Array.isArray(obj.logs)) {
    throw new Error('Malformed backup: "logs" must be an array.');
  }
  if (obj.feedback !== undefined && !Array.isArray(obj.feedback)) {
    throw new Error('Malformed backup: "feedback" must be an array.');
  }

  const validLogs = ((obj.logs as LoggedSet[]) ?? []).filter(
    (l) =>
      l &&
      typeof l.id === 'string' &&
      !l.id.startsWith('demo_') &&
      typeof l.exerciseId === 'string' &&
      typeof l.actualReps === 'number' &&
      typeof l.actualWeightKg === 'number'
  );

  const validFeedback = ((obj.feedback as AICoachingFeedback[]) ?? []).filter(
    (f) => f && typeof f.id === 'string' && typeof f.sessionId === 'string'
  );

  if (validLogs.length === 0 && validFeedback.length === 0) {
    throw new Error('No valid workout sets or AI reviews found in this backup file.');
  }

  const existingLogs = loadLoggedSets();
  const mergedLogMap = new Map<string, LoggedSet>();
  for (const l of existingLogs) mergedLogMap.set(l.id, l);
  for (const l of validLogs) {
    const prev = mergedLogMap.get(l.id);
    if (!prev || (l.revision ?? 1) >= (prev.revision ?? 1)) {
      mergedLogMap.set(l.id, { ...l, revision: l.revision ?? 1 });
    }
  }
  const mergedLogs = Array.from(mergedLogMap.values()).sort((a, b) =>
    a.timestamp.localeCompare(b.timestamp)
  );
  saveLoggedSets(mergedLogs);

  const existingFeedback = loadFeedbackHistory();
  const mergedFbMap = new Map<string, AICoachingFeedback>();
  for (const f of existingFeedback) mergedFbMap.set(f.id, f);
  for (const f of validFeedback) mergedFbMap.set(f.id, f);
  const mergedFb = Array.from(mergedFbMap.values()).sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
  saveFeedbackHistory(mergedFb);

  if (Array.isArray(obj.sessions)) {
    const existingSessions = loadSessions();
    const map = new Map<string, WorkoutSessionRecord>();
    for (const s of existingSessions) map.set(s.id, s);
    for (const s of obj.sessions as WorkoutSessionRecord[]) {
      if (s && typeof s.id === 'string') map.set(s.id, s);
    }
    saveSessions(Array.from(map.values()));
  }

  return { logsCount: mergedLogs.length, feedbackCount: mergedFb.length };
}

export function exportLogsToCsv(logs: LoggedSet[]): string {
  const realLogs = logs.filter((l) => !l.deleted && !l.id.startsWith('demo_'));
  const headers = [
    'ID',
    'Revision',
    'Timestamp',
    'Session_ID',
    'Split',
    'Exercise',
    'Station',
    'Set_Number',
    'Target_Weight_kg',
    'Actual_Weight_kg',
    'Target_Reps',
    'Actual_Reps',
    'RPE',
    'Safety_Flag',
    'Volume_kg',
    'Cardio_Min',
    'Notes',
    'Synced',
  ];
  const escapeCsv = (val: string | number | boolean) => {
    const s = String(val ?? '');
    return s.includes(',') || s.includes('"') || s.includes('\n')
      ? `"${s.replace(/"/g, '""')}"`
      : s;
  };
  const rows = realLogs.map((l) =>
    [
      l.id,
      l.revision ?? 1,
      l.timestamp,
      l.sessionId,
      l.split,
      l.exerciseName,
      l.stationName,
      l.setNumber,
      l.targetWeightKg,
      l.actualWeightKg,
      l.targetReps,
      l.actualReps,
      l.rpe,
      l.safetyFlag ?? 'clean',
      computeSetVolumeKg(l),
      l.isCardio ? l.actualReps : 0,
      l.notes,
      l.synced ? 'YES' : 'NO',
    ]
      .map(escapeCsv)
      .join(',')
  );
  return [headers.join(','), ...rows].join('\n');
}
