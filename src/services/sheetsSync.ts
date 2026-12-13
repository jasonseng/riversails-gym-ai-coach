import type { AICoachingFeedback, LoggedSet } from '../types/gym';

export interface SyncResult {
  ok: boolean;
  syncedSetsCount: number;
  syncedFeedbackCount: number;
  message: string;
}

/**
 * Syncs unsynced Workout_Logs rows and AI_Feedback entries to the user's
 * Google Apps Script Web App (`Riversails_Workout_Log`).
 */
export async function syncToGoogleSheets(
  webAppUrl: string,
  allLogs: LoggedSet[],
  allFeedback: AICoachingFeedback[]
): Promise<SyncResult> {
  const trimmed = webAppUrl.trim();
  if (!trimmed) {
    return {
      ok: false,
      syncedSetsCount: 0,
      syncedFeedbackCount: 0,
      message: 'Configure your Google Apps Script Web App URL in Gym & Sync Settings first.',
    };
  }

  const pendingLogs = allLogs.filter((l) => !l.synced);
  const pendingFeedback = allFeedback.filter((f) => !f.synced);

  if (pendingLogs.length === 0 && pendingFeedback.length === 0) {
    return {
      ok: true,
      syncedSetsCount: 0,
      syncedFeedbackCount: 0,
      message: 'Everything is already synced with Riversails_Workout_Log.',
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
    // Use text/plain to avoid CORS preflight failures on Google Apps Script Web Apps
    const response = await fetch(trimmed, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return {
      ok: true,
      syncedSetsCount: pendingLogs.length,
      syncedFeedbackCount: pendingFeedback.length,
      message: `Synced ${pendingLogs.length} set(s) & ${pendingFeedback.length} AI review(s) to Riversails_Workout_Log.`,
    };
  } catch (err) {
    // Fallback attempt using no-cors if Apps Script redirect blocks CORS headers while still executing doPost
    try {
      await fetch(trimmed, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(payload),
      });
      return {
        ok: true,
        syncedSetsCount: pendingLogs.length,
        syncedFeedbackCount: pendingFeedback.length,
        message: `Dispatched ${pendingLogs.length} set(s) & ${pendingFeedback.length} AI review(s) to Riversails_Workout_Log (opaque CORS response).`,
      };
    } catch {
      const msg = err instanceof Error ? err.message : 'Network unavailable';
      return {
        ok: false,
        syncedSetsCount: 0,
        syncedFeedbackCount: 0,
        message: `Sync deferred (offline/network error: ${msg}). All data remains safely persisted locally.`,
      };
    }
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
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var data = JSON.parse(e.postData.contents);

  var logSheet = ss.getSheetByName('Workout_Logs') || ss.insertSheet('Workout_Logs');
  if (logSheet.getLastRow() === 0) {
    logSheet.appendRow([
      'ID', 'Timestamp', 'Session_ID', 'Split', 'Exercise', 'Station',
      'Set', 'Target_kg', 'Actual_kg', 'Target_Reps', 'Actual_Reps', 'RPE', 'Volume_kg', 'Notes'
    ]);
  }
  (data.workoutLogs || []).forEach(function(row) {
    logSheet.appendRow([
      row.id, row.timestamp, row.sessionId, row.split, row.exerciseName, row.stationName,
      row.setNumber, row.targetWeightKg, row.actualWeightKg, row.targetReps, row.actualReps,
      row.rpe, row.volumeKg, row.notes
    ]);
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
    .createTextOutput(JSON.stringify({ status: 'ok', logsAdded: (data.workoutLogs || []).length }))
    .setMimeType(ContentService.MimeType.JSON);
}`;
