import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Camera,
  Check,
  CloudUpload,
  Code2,
  Copy,
  Database,
  Download,
  FileSpreadsheet,
  KeyRound,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Trash2,
  Upload,
  UserCheck,
  WifiOff,
} from 'lucide-react';
import { EQUIPMENT_INVENTORY } from '../data/equipmentInventory';
import { EXERCISES } from '../data/exercises';
import {
  GOOGLE_APPS_SCRIPT_TEMPLATE,
  isRecordPendingForDestination,
  testSheetsConnection,
} from '../services/sheetsSync';
import { exportFullJsonBackup, exportLogsToCsv, importJsonBackup } from '../services/storage';
import { forceRefreshApp } from '../services/pwaRefresh';
import type {
  AICoachingFeedback,
  AppSettings,
  LoggedSet,
  SessionDurationMinutes,
} from '../types/gym';

interface GymSyncSettingsViewProps {
  settings: AppSettings;
  logs: LoggedSet[];
  feedbackHistory: AICoachingFeedback[];
  demoMode: boolean;
  syncing: boolean;
  lastSyncMessage: string;
  storageError: string | null;
  onDismissStorageError: () => void;
  onUpdateSettings: (next: AppSettings) => void;
  onManualSync: (forceAll?: boolean) => Promise<void>;
  onImportComplete: () => void;
  onToggleDemoMode: () => void;
  onClearAllData: () => void;
}

function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const GymSyncSettingsView: React.FC<GymSyncSettingsViewProps> = ({
  settings,
  logs,
  feedbackHistory,
  demoMode,
  syncing,
  lastSyncMessage,
  storageError,
  onDismissStorageError,
  onUpdateSettings,
  onManualSync,
  onImportComplete,
  onToggleDemoMode,
  onClearAllData,
}) => {
  const [copiedScript, setCopiedScript] = useState(false);
  const [showScript, setShowScript] = useState(false);
  const [importStatus, setImportStatus] = useState('');
  const [testingConn, setTestingConn] = useState(false);
  const [testConnResult, setTestConnResult] = useState<{ ok: boolean; message: string } | null>(
    null
  );
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [offlineReady, setOfflineReady] = useState(false);
  const [downloadingGuides, setDownloadingGuides] = useState(false);
  const [guidesDownloadMsg, setGuidesDownloadMsg] = useState('');
  const [refreshingApp, setRefreshingApp] = useState(false);
  const [bodyweightDraft, setBodyweightDraft] = useState(() => String(settings.bodyweightKg));
  const [sessionMinsDraft, setSessionMinsDraft] = useState(() =>
    String(settings.profile.sessionDurationMinutes)
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setBodyweightDraft(String(settings.bodyweightKg));
  }, [settings.bodyweightKg]);

  useEffect(() => {
    setSessionMinsDraft(String(settings.profile.sessionDurationMinutes));
  }, [settings.profile.sessionDurationMinutes]);

  const realActiveLogs = logs.filter((l) => !l.deleted && !l.id.startsWith('demo_'));
  const pendingSets = realActiveLogs.filter((l) =>
    isRecordPendingForDestination(l, settings.sheetsWebAppUrl)
  ).length;
  const pendingFeedback = feedbackHistory.filter(
    (f) => !f.id.startsWith('demo_') && isRecordPendingForDestination(f, settings.sheetsWebAppUrl)
  ).length;

  // Verify cold-cache offline readiness by inspecting our precache cache
  useEffect(() => {
    let active = true;
    const checkOffline = async () => {
      try {
        if (!('caches' in window)) return;
        const cacheNames = await caches.keys();
        const shellCaches = cacheNames.filter((k) => k.startsWith('riversails-gym-ai-shell-'));
        let hasBundle = false;
        for (const name of shellCaches) {
          const cache = await caches.open(name);
          const keys = await cache.keys();
          if (keys.some((req) => req.url.includes('/assets/') && req.url.endsWith('.js'))) {
            hasBundle = true;
            break;
          }
        }
        if (active) setOfflineReady(hasBundle || Boolean(navigator.serviceWorker?.controller));
      } catch {
        // ignore
      }
    };
    void checkOffline();
    return () => {
      active = false;
    };
  }, []);

  const riversailsStations = EQUIPMENT_INVENTORY.filter((s) => s.scope === 'riversails');
  const externalStations = EQUIPMENT_INVENTORY.filter((s) => s.scope === 'external');

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_TEMPLATE);
      setCopiedScript(true);
      setTimeout(() => setCopiedScript(false), 2000);
    } catch {
      setShowScript(true);
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = importJsonBackup(text);
      setImportStatus(`Restored ${res.logsCount} sets & ${res.feedbackCount} reviews.`);
      onImportComplete();
    } catch (err) {
      setImportStatus(err instanceof Error ? err.message : 'Invalid backup JSON file.');
    } finally {
      e.target.value = '';
    }
  };

  const handleDownloadAllGuides = async () => {
    if (!('caches' in window)) {
      setGuidesDownloadMsg('Offline Cache API is unavailable in this browser.');
      return;
    }
    setDownloadingGuides(true);
    setGuidesDownloadMsg('');
    try {
      const cache = await caches.open('riversails-gym-ai-media-v5');
      const base = import.meta.env.BASE_URL || './';
      const photoSlugs = EXERCISES.filter((e) => e.hasGeneratedImages).map((e) => e.slug);
      const urls = photoSlugs.flatMap((slug) => [
        `${base}exercises/thumbs/${slug}-start.jpg`,
        `${base}exercises/thumbs/${slug}-end.jpg`,
      ]);
      let cached = 0;
      for (const u of urls) {
        try {
          const res = await fetch(u);
          if (res.ok) {
            await cache.put(u, res);
            cached++;
          }
        } catch {
          // continue best effort
        }
      }
      setGuidesDownloadMsg(`Cached ${cached} compressed exercise guide photos for offline use.`);
    } finally {
      setDownloadingGuides(false);
    }
  };

  return (
    <div className="space-y-4 pb-6">
      {/* Storage Write Warning (P0-05) */}
      {storageError && (
        <div className="flex items-start justify-between gap-2 rounded-2xl border border-rose-500/50 bg-rose-950/40 p-3.5 text-xs text-rose-200">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <div>
              <div className="font-bold text-white">Local Storage Warning</div>
              <p className="mt-0.5 text-[11px]">{storageError}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onDismissStorageError}
            className="rounded-lg bg-rose-500/20 px-2 py-1 text-[10px] font-bold text-rose-200"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Offline PWA Status & Guide Preloader */}
      <section className="rounded-3xl border border-emerald-500/25 bg-[#121923] p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
            <ShieldCheck className="h-4 w-4" /> Offline Condo Gym Reliability
          </div>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
              offlineReady
                ? 'bg-emerald-500/20 text-emerald-300'
                : 'bg-amber-500/20 text-amber-300'
            }`}
          >
            {offlineReady ? 'Offline Ready ✓' : 'Caching App...'}
          </span>
        </div>
        <p className="text-xs text-slate-400">
          Workouts save immediately to IndexedDB + localStorage and launch cleanly even with zero condo basement signal.
        </p>
        <div className="flex flex-col gap-2 pt-0.5 sm:flex-row">
          <button
            type="button"
            disabled={downloadingGuides}
            onClick={() => void handleDownloadAllGuides()}
            className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-cyan-500/35 bg-cyan-950/30 px-3 text-xs font-bold text-cyan-300 disabled:opacity-50"
          >
            {downloadingGuides ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Downloading Guide Photos...
              </>
            ) : (
              <>
                <WifiOff className="h-3.5 w-3.5" /> Download All Exercise Guides Offline
              </>
            )}
          </button>
          <button
            type="button"
            disabled={refreshingApp}
            onClick={() => {
              setRefreshingApp(true);
              void forceRefreshApp();
            }}
            className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-950/30 px-3 text-xs font-bold text-emerald-300 disabled:opacity-50"
          >
            {refreshingApp ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Updating...
              </>
            ) : (
              <>
                <RefreshCw className="h-3.5 w-3.5" /> Refresh &amp; Update App Shell
              </>
            )}
          </button>
        </div>
        {guidesDownloadMsg && (
          <p className="text-[11px] font-semibold text-emerald-300">{guidesDownloadMsg}</p>
        )}
      </section>

      {/* Training Profile & Screen Wake Lock (P1-10 & P1-07) */}
      <section className="rounded-3xl border border-slate-800 bg-[#121923] p-4 space-y-3">
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-300">
          <UserCheck className="h-4 w-4" /> Training Profile &amp; Workout Preferences
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {(['hypertrophy', 'strength', 'recomp'] as const).map((goal) => (
            <button
              key={goal}
              type="button"
              onClick={() =>
                onUpdateSettings({
                  ...settings,
                  profile: { ...settings.profile, goal },
                })
              }
              className={`min-h-[42px] rounded-xl text-xs font-bold capitalize ${
                settings.profile.goal === goal
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-slate-900 text-slate-300'
              }`}
            >
              {goal}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <div className="mb-1 text-[10px] font-bold uppercase text-slate-400">Experience</div>
            <div className="grid grid-cols-3 gap-1">
              {(['beginner', 'intermediate', 'advanced'] as const).map((exp) => (
                <button
                  key={exp}
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      ...settings,
                      profile: { ...settings.profile, experience: exp },
                    })
                  }
                  className={`min-h-[38px] rounded-lg text-[10px] font-bold capitalize ${
                    settings.profile.experience === exp
                      ? 'bg-cyan-400 text-slate-950'
                      : 'bg-slate-900 text-slate-300'
                  }`}
                >
                  {exp.slice(0, 5)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1 text-[10px] font-bold uppercase text-slate-400">Days / Week</div>
            <div className="grid grid-cols-4 gap-1">
              {([2, 3, 4, 5] as const).map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      ...settings,
                      profile: { ...settings.profile, daysPerWeek: days },
                    })
                  }
                  className={`min-h-[38px] rounded-lg text-xs font-bold ${
                    settings.profile.daysPerWeek === days
                      ? 'bg-cyan-400 text-slate-950'
                      : 'bg-slate-900 text-slate-300'
                  }`}
                >
                  {days}d
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[10px] font-bold uppercase text-slate-400">
              Default Session Length (min)
            </label>
            <div className="grid grid-cols-4 gap-1">
              {([20, 35, 50, 65] as SessionDurationMinutes[]).map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      ...settings,
                      profile: { ...settings.profile, sessionDurationMinutes: mins },
                    })
                  }
                  className={`min-h-[40px] rounded-xl text-xs font-bold ${
                    settings.profile.sessionDurationMinutes === mins
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-900 text-slate-300'
                  }`}
                >
                  {mins}m
                </button>
              ))}
            </div>
            <input
              type="text"
              inputMode="numeric"
              value={sessionMinsDraft}
              onFocus={(e) => e.currentTarget.select()}
              onChange={(e) => {
                const raw = e.target.value.replace(/[^\d]/g, '');
                setSessionMinsDraft(raw);
                const parsed = Number(raw);
                if (raw && !Number.isNaN(parsed) && parsed >= 10 && parsed <= 180) {
                  onUpdateSettings({
                    ...settings,
                    profile: { ...settings.profile, sessionDurationMinutes: parsed },
                  });
                }
              }}
              onBlur={() => {
                const parsed = Number(sessionMinsDraft);
                const clamped =
                  !sessionMinsDraft || Number.isNaN(parsed)
                    ? settings.profile.sessionDurationMinutes
                    : Math.min(180, Math.max(10, Math.round(parsed)));
                setSessionMinsDraft(String(clamped));
                if (clamped !== settings.profile.sessionDurationMinutes) {
                  onUpdateSettings({
                    ...settings,
                    profile: { ...settings.profile, sessionDurationMinutes: clamped },
                  });
                }
              }}
              placeholder="Custom (10–180)"
              className="mt-1.5 min-h-[42px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-base font-bold text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-[10px] font-bold uppercase text-slate-400">
              Bodyweight (kg)
            </label>
            <input
              type="text"
              inputMode="decimal"
              value={bodyweightDraft}
              onFocus={(e) => e.currentTarget.select()}
              onChange={(e) => {
                const raw = e.target.value.replace(',', '.');
                if (!/^\d*\.?\d*$/.test(raw)) return;
                setBodyweightDraft(raw);
                const parsed = Number(raw);
                if (raw && !Number.isNaN(parsed) && parsed >= 25 && parsed <= 250) {
                  onUpdateSettings({ ...settings, bodyweightKg: parsed });
                }
              }}
              onBlur={() => {
                const parsed = Number(bodyweightDraft);
                const clamped =
                  !bodyweightDraft || Number.isNaN(parsed)
                    ? settings.bodyweightKg
                    : Math.min(250, Math.max(25, parsed));
                setBodyweightDraft(String(clamped));
                if (clamped !== settings.bodyweightKg) {
                  onUpdateSettings({ ...settings, bodyweightKg: clamped });
                }
              }}
              placeholder="e.g. 75"
              className="min-h-[42px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-base font-bold text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none"
            />
            <p className="mt-1 text-[10px] text-slate-500">
              Used for bodyweight tonnage &amp; AI strength ratios.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/70 px-3 py-2.5">
          <div className="flex items-center gap-2">
            <Smartphone className="h-4 w-4 text-emerald-400" />
            <div>
              <div className="text-xs font-bold text-white">Keep Screen Awake in Workout Mode</div>
              <div className="text-[10px] text-slate-400">Uses Wake Lock API while lifting</div>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.wakeLockEnabled}
            onClick={() =>
              onUpdateSettings({ ...settings, wakeLockEnabled: !settings.wakeLockEnabled })
            }
            className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full transition ${
              settings.wakeLockEnabled ? 'bg-emerald-500' : 'bg-slate-700'
            }`}
          >
            <span
              className={`inline-block h-6 w-6 transform rounded-full bg-white shadow transition ${
                settings.wakeLockEnabled ? 'translate-x-7' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </section>

      {/* External / Full Gym Mode Toggle */}
      <section className="rounded-3xl border border-slate-800 bg-[#121923] p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-purple-300">
              <Building2 className="h-4 w-4" /> Training Location Mode
            </div>
            <h3 className="mt-1 text-base font-extrabold text-white">
              {settings.externalGymMode ? 'External / Full Commercial Gym' : 'Riversails Condo Gym'}
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Toggle on when visiting an external gym to unlock Barbell Squat Rack, 45° Leg Press,
              EZ-Curl Bar, Kettlebells &amp; Plate-Loaded Machines.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.externalGymMode}
            onClick={() =>
              onUpdateSettings({ ...settings, externalGymMode: !settings.externalGymMode })
            }
            className={`relative mt-1 inline-flex h-8 w-14 shrink-0 items-center rounded-full transition ${
              settings.externalGymMode ? 'bg-purple-500' : 'bg-slate-700'
            }`}
          >
            <span
              className={`inline-block h-6 w-6 transform rounded-full bg-white shadow transition ${
                settings.externalGymMode ? 'translate-x-7' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </section>

      {/* AI Coach & Google Sheets Sync Configuration */}
      <section className="space-y-3.5 rounded-3xl border border-slate-800 bg-[#121923] p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-300">
            <KeyRound className="h-4 w-4" /> Gemini AI &amp; Google Sheets Sync
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
              pendingSets + pendingFeedback === 0
                ? 'bg-emerald-500/20 text-emerald-300'
                : 'bg-amber-500/20 text-amber-300'
            }`}
          >
            {pendingSets + pendingFeedback} pending
          </span>
        </div>

        {/* Gemini API Key */}
        <div>
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-300">Personal Gemini API Key</label>
            <span
              className={`text-[10px] font-bold ${
                settings.geminiApiKey.trim() ? 'text-emerald-400' : 'text-slate-500'
              }`}
            >
              {settings.geminiApiKey.trim() ? '✓ Saved locally' : 'Optional (offline coach active)'}
            </span>
          </div>
          <input
            type="password"
            value={settings.geminiApiKey}
            onChange={(e) => onUpdateSettings({ ...settings, geminiApiKey: e.target.value })}
            placeholder="AIzaSy... (stored only in this browser, never exported)"
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
          />
          <div className="mt-1 flex items-center justify-between text-[10px] text-slate-500">
            <span>Excluded from builds &amp; JSON backups</span>
          </div>
          <div className="mt-2.5 space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-slate-300">Gemini Model</label>
              <div className="flex gap-1">
                {(['gemini-3.8-flash', 'gemini-2.5-flash', 'gemini-2.5-pro'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => onUpdateSettings({ ...settings, geminiModel: m })}
                    className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                      settings.geminiModel === m
                        ? 'bg-cyan-400 text-slate-950'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {m.replace('gemini-', '')}
                  </button>
                ))}
              </div>
            </div>
            <input
              type="text"
              value={settings.geminiModel}
              onChange={(e) => onUpdateSettings({ ...settings, geminiModel: e.target.value })}
              onBlur={() => {
                if (!settings.geminiModel.trim()) {
                  onUpdateSettings({ ...settings, geminiModel: 'gemini-3.8-flash' });
                }
              }}
              placeholder="gemini-2.5-flash"
              className="min-h-[42px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-base font-mono text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>
        </div>

        {/* Google Apps Script URL */}
        <div>
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-300">
              Google Apps Script Web App URL (<code className="text-emerald-300">Riversails_Workout_Log</code>)
            </label>
            <span
              className={`text-[10px] font-bold ${
                settings.sheetsWebAppUrl.trim() ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              {settings.sheetsWebAppUrl.trim() ? '✓ URL Saved' : 'Paste /exec URL'}
            </span>
          </div>
          <input
            type="url"
            value={settings.sheetsWebAppUrl}
            onChange={(e) => onUpdateSettings({ ...settings, sheetsWebAppUrl: e.target.value })}
            placeholder="https://script.google.com/macros/s/.../exec"
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none"
          />
        </div>

        {demoMode && (
          <div className="rounded-xl border border-amber-500/40 bg-amber-950/30 px-3 py-2 text-[11px] font-semibold text-amber-200">
            Demo Mode is ON — Google Sheets sync is paused so sample sets never mix into your real spreadsheet.
          </div>
        )}

        <button
          type="button"
          disabled={syncing || demoMode}
          onClick={() => void onManualSync(false)}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 text-sm font-extrabold text-slate-950 transition active:scale-[0.98] disabled:opacity-45"
        >
          {syncing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Syncing to Riversails_Workout_Log...
            </>
          ) : (
            <>
              <CloudUpload className="h-4 w-4" /> Sync Now ({pendingSets} sets · {pendingFeedback}{' '}
              reviews)
            </>
          )}
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={testingConn}
            onClick={async () => {
              setTestingConn(true);
              setTestConnResult(null);
              try {
                const res = await testSheetsConnection(settings.sheetsWebAppUrl);
                setTestConnResult(res);
              } finally {
                setTestingConn(false);
              }
            }}
            className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-cyan-500/35 bg-cyan-950/30 px-2.5 text-[11px] font-bold text-cyan-300 disabled:opacity-50"
          >
            {testingConn ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Check className="h-3.5 w-3.5" />
            )}
            Test Sheet Access
          </button>
          <button
            type="button"
            disabled={syncing || demoMode || (realActiveLogs.length === 0 && feedbackHistory.length === 0)}
            onClick={() => void onManualSync(true)}
            className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-amber-500/35 bg-amber-950/20 px-2.5 text-[11px] font-bold text-amber-300 disabled:opacity-40"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Safe Upsert All ({realActiveLogs.length})
          </button>
        </div>

        {testConnResult && (
          <p
            className={`rounded-xl border px-3 py-2 text-[11px] leading-relaxed ${
              testConnResult.ok
                ? 'border-emerald-500/35 bg-emerald-950/30 text-emerald-200'
                : 'border-rose-500/40 bg-rose-950/30 text-rose-200'
            }`}
          >
            {testConnResult.message}
          </p>
        )}

        {lastSyncMessage && (
          <p className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-[11px] leading-relaxed text-slate-200">
            {lastSyncMessage}
          </p>
        )}

        {/* JSON / CSV Backups */}
        <div className="grid grid-cols-3 gap-2 pt-1">
          <button
            type="button"
            onClick={() =>
              downloadFile(
                `riversails-backup-${new Date().toISOString().slice(0, 10)}.json`,
                exportFullJsonBackup(),
                'application/json'
              )
            }
            className="flex min-h-[44px] items-center justify-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-2 text-[11px] font-bold text-slate-200"
          >
            <Download className="h-3.5 w-3.5 text-cyan-400" /> JSON
          </button>
          <button
            type="button"
            onClick={() =>
              downloadFile(
                `riversails-workout-logs-${new Date().toISOString().slice(0, 10)}.csv`,
                exportLogsToCsv(realActiveLogs),
                'text/csv'
              )
            }
            className="flex min-h-[44px] items-center justify-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-2 text-[11px] font-bold text-slate-200"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-400" /> CSV
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex min-h-[44px] items-center justify-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-2 text-[11px] font-bold text-slate-200"
          >
            <Upload className="h-3.5 w-3.5 text-amber-400" /> Restore
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={(e) => void handleImportFile(e)}
            className="hidden"
          />
        </div>
        {importStatus && <p className="text-[11px] font-semibold text-emerald-300">{importStatus}</p>}

        {/* Isolated Demo Mode + Protected 2-Step Reset */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={onToggleDemoMode}
            className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-2.5 text-[11px] font-bold ${
              demoMode
                ? 'border-amber-400 bg-amber-400 text-slate-950'
                : 'border-cyan-500/30 bg-cyan-950/30 text-cyan-300'
            }`}
          >
            <Database className="h-3.5 w-3.5" />
            {demoMode ? 'Exit Demo Mode' : 'Preview Demo Mode'}
          </button>
          <button
            type="button"
            onClick={() => setConfirmResetOpen((o) => !o)}
            className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-950/20 px-2.5 text-[11px] font-bold text-rose-300"
          >
            <Trash2 className="h-3.5 w-3.5" /> Reset Local Logs
          </button>
        </div>

        {/* 2-Step Confirmation Guard (Fixes P0-05 accidental wipe) */}
        {confirmResetOpen && (
          <div className="space-y-2.5 rounded-2xl border border-rose-500/50 bg-rose-950/35 p-3.5 text-xs">
            <div className="font-extrabold text-rose-200">
              Confirm Permanent Local Wipe?
            </div>
            <p className="text-[11px] text-rose-100/90">
              You have <strong>{realActiveLogs.length} logged sets</strong> ({pendingSets} unsynced) and{' '}
              <strong>{feedbackHistory.length} reviews</strong> stored locally. Export a backup first if needed.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  downloadFile(
                    `riversails-pre-reset-backup-${new Date().toISOString().slice(0, 10)}.json`,
                    exportFullJsonBackup(),
                    'application/json'
                  )
                }
                className="min-h-[40px] rounded-xl bg-slate-800 px-3 text-[11px] font-bold text-cyan-300"
              >
                1. Download Backup
              </button>
              <button
                type="button"
                onClick={() => {
                  onClearAllData();
                  setConfirmResetOpen(false);
                  setImportStatus('Cleared local workout logs & reviews.');
                }}
                className="min-h-[40px] rounded-xl bg-rose-500 px-3 text-[11px] font-extrabold text-white"
              >
                2. Confirm Wipe
              </button>
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="min-h-[40px] rounded-xl bg-slate-900 px-3 text-[11px] font-bold text-slate-300"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Updated Google Apps Script Code (Uses openById + LockService + ID deduplication!) */}
        <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowScript((s) => !s)}
              className="flex min-h-[38px] items-center gap-1.5 text-xs font-bold text-slate-300"
            >
              <Code2 className="h-4 w-4 text-emerald-400" />
              Google Apps Script v2 (openById + Dedup)
            </button>
            <button
              type="button"
              onClick={() => void handleCopyScript()}
              className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-slate-800 px-3 text-[11px] font-bold text-cyan-300"
            >
              {copiedScript ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedScript ? 'Copied' : 'Copy Code'}
            </button>
          </div>
          {showScript && (
            <pre className="mt-2 max-h-52 overflow-auto rounded-xl bg-black/70 p-2.5 font-mono text-[10px] leading-relaxed text-emerald-200">
              {GOOGLE_APPS_SCRIPT_TEMPLATE}
            </pre>
          )}
        </div>
      </section>

      {/* Audited Riversails Equipment Inventory */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
            <Camera className="h-4 w-4" /> Photo-Verified Riversails Gym Inventory
          </div>
          <span className="text-[10px] text-slate-500">24 photos audited</span>
        </div>

        {riversailsStations.map((st) => (
          <div key={st.id} className="rounded-2xl border border-slate-800 bg-[#121923] p-3.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 className="text-sm font-extrabold text-white">{st.name}</h4>
                <p className="text-[11px] text-cyan-300">{st.brandModel}</p>
              </div>
              <span className="shrink-0 rounded-lg bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                {st.verifiedFromPhotos.length} photos
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-400">{st.description}</p>
            <div className="mt-2 rounded-xl bg-slate-950/80 px-2.5 py-1.5 text-[11px] font-semibold text-amber-200">
              {st.weightUnitNote}
            </div>
            {st.attachments && st.attachments.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {st.attachments.map((att) => (
                  <span
                    key={att}
                    className="rounded-md bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300"
                  >
                    {att}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}

        {settings.externalGymMode && (
          <>
            <div className="flex items-center gap-1.5 px-1 pt-2 text-xs font-bold uppercase tracking-wider text-purple-300">
              <RefreshCw className="h-3.5 w-3.5" /> External Full Gym Stations Enabled
            </div>
            {externalStations.map((st) => (
              <div
                key={st.id}
                className="rounded-2xl border border-purple-500/30 bg-purple-950/15 p-3.5"
              >
                <h4 className="text-sm font-extrabold text-white">{st.name}</h4>
                <p className="mt-0.5 text-xs text-slate-400">{st.description}</p>
                <div className="mt-1.5 text-[11px] font-semibold text-purple-200">
                  {st.weightUnitNote}
                </div>
              </div>
            ))}
          </>
        )}
      </section>
    </div>
  );
};
