import type { AICoachingFeedback, LoggedSet } from '../types/gym';

export interface SyncResult {
  ok: boolean;
  syncedSetsCount: number;
  syncedFeedbackCount: number;
  message: string;
}

function validateWebAppUrl(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) {
    return 'Paste your Google Apps Script Web App URL in Gym & Sync first.';
  }
  if (trimmed.includes('docs.google.com/spreadsheets')) {
    return 'You pasted the Google Sheet URL instead of the Apps Script Web App URL. In Sheets go to Extensions → Apps Script → Deploy → Web app and copy the https://script.google.com/macros/s/.../exec URL.';
  }
  if (!trimmed.startsWith('https://script.google.com/')) {
    return 'Invalid URL: must start with https://script.google.com/macros/s/.../exec';
  }
  if (trimmed.endsWith('/dev')) {
    return 'You pasted the /dev test URL. Use Deploy → New deployment → Web app and copy the URL ending in /exec.';
  }
  if (!trimmed.includes('/exec')) {
    return 'URL must end with /exec (from Deploy → New deployment → Web app).';
  }
  return null;
}

/**
 * Tests live connectivity to the deployed Apps Script Web App (GET doGet).
 */
export async function testSheetsConnection(webAppUrl: string): Promise<{ ok: boolean; message: string }> {
  const validationErr = validateWebAppUrl(webAppUrl);
  if (validationErr) return { ok: false, message: validationErr };

  try {
    const res = await fetch(webAppUrl.trim(), { method: 'GET', redirect: 'follow' });
    const text = await res.text();
    if (text.trim().startsWith('<!DOCTYPE') || text.includes('accounts.google.com')) {
      return {
        ok: false,
        message:
          'Google returned a Sign-In page instead of JSON. In Apps Script click Deploy → Manage deployments → Edit → set "Who has access" to "Anyone" and select "New version" → Deploy.',
      };
    }
    try {
      const json = JSON.parse(text) as { status?: string; app?: string };
      if (json.status === 'ok') {
        return {
          ok: true,
          message: `Connected cleanly to ${json.app || 'Riversails_Workout_Log'}! Ready to sync.`,
        };
      }
    } catch {
      // Older script without doGet() returns Apps Script "Script function not found: doGet"
      if (text.includes('doGet')) {
        return {
          ok: true,
          message:
            'Endpoint reachable! (Tip: update Code.gs with the latest template & deploy a New Version to enable full health checks.)',
        };
      }
    }
    return {
      ok: false,
      message: `Unexpected response from Apps Script: ${text.slice(0, 120)}`,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Network/CORS blocked';
    return {
      ok: false,
      message: `Could not reach Apps Script (${msg}). Check that "Who has access" is set to "Anyone" and you deployed a New Version after saving Code.gs.`,
    };
  }
}

/**
 * Syncs Workout_Logs rows and AI_Feedback entries to the user's
 * Google Apps Script Web App (`Riversails_Workout_Log`) with strict response verification.
 */
export async function syncToGoogleSheets(
  webAppUrl: string,
  allLogs: LoggedSet[],
  allFeedback: AICoachingFeedback[],
  forceAll: boolean = false
): Promise<SyncResult> {
  const validationErr = validateWebAppUrl(webAppUrl);
  if (validationErr) {
    return {
      ok: false,
      syncedSetsCount: 0,
      syncedFeedbackCount: 0,
      message: validationErr,
    };
  }

  const trimmed = webAppUrl.trim();
  const pendingLogs = forceAll ? allLogs : allLogs.filter((l) => !l.synced);
  const pendingFeedback = forceAll ? allFeedback : allFeedback.filter((f) => !f.synced);

  if (pendingLogs.length === 0 && pendingFeedback.length === 0) {
    return {
      ok: true,
      syncedSetsCount: 0,
      syncedFeedbackCount: 0,
      message:
        allLogs.length === 0
          ? 'No sets logged yet. Log at least 1 set on the Today tab, then tap Sync Now.'
          : 'All local sets are already marked synced. Tap "Force Re-Sync All" below to push all sets again.',
    };
  }

  const payload = {
    spreadsheetName: 'Riversails_Workout_Log',
    workoutLogs: pendingLogs.map((l) => ({
      id: l.id,
      timestamp: l.timestamp,
      sessionId: l.sessionId,
      split: l.split,
      exerciseName: l.exerciseName,
      stationName: l.stationName,
      setNumber: l.setNumber,
      targetWeightKg: l.targetWeightKg,
      actualWeightKg: l.actualWeightKg,
      targetReps: l.targetReps,
      actualReps: l.actualReps,
      rpe: l.rpe,
      volumeKg: Math.round(l.actualWeightKg * l.actualReps),
      notes: l.notes,
    })),
    aiFeedback: pendingFeedback.map((f) => ({
      id: f.id,
      sessionId: f.sessionId,
      createdAt: f.createdAt,
      split: f.split,
      modelUsed: f.modelUsed,
      volumeAndPrSummary: f.volumeAndPrSummary,
      performanceAndFatigueCritique: f.performanceAndFatigueCritique,
      improvementAndNextTargets: f.improvementAndNextTargets,
      nextTargetsJson: JSON.stringify(f.nextTargets),
    })),
  };

  try {
    // text/plain avoids CORS preflight while still delivering raw JSON to e.postData.contents
    const response = await fetch(trimmed, {
      method: 'POST',
      redirect: 'follow',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
    });

    const bodyText = await response.text();

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${bodyText.slice(0, 100)}`);
    }

    if (bodyText.trim().startsWith('<!DOCTYPE') || bodyText.includes('accounts.google.com')) {
      return {
        ok: false,
        syncedSetsCount: 0,
        syncedFeedbackCount: 0,
        message:
          'Sync blocked: Apps Script returned a Google login page. Go to Apps Script → Deploy → Manage deployments → Edit → set "Who has access" to "Anyone" + select "New version" → Deploy.',
      };
    }

    let parsed: { status?: string; logsAdded?: number; error?: string } = {};
    try {
      parsed = JSON.parse(bodyText) as { status?: string; logsAdded?: number; error?: string };
    } catch {
      return {
        ok: false,
        syncedSetsCount: 0,
        syncedFeedbackCount: 0,
        message: `Apps Script did not return JSON (got: "${bodyText.slice(0, 110)}"). Make sure you saved Code.gs and deployed a New Version.`,
      };
    }

    if (parsed.status !== 'ok') {
      return {
        ok: false,
        syncedSetsCount: 0,
        syncedFeedbackCount: 0,
        message: `Apps Script error: ${parsed.error || bodyText.slice(0, 120)}`,
      };
    }

    return {
      ok: true,
      syncedSetsCount: pendingLogs.length,
      syncedFeedbackCount: pendingFeedback.length,
      message: `Verified ✓ Wrote ${parsed.logsAdded ?? pendingLogs.length} set(s) & ${pendingFeedback.length} AI review(s) into Workout_Logs / AI_Feedback!`,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Network/CORS error';
    return {
      ok: false,
      syncedSetsCount: 0,
      syncedFeedbackCount: 0,
      message: `Sync failed (${msg}). Verify: (1) URL ends in /exec, (2) Apps Script deployed as "Execute as: Me" + "Who has access: Anyone", (3) Deployed as a New Version after editing Code.gs.`,
    };
  }
}

/**
 * Ready-to-deploy Google Apps Script (`Code.gs`) for the user's Riversails_Workout_Log sheet.
 */
export const GOOGLE_APPS_SCRIPT_TEMPLATE = `// Paste into Extensions -> Apps Script inside your "Riversails_Workout_Log" Google Sheet
// Deploy -> New deployment -> Web app -> Execute as: Me -> Who has access: Anyone

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'ok', app: 'Riversails_Workout_Log' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var data = JSON.parse(e.postData.contents);

    var logSheet = ss.getSheetByName('Workout_Logs') || ss.insertSheet('Workout_Logs');
    if (logSheet.getLastRow() === 0) {
      logSheet.appendRow([
        'ID', 'Timestamp', 'Session_ID', 'Split', 'Exercise', 'Station',
        'Set', 'Target_kg', 'Actual_kg', 'Target_Reps', 'Actual_Reps', 'RPE', 'Volume_kg', 'Notes'
      ]);
    }
    var added = 0;
    (data.workoutLogs || []).forEach(function(row) {
      logSheet.appendRow([
        row.id, row.timestamp, row.sessionId, row.split, row.exerciseName, row.stationName,
        row.setNumber, row.targetWeightKg, row.actualWeightKg, row.targetReps, row.actualReps,
        row.rpe, row.volumeKg, row.notes
      ]);
      added++;
    });

    var fbSheet = ss.getSheetByName('AI_Feedback') || ss.insertSheet('AI_Feedback');
    if (fbSheet.getLastRow() === 0) {
      fbSheet.appendRow([
        'ID', 'Session_ID', 'Created_At', 'Split', 'Model',
        'Volume_PR_Summary', 'Performance_Fatigue_Critique', 'Next_Targets_Plan', 'Next_Targets_JSON'
      ]);
    }
    (data.aiFeedback || []).forEach(function(fb) {
      fbSheet.appendRow([
        fb.id, fb.sessionId, fb.createdAt, fb.split, fb.modelUsed,
        fb.volumeAndPrSummary, fb.performanceAndFatigueCritique,
        fb.improvementAndNextTargets, fb.nextTargetsJson
      ]);
    });

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'ok', logsAdded: added }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}`;
