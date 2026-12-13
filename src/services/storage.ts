import type {
  AICoachingFeedback,
  AppSettings,
  LoggedSet,
  SplitType,
  WorkoutSessionRecord,
} from '../types/gym';

const DB_NAME = 'RiversailsGymCoachDB';
const DB_VERSION = 1;
const STORE_KV = 'kv_store';

const KEYS = {
  SETTINGS: 'rs_settings_v1',
  LOGS: 'rs_logged_sets_v1',
  SESSIONS: 'rs_sessions_v1',
  FEEDBACK: 'rs_ai_feedback_v1',
  ACTIVE_DRAFT: 'rs_active_session_draft_v1',
} as const;

export const DEFAULT_SETTINGS: AppSettings = {
  externalGymMode: false,
  geminiApiKey: import.meta.env.VITE_GEMINI_API_KEY || '',
  geminiModel: 'gemini-3.8-flash',
  sheetsWebAppUrl: import.meta.env.VITE_SHEETS_WEBAPP_URL || '',
  defaultSplitCycle: ['push', 'pull', 'legs', 'upper', 'lower'],
  restSoundEnabled: true,
  bodyweightKg: 75,
};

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
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbSet<T>(key: string, value: T): Promise<void> {
  const db = await openDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_KV, 'readwrite');
      tx.objectStore(STORE_KV).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

async function idbGet<T>(key: string): Promise<T | null> {
  const db = await openDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_KV, 'readonly');
      const req = tx.objectStore(STORE_KV).get(key);
      req.onsuccess = () => resolve((req.result as T) ?? null);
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
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function lsSet<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Quota fallback handled by IndexedDB
  }
  void idbSet(key, value);
}

export function loadSettings(): AppSettings {
  const saved = lsGet<Partial<AppSettings>>(KEYS.SETTINGS, {});
  return {
    ...DEFAULT_SETTINGS,
    ...saved,
    geminiApiKey: saved.geminiApiKey || DEFAULT_SETTINGS.geminiApiKey,
    sheetsWebAppUrl: saved.sheetsWebAppUrl || DEFAULT_SETTINGS.sheetsWebAppUrl,
  };
}

export function saveSettings(settings: AppSettings): void {
  lsSet(KEYS.SETTINGS, settings);
}

export function loadLoggedSets(): LoggedSet[] {
  return lsGet<LoggedSet[]>(KEYS.LOGS, []);
}

export function saveLoggedSets(sets: LoggedSet[]): void {
  lsSet(KEYS.LOGS, sets);
}

export function loadSessions(): WorkoutSessionRecord[] {
  return lsGet<WorkoutSessionRecord[]>(KEYS.SESSIONS, []);
}

export function saveSessions(sessions: WorkoutSessionRecord[]): void {
  lsSet(KEYS.SESSIONS, sessions);
}

export function loadFeedbackHistory(): AICoachingFeedback[] {
  return lsGet<AICoachingFeedback[]>(KEYS.FEEDBACK, []);
}

export function saveFeedbackHistory(items: AICoachingFeedback[]): void {
  lsSet(KEYS.FEEDBACK, items);
}

export interface ActiveDraft {
  sessionId: string;
  dateKey: string;
  split: SplitType;
  startedAtIso: string;
  swaps: Record<string, { toExerciseId: string; customWeightKg?: number; customRepRange?: [number, number]; customTempo?: string; reason?: string }>;
  extraExerciseIds?: string[];
}

export function loadActiveDraft(): ActiveDraft | null {
  return lsGet<ActiveDraft | null>(KEYS.ACTIVE_DRAFT, null);
}

export function saveActiveDraft(draft: ActiveDraft | null): void {
  lsSet(KEYS.ACTIVE_DRAFT, draft);
}

/**
 * Hydrates localStorage from IndexedDB if localStorage was ever cleared on mobile Safari/Chrome.
 */
export async function hydrateFromIndexedDbIfNeeded(): Promise<{
  logs: LoggedSet[];
  sessions: WorkoutSessionRecord[];
  feedback: AICoachingFeedback[];
}> {
  let logs = loadLoggedSets();
  let sessions = loadSessions();
  let feedback = loadFeedbackHistory();

  if (logs.length === 0) {
    const idbLogs = await idbGet<LoggedSet[]>(KEYS.LOGS);
    if (idbLogs && idbLogs.length > 0) {
      logs = idbLogs;
      lsSet(KEYS.LOGS, logs);
    }
  }
  if (sessions.length === 0) {
    const idbSessions = await idbGet<WorkoutSessionRecord[]>(KEYS.SESSIONS);
    if (idbSessions && idbSessions.length > 0) {
      sessions = idbSessions;
      lsSet(KEYS.SESSIONS, sessions);
    }
  }
  if (feedback.length === 0) {
    const idbFeedback = await idbGet<AICoachingFeedback[]>(KEYS.FEEDBACK);
    if (idbFeedback && idbFeedback.length > 0) {
      feedback = idbFeedback;
      lsSet(KEYS.FEEDBACK, feedback);
    }
  }
  return { logs, sessions, feedback };
}

export function exportFullJsonBackup(): string {
  const payload = {
    app: 'Riversails Gym AI Coach',
    exportedAt: new Date().toISOString(),
    version: 1,
    settings: { ...loadSettings(), geminiApiKey: '' }, // Do not leak API key in exported backup
    logs: loadLoggedSets(),
    sessions: loadSessions(),
    feedback: loadFeedbackHistory(),
  };
  return JSON.stringify(payload, null, 2);
}

export function importJsonBackup(jsonText: string): { logsCount: number; feedbackCount: number } {
  const parsed = JSON.parse(jsonText) as {
    logs?: LoggedSet[];
    sessions?: WorkoutSessionRecord[];
    feedback?: AICoachingFeedback[];
  };
  const existingLogs = loadLoggedSets();
  const mergedLogMap = new Map<string, LoggedSet>();
  for (const l of existingLogs) mergedLogMap.set(l.id, l);
  for (const l of parsed.logs ?? []) mergedLogMap.set(l.id, l);
  const mergedLogs = Array.from(mergedLogMap.values()).sort((a, b) =>
    a.timestamp.localeCompare(b.timestamp)
  );
  saveLoggedSets(mergedLogs);

  const existingFeedback = loadFeedbackHistory();
  const mergedFbMap = new Map<string, AICoachingFeedback>();
  for (const f of existingFeedback) mergedFbMap.set(f.id, f);
  for (const f of parsed.feedback ?? []) mergedFbMap.set(f.id, f);
  const mergedFb = Array.from(mergedFbMap.values()).sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
  saveFeedbackHistory(mergedFb);

  if (parsed.sessions) {
    const existingSessions = loadSessions();
    const map = new Map<string, WorkoutSessionRecord>();
    for (const s of existingSessions) map.set(s.id, s);
    for (const s of parsed.sessions) map.set(s.id, s);
    saveSessions(Array.from(map.values()));
  }

  return { logsCount: mergedLogs.length, feedbackCount: mergedFb.length };
}

export function exportLogsToCsv(logs: LoggedSet[]): string {
  const headers = [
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
    'Volume_kg',
    'Notes',
    'Synced',
  ];
  const escapeCsv = (val: string | number | boolean) => {
    const s = String(val ?? '');
    return s.includes(',') || s.includes('"') || s.includes('\n')
      ? `"${s.replace(/"/g, '""')}"`
      : s;
  };
  const rows = logs.map((l) =>
    [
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
      Math.round(l.actualWeightKg * l.actualReps),
      l.notes,
      l.synced ? 'YES' : 'NO',
    ]
      .map(escapeCsv)
      .join(',')
  );
  return [headers.join(','), ...rows].join('\n');
}
