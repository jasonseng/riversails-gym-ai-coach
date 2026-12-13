import React, { useRef, useState } from 'react';
import {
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
  Trash2,
  Upload,
} from 'lucide-react';
import { EQUIPMENT_INVENTORY } from '../data/equipmentInventory';
import { GOOGLE_APPS_SCRIPT_TEMPLATE, testSheetsConnection } from '../services/sheetsSync';
import { exportFullJsonBackup, exportLogsToCsv, importJsonBackup } from '../services/storage';
import type { AICoachingFeedback, AppSettings, LoggedSet } from '../types/gym';

interface GymSyncSettingsViewProps {
  settings: AppSettings;
  logs: LoggedSet[];
  feedbackHistory: AICoachingFeedback[];
  syncing: boolean;
  lastSyncMessage: string;
  onUpdateSettings: (next: AppSettings) => void;
  onManualSync: (forceAll?: boolean) => Promise<void>;
  onImportComplete: () => void;
  onLoadDemoHistory: () => void;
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
  syncing,
  lastSyncMessage,
  onUpdateSettings,
  onManualSync,
  onImportComplete,
  onLoadDemoHistory,
  onClearAllData,
}) => {
  const [copiedScript, setCopiedScript] = useState(false);
  const [showScript, setShowScript] = useState(false);
  const [importStatus, setImportStatus] = useState('');
  const [testingConn, setTestingConn] = useState(false);
  const [testConnResult, setTestConnResult] = useState<{ ok: boolean; message: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const pendingSets = logs.filter((l) => !l.synced).length;
  const pendingFeedback = feedbackHistory.filter((f) => !f.synced).length;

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
      setImportStatus(`Restored ${res.logsCount} sets & ${res.feedbackCount} AI reviews.`);
      onImportComplete();
    } catch {
      setImportStatus('Invalid backup JSON file.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-4 pb-6">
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
      <section className="rounded-3xl border border-slate-800 bg-[#121923] p-4 space-y-3.5">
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
            <label className="text-xs font-bold text-slate-300">
              Gemini API Key (<code className="text-cyan-300">VITE_GEMINI_API_KEY</code>)
            </label>
            <span
              className={`text-[10px] font-bold ${
                settings.geminiApiKey.trim() ? 'text-emerald-400' : 'text-slate-500'
              }`}
            >
              {settings.geminiApiKey.trim() ? '✓ Saved locally' : 'Not set'}
            </span>
          </div>
          <input
            type="password"
            value={settings.geminiApiKey}
            onChange={(e) => onUpdateSettings({ ...settings, geminiApiKey: e.target.value })}
            placeholder="AIzaSy... (powers gemini-3.8-flash live swaps & reviews)"
            className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
          />
          <div className="mt-1 flex items-center justify-between text-[10px] text-slate-500">
            <span>Model: {settings.geminiModel}</span>
            <span>Stored privately on this device only</span>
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
            className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none"
          />
        </div>

        {/* Sync Now CTA + Test Connection + Force Re-Sync */}
        <button
          type="button"
          disabled={syncing}
          onClick={() => void onManualSync(false)}
          className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 text-sm font-extrabold text-slate-950 transition active:scale-[0.98] disabled:opacity-50"
        >
          {syncing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Syncing to Riversails_Workout_Log...
            </>
          ) : (
            <>
              <CloudUpload className="h-4 w-4" /> Sync Now ({pendingSets} pending sets ·{' '}
              {pendingFeedback} reviews)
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
            className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-cyan-500/35 bg-cyan-950/30 px-2.5 text-[11px] font-bold text-cyan-300 disabled:opacity-50"
          >
            {testingConn ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
            Test Connection
          </button>
          <button
            type="button"
            disabled={syncing || (logs.length === 0 && feedbackHistory.length === 0)}
            onClick={() => void onManualSync(true)}
            className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-amber-500/35 bg-amber-950/20 px-2.5 text-[11px] font-bold text-amber-300 disabled:opacity-40"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Force Re-Sync All ({logs.length})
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
            className="flex min-h-[40px] items-center justify-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-2 text-[11px] font-bold text-slate-200"
          >
            <Download className="h-3.5 w-3.5 text-cyan-400" /> JSON
          </button>
          <button
            type="button"
            onClick={() =>
              downloadFile(
                `riversails-workout-logs-${new Date().toISOString().slice(0, 10)}.csv`,
                exportLogsToCsv(logs),
                'text/csv'
              )
            }
            className="flex min-h-[40px] items-center justify-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-2 text-[11px] font-bold text-slate-200"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-400" /> CSV
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex min-h-[40px] items-center justify-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-2 text-[11px] font-bold text-slate-200"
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

        {/* Demo History & Reset Utilities */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              onLoadDemoHistory();
              setImportStatus('Loaded 4-week Riversails sample history (72h fatigue + double progression active!).');
            }}
            className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-cyan-500/30 bg-cyan-950/30 px-2.5 text-[11px] font-bold text-cyan-300"
          >
            <Database className="h-3.5 w-3.5" /> Load Demo History
          </button>
          <button
            type="button"
            onClick={() => {
              onClearAllData();
              setImportStatus('Cleared local workout logs & AI reviews.');
            }}
            className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-950/20 px-2.5 text-[11px] font-bold text-rose-300"
          >
            <Trash2 className="h-3.5 w-3.5" /> Reset Local Logs
          </button>
        </div>

        {/* Copyable Google Apps Script Code */}
        <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowScript((s) => !s)}
              className="flex items-center gap-1.5 text-xs font-bold text-slate-300"
            >
              <Code2 className="h-4 w-4 text-emerald-400" />
              Google Apps Script Setup (Code.gs)
            </button>
            <button
              type="button"
              onClick={() => void handleCopyScript()}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-cyan-300"
            >
              {copiedScript ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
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
          <div
            key={st.id}
            className="rounded-2xl border border-slate-800 bg-[#121923] p-3.5"
          >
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
