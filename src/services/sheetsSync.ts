import type { AICoachingFeedback, LoggedSet } from '../types/gym';
import { computeSetVolumeKg } from './storage';

export interface SyncResult {
  ok: boolean;
  syncedSetsCount: number;
  syncedFeedbackCount: number;
  acknowledgedLogIds: string[];
  acknowledgedFeedbackIds: string[];
  destination: string;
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

export function isRecordPendingForDestination(
  rec: { synced: boolean; revision?: number; syncedRevision?: number; syncedDestination?: string },
  destination: string
): boolean {
  const dest = destination.trim();
  if (!rec.synced) return true;
  if ((rec.revision ?? 1) !== (rec.syncedRevision ?? rec.revision ?? 1)) return true;
  if (dest && rec.syncedDestination && rec.syncedDestination !== dest) return true;
  return false;
}

/**
 * Verifies live connectivity AND real spreadsheet tab access on the deployed Apps Script Web App.
 */
export async function testSheetsConnection(
  webAppUrl: string
): Promise<{ ok: boolean; message: string; spreadsheetName?: string }> {
  const validationErr = validateWebAppUrl(webAppUrl);
  if (validationErr) return { ok: false, message: validationErr };

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(webAppUrl.trim(), {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
    });
    const text = await res.text();
    if (text.trim().startsWith('<!DOCTYPE') || text.includes('accounts.google.com')) {
      return {
        ok: false,
        message:
          'Google returned a Sign-In page instead of JSON. In Apps Script click Deploy → Manage deployments → Edit → set "Who has access" to "Anyone" and select "New version" → Deploy.',
      };
    }
    try {
      const json = JSON.parse(text) as {
        status?: string;
        spreadsheetVerified?: boolean;
        spreadsheetName?: string;
        tabs?: string[];
        error?: string;
      };
      if (json.status === 'ok' && json.spreadsheetVerified) {
        return {
          ok: true,
          spreadsheetName: json.spreadsheetName,
          message: `Verified ✓ Connected to "${json.spreadsheetName}" (tabs: ${(json.tabs || []).join(', ') || 'ready'}).`,
        };
      }
      if (json.status === 'ok' && !json.spreadsheetVerified) {
        return {
          ok: false,
          message:
            'Endpoint reached, but spreadsheet access was NOT verified (older Code.gs). Update Code.gs with SPREADSHEET_ID + openById() and deploy a New Version.',
        };
      }
      return {
        ok: false,
        message: `Apps Script error: ${json.error || text.slice(0, 140)}`,
      };
    } catch {
      return {
        ok: false,
        message: `Apps Script returned non-JSON: ${text.slice(0, 120)}. Paste the updated Code.gs and deploy a New Version.`,
      };
    }
  } catch (err) {
    const msg =
      err instanceof Error && err.name === 'AbortError'
        ? 'Timed out after 12s'
        : err instanceof Error
        ? err.message
        : 'Network/CORS blocked';
    return {
      ok: false,
      message: `Could not reach Apps Script (${msg}). Check internet, /exec URL, and "Who has access: Anyone".`,
    };
  } finally {
    window.clearTimeout(timeout);
  }
}

/**
 * Syncs genuine (non-demo) Workout_Logs rows and AI_Feedback entries with ID-based deduplication
 * and strict acknowledgement verification so retries never duplicate rows and concurrent logs are never lost.
 */
export async function syncToGoogleSheets(
  webAppUrl: string,
  allLogs: LoggedSet[],
  allFeedback: AICoachingFeedback[],
  forceAll: boolean = false
): Promise<SyncResult> {
  const destination = webAppUrl.trim();
  const validationErr = validateWebAppUrl(destination);
  if (validationErr) {
    return {
      ok: false,
      syncedSetsCount: 0,
      syncedFeedbackCount: 0,
      acknowledgedLogIds: [],
      acknowledgedFeedbackIds: [],
      destination,
      message: validationErr,
    };
  }

  // Strictly exclude demo rows from real cloud sync
  const realLogs = allLogs.filter((l) => !l.id.startsWith('demo_'));
  const realFeedback = allFeedback.filter((f) => !f.id.startsWith('demo_'));

  const pendingLogs = forceAll
    ? realLogs
    : realLogs.filter((l) => isRecordPendingForDestination(l, destination));
  const pendingFeedback = forceAll
    ? realFeedback
    : realFeedback.filter((f) => isRecordPendingForDestination(f, destination));

  if (pendingLogs.length === 0 && pendingFeedback.length === 0) {
    return {
      ok: true,
      syncedSetsCount: 0,
      syncedFeedbackCount: 0,
      acknowledgedLogIds: [],
      acknowledgedFeedbackIds: [],
      destination,
      message:
        realLogs.length === 0
          ? 'No real workout sets logged yet (demo sets are never synced).'
          : 'All local sets & reviews are already verified synced for this sheet.',
    };
  }

  const payload = {
    spreadsheetName: 'Riversails_Workout_Log',
    workoutLogs: pendingLogs.map((l) => ({
      id: l.id,
      revision: l.revision ?? 1,
      deleted: Boolean(l.deleted),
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
      safetyFlag: l.safetyFlag ?? 'clean',
      volumeKg: computeSetVolumeKg(l),
      cardioMinutes: l.isCardio ? l.actualReps : 0,
      notes: l.notes,
    })),
    aiFeedback: pendingFeedback.map((f) => ({
      id: f.id,
      revision: f.revision ?? 1,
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

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 18000);
  try {
    const response = await fetch(destination, {
      method: 'POST',
      redirect: 'follow',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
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
        acknowledgedLogIds: [],
        acknowledgedFeedbackIds: [],
        destination,
        message:
          'Sync blocked: Apps Script returned a Google login page. Redeploy with "Who has access: Anyone" and "New version".',
      };
    }

    let parsed: {
      status?: string;
      logsAdded?: number;
      logsUpserted?: number;
      acknowledgedLogIds?: string[];
      acknowledgedFeedbackIds?: string[];
      error?: string;
    } = {};

    try {
      parsed = JSON.parse(bodyText) as typeof parsed;
    } catch {
      return {
        ok: false,
        syncedSetsCount: 0,
        syncedFeedbackCount: 0,
        acknowledgedLogIds: [],
        acknowledgedFeedbackIds: [],
        destination,
        message: `Apps Script did not return JSON ("${bodyText.slice(0, 110)}"). Deploy the updated Code.gs as a New Version.`,
      };
    }

    if (parsed.status !== 'ok') {
      return {
        ok: false,
        syncedSetsCount: 0,
        syncedFeedbackCount: 0,
        acknowledgedLogIds: [],
        acknowledgedFeedbackIds: [],
        destination,
        message: `Apps Script error: ${parsed.error || bodyText.slice(0, 120)}`,
      };
    }

    // Strict acknowledgement check: NEVER accept logsAdded === 0 when pendingLogs > 0!
    const sentLogIds = new Set(pendingLogs.map((l) => l.id));
    const sentFbIds = new Set(pendingFeedback.map((f) => f.id));

    let ackLogIds: string[] = [];
    let ackFbIds: string[] = [];

    if (Array.isArray(parsed.acknowledgedLogIds) || Array.isArray(parsed.acknowledgedFeedbackIds)) {
      ackLogIds = (parsed.acknowledgedLogIds ?? []).filter((id) => sentLogIds.has(id));
      ackFbIds = (parsed.acknowledgedFeedbackIds ?? []).filter((id) => sentFbIds.has(id));
    } else {
      // Back-compat with older Code.gs ONLY if reported count actually matches sent pendingLogs
      const reportedCount = parsed.logsUpserted ?? parsed.logsAdded ?? 0;
      if (pendingLogs.length > 0 && reportedCount < pendingLogs.length) {
        return {
          ok: false,
          syncedSetsCount: 0,
          syncedFeedbackCount: 0,
          acknowledgedLogIds: [],
          acknowledgedFeedbackIds: [],
          destination,
          message: `Sync rejected: sent ${pendingLogs.length} set(s), but Apps Script reported ${reportedCount} written. Update Code.gs with SPREADSHEET_ID + openById() and redeploy.`,
        };
      }
      ackLogIds = pendingLogs.map((l) => l.id);
      ackFbIds = pendingFeedback.map((f) => f.id);
    }

    if (pendingLogs.length > 0 && ackLogIds.length === 0) {
      return {
        ok: false,
        syncedSetsCount: 0,
        syncedFeedbackCount: 0,
        acknowledgedLogIds: [],
        acknowledgedFeedbackIds: [],
        destination,
        message: 'Server acknowledged 0 sets — keeping sets pending locally so nothing is lost.',
      };
    }

    return {
      ok: true,
      syncedSetsCount: ackLogIds.length,
      syncedFeedbackCount: ackFbIds.length,
      acknowledgedLogIds: ackLogIds,
      acknowledgedFeedbackIds: ackFbIds,
      destination,
      message: `Verified ✓ Synced ${ackLogIds.length} set(s) & ${ackFbIds.length} review(s) (deduplicated by ID).`,
    };
  } catch (err) {
    const msg =
      err instanceof Error && err.name === 'AbortError'
        ? 'Request timed out (18s)'
        : err instanceof Error
        ? err.message
        : 'Network/CORS error';
    return {
      ok: false,
      syncedSetsCount: 0,
      syncedFeedbackCount: 0,
      acknowledgedLogIds: [],
      acknowledgedFeedbackIds: [],
      destination,
      message: `Sync failed (${msg}). Your sets stay safely saved locally.`,
    };
  } finally {
    window.clearTimeout(timeout);
  }
}

/**
 * Production Google Apps Script (`Code.gs`) using explicit openById() (recommended by Google
 * for Web Apps), LockService concurrency protection, ID-based upsert deduplication,
 * and explicit acknowledged ID lists.
 */
export const GOOGLE_APPS_SCRIPT_TEMPLATE = `// Paste into Extensions -> Apps Script inside your "Riversails_Workout_Log" Google Sheet
// 1. Set SPREADSHEET_ID to the ID from your Sheet URL: docs.google.com/spreadsheets/d/<SPREADSHEET_ID>/edit
// 2. Deploy -> New deployment (or Manage deployments -> Edit -> New version) -> Web app -> Execute as: Me -> Who has access: Anyone

var SPREADSHEET_ID = '1zVLOAsaW5gQoDnOD_NcOz1txdxsfu0-6f7XTsqO6EuY';

function getTargetSpreadsheet_() {
  if (SPREADSHEET_ID && SPREADSHEET_ID !== 'PASTE_YOUR_SHEET_ID_HERE') {
    return SpreadsheetApp.openById(SPREADSHEET_ID);
  }
  var active = SpreadsheetApp.getActiveSpreadsheet();
  if (!active) {
    throw new Error('SPREADSHEET_ID is required for Web App execution. Paste your Google Sheet ID at line 5.');
  }
  return active;
}

function ensureSheet_(ss, name, headers) {
  var sheet = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
  }
  return sheet;
}

function upsertById_(sheet, rows, idIndex) {
  var lastRow = sheet.getLastRow();
  var idToRow = {};
  if (lastRow > 1) {
    var existingIds = sheet.getRange(2, idIndex + 1, lastRow - 1, 1).getValues();
    for (var i = 0; i < existingIds.length; i++) {
      var existingId = String(existingIds[i][0] || '');
      if (existingId) idToRow[existingId] = i + 2;
    }
  }
  var ackIds = [];
  rows.forEach(function(entry) {
    var id = String(entry.id || '');
    if (!id) return;
    var rowNum = idToRow[id];
    if (entry.deleted) {
      if (rowNum) {
        sheet.getRange(rowNum, 1, 1, entry.values.length).setValues([entry.values]);
      }
      ackIds.push(id);
      return;
    }
    if (rowNum) {
      sheet.getRange(rowNum, 1, 1, entry.values.length).setValues([entry.values]);
    } else {
      sheet.appendRow(entry.values);
      idToRow[id] = sheet.getLastRow();
    }
    ackIds.push(id);
  });
  return ackIds;
}

function doGet() {
  try {
    var ss = getTargetSpreadsheet_();
    var logHeaders = ['ID','Revision','Deleted','Timestamp','Session_ID','Split','Exercise','Station','Set','Target_kg','Actual_kg','Target_Reps','Actual_Reps','RPE','Safety_Flag','Volume_kg','Cardio_Min','Notes'];
    var fbHeaders = ['ID','Revision','Session_ID','Created_At','Split','Model','Volume_PR_Summary','Performance_Fatigue_Critique','Next_Targets_Plan','Next_Targets_JSON'];
    ensureSheet_(ss, 'Workout_Logs', logHeaders);
    ensureSheet_(ss, 'AI_Feedback', fbHeaders);
    return ContentService
      .createTextOutput(JSON.stringify({
        status: 'ok',
        spreadsheetVerified: true,
        spreadsheetName: ss.getName(),
        tabs: ['Workout_Logs', 'AI_Feedback']
      }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', spreadsheetVerified: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var ss = getTargetSpreadsheet_();
    var data = JSON.parse(e.postData.contents);

    var logSheet = ensureSheet_(ss, 'Workout_Logs', [
      'ID','Revision','Deleted','Timestamp','Session_ID','Split','Exercise','Station',
      'Set','Target_kg','Actual_kg','Target_Reps','Actual_Reps','RPE','Safety_Flag','Volume_kg','Cardio_Min','Notes'
    ]);
    var logRows = (data.workoutLogs || []).map(function(r) {
      return {
        id: r.id,
        deleted: Boolean(r.deleted),
        values: [
          r.id, r.revision || 1, r.deleted ? 'DELETED' : '', r.timestamp, r.sessionId, r.split,
          r.exerciseName, r.stationName, r.setNumber, r.targetWeightKg, r.actualWeightKg,
          r.targetReps, r.actualReps, r.rpe, r.safetyFlag || 'clean', r.volumeKg || 0, r.cardioMinutes || 0, r.notes || ''
        ]
      };
    });
    var ackLogIds = upsertById_(logSheet, logRows, 0);

    var fbSheet = ensureSheet_(ss, 'AI_Feedback', [
      'ID','Revision','Session_ID','Created_At','Split','Model',
      'Volume_PR_Summary','Performance_Fatigue_Critique','Next_Targets_Plan','Next_Targets_JSON'
    ]);
    var fbRows = (data.aiFeedback || []).map(function(fb) {
      return {
        id: fb.id,
        deleted: false,
        values: [
          fb.id, fb.revision || 1, fb.sessionId, fb.createdAt, fb.split, fb.modelUsed,
          fb.volumeAndPrSummary, fb.performanceAndFatigueCritique, fb.improvementAndNextTargets, fb.nextTargetsJson
        ]
      };
    });
    var ackFbIds = upsertById_(fbSheet, fbRows, 0);

    return ContentService
      .createTextOutput(JSON.stringify({
        status: 'ok',
        logsUpserted: ackLogIds.length,
        feedbackUpserted: ackFbIds.length,
        acknowledgedLogIds: ackLogIds,
        acknowledgedFeedbackIds: ackFbIds
      }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}`;
