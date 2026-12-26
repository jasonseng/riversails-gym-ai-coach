import { STATION_MAP } from '../data/equipmentInventory';
import type {
  BiomechPosture,
  Exercise,
  FormCheckMetrics,
  FormCheckPhaseBreakdown,
  FormVerdict,
} from '../types/gym';

export interface PoseLandmarkPoint {
  x: number;
  y: number;
  z?: number;
  visibility?: number;
}

interface PoseLandmarkerLike {
  detectForVideo(
    image: HTMLVideoElement | HTMLCanvasElement,
    timestampMs: number
  ): { landmarks?: PoseLandmarkPoint[][] };
  close?: () => void;
}

interface FilesetResolverLike {
  forVisionTasks(basePath: string): Promise<unknown>;
}

interface PoseLandmarkerStaticLike {
  createFromOptions(
    fileset: unknown,
    options: Record<string, unknown>
  ): Promise<PoseLandmarkerLike>;
}

export interface AnalyzedVideoData {
  durationSec: number;
  metrics: FormCheckMetrics;
  poseEngineStatus: 'mediapipe-ready' | 'offline-no-pose';
  visionFramesBase64: Array<{ label: string; timestampSec: number; base64Jpeg: string }>;
  startSnapshotUrl?: string;
  depthSnapshotUrl?: string;
  peakSnapshotUrl?: string;
}

export interface CameraPlacementGuide {
  angleLabel: string;
  distanceTip: string;
  framingTip: string;
}

const MEDIAPIPE_BUNDLE_URL =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/vision_bundle.mjs';
const MEDIAPIPE_WASM_DIR =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm';
const POSE_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';

// Key MediaPipe BlazePose 33-landmark indices
const LM = {
  NOSE: 0,
  LEFT_EAR: 7,
  RIGHT_EAR: 8,
  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,
  LEFT_ELBOW: 13,
  RIGHT_ELBOW: 14,
  LEFT_WRIST: 15,
  RIGHT_WRIST: 16,
  LEFT_HIP: 23,
  RIGHT_HIP: 24,
  LEFT_KNEE: 25,
  RIGHT_KNEE: 26,
  LEFT_ANKLE: 27,
  RIGHT_ANKLE: 28,
} as const;

const SKELETON_CONNECTIONS: Array<[number, number]> = [
  [LM.LEFT_SHOULDER, LM.RIGHT_SHOULDER],
  [LM.LEFT_SHOULDER, LM.LEFT_ELBOW],
  [LM.LEFT_ELBOW, LM.LEFT_WRIST],
  [LM.RIGHT_SHOULDER, LM.RIGHT_ELBOW],
  [LM.RIGHT_ELBOW, LM.RIGHT_WRIST],
  [LM.LEFT_SHOULDER, LM.LEFT_HIP],
  [LM.RIGHT_SHOULDER, LM.RIGHT_HIP],
  [LM.LEFT_HIP, LM.RIGHT_HIP],
  [LM.LEFT_HIP, LM.LEFT_KNEE],
  [LM.LEFT_KNEE, LM.LEFT_ANKLE],
  [LM.RIGHT_HIP, LM.RIGHT_KNEE],
  [LM.RIGHT_KNEE, LM.RIGHT_ANKLE],
];

let cachedLandmarkerPromise: Promise<PoseLandmarkerLike | null> | null = null;
let lastLandmarkerTsMs = 0;

/**
 * Ensures strictly monotonically increasing timestamps for MediaPipe VIDEO mode
 * across live camera frames and multiple uploaded/recorded clip analyses.
 */
export function nextLandmarkerTimestampMs(): number {
  const now = Math.round(typeof performance !== 'undefined' ? performance.now() : Date.now());
  lastLandmarkerTsMs = Math.max(lastLandmarkerTsMs + 2, now);
  return lastLandmarkerTsMs;
}

/**
 * Lazily initializes MediaPipe PoseLandmarker from CDN/browser cache with CPU fallback.
 * Returns null gracefully if completely offline on a cold cache.
 */
export async function getPoseLandmarker(): Promise<PoseLandmarkerLike | null> {
  if (cachedLandmarkerPromise) return cachedLandmarkerPromise;
  cachedLandmarkerPromise = (async () => {
    try {
      const mod = (await import(/* @vite-ignore */ MEDIAPIPE_BUNDLE_URL)) as {
        FilesetResolver?: FilesetResolverLike;
        PoseLandmarker?: PoseLandmarkerStaticLike;
      };
      if (!mod?.FilesetResolver || !mod?.PoseLandmarker) return null;
      const vision = await mod.FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_DIR);
      try {
        return await mod.PoseLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: POSE_MODEL_URL, delegate: 'GPU' },
          runningMode: 'VIDEO',
          numPoses: 1,
        });
      } catch {
        return await mod.PoseLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: POSE_MODEL_URL, delegate: 'CPU' },
          runningMode: 'VIDEO',
          numPoses: 1,
        });
      }
    } catch {
      return null;
    }
  })();
  return cachedLandmarkerPromise;
}

/**
 * Returns Riversails-specific camera placement advice tailored to the exercise posture & floor space.
 */
export function getExerciseCameraGuidance(exercise: Exercise): CameraPlacementGuide {
  const id = exercise.id;
  if (
    id.includes('ab-wheel') ||
    id.includes('stability-ball-pike') ||
    id.includes('stability-ball-stir-the-pot') ||
    id.includes('stability-ball-leg-curl') ||
    id.includes('stability-ball-back-extension') ||
    id.includes('bench-decline-reverse-crunch') ||
    id.includes('db-hip-thrust')
  ) {
    return {
      angleLabel: '90° Low Side Profile',
      distanceTip: 'Prop phone ~2 m away, 30–50 cm off the floor',
      framingTip: 'Keep head, shoulders, hips, and knees inside frame so lumbar curve stays clear.',
    };
  }

  switch (exercise.posture) {
    case 'squat':
    case 'split-squat':
    case 'hinge-rdl':
    case 'calf-raise':
      return {
        angleLabel: '45° Front-Side Three-Quarter',
        distanceTip: 'Set phone ~2–2.5 m away at knee-to-hip height',
        framingTip: 'Capture top of head down to shoes (for calves, tilt lower so ankle travel is crisp).',
      };
    case 'incline-press':
    case 'flat-press':
    case 'seated-machine-press':
    case 'overhead-press':
    case 'triceps-overhead':
      return {
        angleLabel: '45° Diagonal Bench Angle',
        distanceTip: 'Place phone ~1.8 m diagonally ahead at bench height',
        framingTip: 'Keep elbows, wrists, and ribcage arch unobstructed by the rack upright.',
      };
    default:
      return {
        angleLabel: '45° Side Three-Quarter',
        distanceTip: 'Stand ~1.8–2.2 m from camera at chest/hip height',
        framingTip: 'Keep working shoulder, elbow, wrist, and torso visible alongside the cable/handle.',
      };
  }
}

function calcAngleDeg(a: PoseLandmarkPoint, b: PoseLandmarkPoint, c: PoseLandmarkPoint): number {
  const abX = a.x - b.x;
  const abY = a.y - b.y;
  const cbX = c.x - b.x;
  const cbY = c.y - b.y;
  const dot = abX * cbX + abY * cbY;
  const mag = Math.hypot(abX, abY) * Math.hypot(cbX, cbY);
  if (mag < 1e-6) return 180;
  const cos = Math.min(1, Math.max(-1, dot / mag));
  return Math.round((Math.acos(cos) * 180) / Math.PI);
}

function isVis(p?: PoseLandmarkPoint): p is PoseLandmarkPoint {
  return Boolean(p && (p.visibility === undefined || p.visibility >= 0.35));
}

function pickSideAngle(
  lms: PoseLandmarkPoint[],
  leftTriple: [number, number, number],
  rightTriple: [number, number, number]
): { avg: number | null; left: number | null; right: number | null } {
  const [l1, l2, l3] = leftTriple.map((i) => lms[i]);
  const [r1, r2, r3] = rightTriple.map((i) => lms[i]);
  const left = isVis(l1) && isVis(l2) && isVis(l3) ? calcAngleDeg(l1, l2, l3) : null;
  const right = isVis(r1) && isVis(r2) && isVis(r3) ? calcAngleDeg(r1, r2, r3) : null;
  if (left !== null && right !== null) {
    return { avg: Math.round((left + right) / 2), left, right };
  }
  return { avg: left ?? right, left, right };
}

interface FramePoseEval {
  primaryAngleDeg: number | null;
  primaryAngleLabel: string;
  symmetryDiffDeg: number | null;
  torsoAngleDeg: number | null;
  visibilityPct: number;
}

function evaluateFramePose(
  lms: PoseLandmarkPoint[],
  posture: BiomechPosture,
  exerciseId: string
): FramePoseEval {
  const coreIndices = [
    LM.LEFT_SHOULDER,
    LM.RIGHT_SHOULDER,
    LM.LEFT_ELBOW,
    LM.RIGHT_ELBOW,
    LM.LEFT_WRIST,
    LM.RIGHT_WRIST,
    LM.LEFT_HIP,
    LM.RIGHT_HIP,
    LM.LEFT_KNEE,
    LM.RIGHT_KNEE,
  ];
  const visibleCore = coreIndices.filter((idx) => isVis(lms[idx])).length;
  const visibilityPct = Math.round((visibleCore / coreIndices.length) * 100);

  const elbow = pickSideAngle(
    lms,
    [LM.LEFT_SHOULDER, LM.LEFT_ELBOW, LM.LEFT_WRIST],
    [LM.RIGHT_SHOULDER, LM.RIGHT_ELBOW, LM.RIGHT_WRIST]
  );
  const knee = pickSideAngle(
    lms,
    [LM.LEFT_HIP, LM.LEFT_KNEE, LM.LEFT_ANKLE],
    [LM.RIGHT_HIP, LM.RIGHT_KNEE, LM.RIGHT_ANKLE]
  );
  const hip = pickSideAngle(
    lms,
    [LM.LEFT_SHOULDER, LM.LEFT_HIP, LM.LEFT_KNEE],
    [LM.RIGHT_SHOULDER, LM.RIGHT_HIP, LM.RIGHT_KNEE]
  );
  const shoulder = pickSideAngle(
    lms,
    [LM.LEFT_HIP, LM.LEFT_SHOULDER, LM.LEFT_ELBOW],
    [LM.RIGHT_HIP, LM.RIGHT_SHOULDER, LM.RIGHT_ELBOW]
  );

  let primaryAngleLabel = 'Primary Joint Flexion';
  let chosen = elbow;

  if (
    exerciseId.includes('ab-wheel') ||
    exerciseId.includes('stir-the-pot') ||
    exerciseId.includes('stability-ball-pike') ||
    exerciseId.includes('reverse-crunch')
  ) {
    primaryAngleLabel = 'Hip-Torso Alignment Angle';
    chosen = hip;
  } else if (posture === 'squat' || posture === 'split-squat' || posture === 'leg-extension' || posture === 'leg-curl') {
    primaryAngleLabel = 'Knee Flexion Angle';
    chosen = knee;
  } else if (posture === 'hinge-rdl' || exerciseId.includes('hip-thrust') || exerciseId.includes('glute-kickback')) {
    primaryAngleLabel = 'Hip Hinge Angle';
    chosen = hip;
  } else if (posture === 'lateral-raise' || posture === 'cable-fly' || exerciseId.includes('front-raise')) {
    primaryAngleLabel = 'Shoulder Abduction / Arc';
    chosen = shoulder;
  } else if (posture === 'overhead-press' || posture === 'lat-pulldown' || posture === 'pull-up') {
    primaryAngleLabel = 'Elbow & Overhead Lockout';
    chosen = elbow.avg !== null ? elbow : shoulder;
  } else {
    primaryAngleLabel = 'Elbow Flexion Angle';
    chosen = elbow;
  }

  const symmetryDiffDeg =
    chosen.left !== null && chosen.right !== null ? Math.abs(chosen.left - chosen.right) : null;

  return {
    primaryAngleDeg: chosen.avg,
    primaryAngleLabel,
    symmetryDiffDeg,
    torsoAngleDeg: hip.avg,
    visibilityPct,
  };
}

/**
 * Renders live MediaPipe skeleton overlay on a canvas matching video dimensions.
 */
export function drawPoseSkeletonOnCanvas(
  ctx: CanvasRenderingContext2D,
  landmarks: PoseLandmarkPoint[],
  width: number,
  height: number,
  badgeText?: string
): void {
  ctx.save();
  ctx.lineWidth = Math.max(2, Math.round(width / 180));
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.9)';

  for (const [aIdx, bIdx] of SKELETON_CONNECTIONS) {
    const a = landmarks[aIdx];
    const b = landmarks[bIdx];
    if (!isVis(a) || !isVis(b)) continue;
    ctx.beginPath();
    ctx.moveTo(a.x * width, a.y * height);
    ctx.lineTo(b.x * width, b.y * height);
    ctx.stroke();
  }

  ctx.fillStyle = '#38bdf8';
  const r = Math.max(3, Math.round(width / 120));
  for (const pair of SKELETON_CONNECTIONS) {
    for (const idx of pair) {
      const p = landmarks[idx];
      if (!isVis(p)) continue;
      ctx.beginPath();
      ctx.arc(p.x * width, p.y * height, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (badgeText) {
    ctx.font = `bold ${Math.max(11, Math.round(width / 28))}px ui-sans-serif, system-ui, sans-serif`;
    const padX = 8;
    const w = ctx.measureText(badgeText).width + padX * 2;
    ctx.fillStyle = 'rgba(11, 15, 20, 0.82)';
    ctx.fillRect(8, 8, w, 24);
    ctx.fillStyle = '#34d399';
    ctx.fillText(badgeText, 8 + padX, 24);
  }
  ctx.restore();
}

function estimateRepsFromSeries(angles: number[]): number {
  if (angles.length < 4) return angles.length > 0 ? 1 : 0;
  const minVal = Math.min(...angles);
  const maxVal = Math.max(...angles);
  if (maxVal - minVal < 18) return 1;
  const mid = (minVal + maxVal) / 2;
  const threshold = Math.max(6, (maxVal - minVal) * 0.22);
  let state: 'high' | 'low' | null = null;
  let halfCycles = 0;
  for (const v of angles) {
    if (v >= mid + threshold && state !== 'high') {
      state = 'high';
      halfCycles++;
    } else if (v <= mid - threshold && state !== 'low') {
      state = 'low';
      halfCycles++;
    }
  }
  return Math.max(1, Math.floor(halfCycles / 2));
}

async function seekVideoTo(video: HTMLVideoElement, timeSec: number): Promise<void> {
  return new Promise((resolve) => {
    let settled = false;
    const timer = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        resolve();
      }
    }, 1500);
    const onSeeked = () => {
      if (!settled) {
        settled = true;
        window.clearTimeout(timer);
        resolve();
      }
    };
    video.addEventListener('seeked', onSeeked, { once: true });
    try {
      video.currentTime = Math.max(0, timeSec);
    } catch {
      onSeeked();
    }
  });
}

function scaleCanvasSnapshot(
  source: HTMLCanvasElement,
  landmarks: PoseLandmarkPoint[] | null,
  maxWidth: number,
  quality: number,
  badgeText?: string
): string {
  const ratio = Math.min(1, maxWidth / Math.max(1, source.width));
  const w = Math.max(160, Math.round(source.width * ratio));
  const h = Math.max(120, Math.round(source.height * ratio));
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  ctx.drawImage(source, 0, 0, w, h);
  if (landmarks && landmarks.length > 0) {
    drawPoseSkeletonOnCanvas(ctx, landmarks, w, h, badgeText);
  }
  return c.toDataURL('image/jpeg', quality);
}

/**
 * Samples evenly spaced frames across a recorded or uploaded set clip, runs on-device MediaPipe
 * PoseLandmarker telemetry when available, and extracts annotated keyframe snapshots.
 */
export async function analyzeRecordedExerciseVideo(
  fileOrBlob: Blob,
  exercise: Exercise,
  fallbackDurationSec?: number
): Promise<AnalyzedVideoData> {
  const objectUrl = URL.createObjectURL(fileOrBlob);
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';

  try {
    await new Promise<void>((resolve, reject) => {
      const timeout = window.setTimeout(() => reject(new Error('Video load timed out')), 8000);
      video.onloadedmetadata = () => {
        window.clearTimeout(timeout);
        resolve();
      };
      video.onerror = () => {
        window.clearTimeout(timeout);
        reject(new Error('Unsupported video codec in this browser'));
      };
      video.src = objectUrl;
    });

    // Fix Chrome MediaRecorder Infinity duration bug by seeking briefly to a large timestamp
    let durationSec = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
    if (!durationSec) {
      await seekVideoTo(video, 1e6);
      durationSec =
        Number.isFinite(video.duration) && video.duration > 0
          ? video.duration
          : Math.max(2, fallbackDurationSec ?? 6);
    }

    const sampleCount = Math.min(14, Math.max(6, Math.round(durationSec * 1.4)));
    const rawW = video.videoWidth || 640;
    const rawH = video.videoHeight || 480;
    const workScale = Math.min(1, 576 / Math.max(rawW, rawH));
    const w = Math.max(240, Math.round(rawW * workScale));
    const h = Math.max(180, Math.round(rawH * workScale));

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not acquire 2D canvas context');

    const landmarker = await getPoseLandmarker();
    const poseEngineStatus = landmarker ? 'mediapipe-ready' : 'offline-no-pose';

    interface SampledFrame {
      index: number;
      timeSec: number;
      evalData: FramePoseEval;
      landmarks: PoseLandmarkPoint[] | null;
      fullB64: string;
      thumbUrl: string;
    }

    const sampled: SampledFrame[] = [];
    for (let i = 0; i < sampleCount; i++) {
      const pct = sampleCount === 1 ? 0.5 : 0.05 + (i / (sampleCount - 1)) * 0.9;
      const t = Math.min(Math.max(0.05, durationSec * pct), Math.max(0.05, durationSec - 0.05));
      await seekVideoTo(video, t);
      ctx.drawImage(video, 0, 0, w, h);

      let lms: PoseLandmarkPoint[] | null = null;
      if (landmarker) {
        try {
          const res = landmarker.detectForVideo(canvas, nextLandmarkerTimestampMs());
          if (res.landmarks && res.landmarks[0]) {
            lms = res.landmarks[0];
          }
        } catch {
          // Gracefully degrade if single frame fails
        }
      }

      const evalData = lms
        ? evaluateFramePose(lms, exercise.posture, exercise.id)
        : {
            primaryAngleDeg: null,
            primaryAngleLabel: 'Joint Flexion Angle',
            symmetryDiffDeg: null,
            torsoAngleDeg: null,
            visibilityPct: 0,
          };

      const badge =
        evalData.primaryAngleDeg !== null ? `${evalData.primaryAngleDeg}°` : undefined;
      const fullDataUrl = canvas.toDataURL('image/jpeg', 0.8);
      const fullB64 = fullDataUrl.split(',')[1] || '';
      const thumbUrl = scaleCanvasSnapshot(canvas, lms, 360, 0.72, badge);

      sampled.push({
        index: i,
        timeSec: Number(t.toFixed(1)),
        evalData,
        landmarks: lms,
        fullB64,
        thumbUrl,
      });
    }

    const validAngles = sampled
      .map((s) => s.evalData.primaryAngleDeg)
      .filter((v): v is number => v !== null);
    const visScores = sampled.map((s) => s.evalData.visibilityPct);
    const symScores = sampled
      .map((s) => s.evalData.symmetryDiffDeg)
      .filter((v): v is number => v !== null);
    const torsoScores = sampled
      .map((s) => s.evalData.torsoAngleDeg)
      .filter((v): v is number => v !== null);

    const minPrimaryAngleDeg = validAngles.length ? Math.min(...validAngles) : null;
    const maxPrimaryAngleDeg = validAngles.length ? Math.max(...validAngles) : null;
    const romDegrees =
      minPrimaryAngleDeg !== null && maxPrimaryAngleDeg !== null
        ? maxPrimaryAngleDeg - minPrimaryAngleDeg
        : null;
    const estimatedReps = estimateRepsFromSeries(validAngles);
    const tempoSecondsPerRep =
      estimatedReps > 0 && durationSec > 0
        ? Number((durationSec / estimatedReps).toFixed(1))
        : null;

    // Pick Start, Deepest/Bottom, and Peak frames from pose curve (fallback to 15% / 50% / 85%)
    const startFrame = sampled[0];
    let minFrame = sampled[Math.floor(sampled.length / 2)];
    let maxFrame = sampled[Math.max(0, sampled.length - 1)];

    if (validAngles.length >= 3) {
      let minVal = Infinity;
      let maxVal = -Infinity;
      for (const s of sampled) {
        if (s.evalData.primaryAngleDeg !== null) {
          if (s.evalData.primaryAngleDeg < minVal) {
            minVal = s.evalData.primaryAngleDeg;
            minFrame = s;
          }
          if (s.evalData.primaryAngleDeg > maxVal) {
            maxVal = s.evalData.primaryAngleDeg;
            maxFrame = s;
          }
        }
      }
    }

    // Select up to 6 diverse frames for Gemini Vision
    const visionIndices = Array.from(
      new Set([
        0,
        Math.floor(sampled.length * 0.2),
        minFrame.index,
        maxFrame.index,
        Math.floor(sampled.length * 0.72),
        sampled.length - 1,
      ])
    )
      .sort((a, b) => a - b)
      .slice(0, 6);

    const visionFramesBase64 = visionIndices.map((idx) => {
      const f = sampled[idx];
      const tag =
        idx === minFrame.index
          ? 'Deepest Angle / Min'
          : idx === maxFrame.index
          ? 'Peak Extension / Max'
          : `Sample ${idx + 1}`;
      return {
        label: tag,
        timestampSec: f.timeSec,
        base64Jpeg: f.fullB64,
      };
    });

    const primaryAngleLabel =
      sampled.find((s) => s.evalData.primaryAngleDeg !== null)?.evalData.primaryAngleLabel ??
      'Primary Joint Angle';

    const metrics: FormCheckMetrics = {
      estimatedReps,
      framesAnalyzed: sampled.length,
      landmarkVisibilityPct: visScores.length
        ? Math.round(visScores.reduce((a, b) => a + b, 0) / visScores.length)
        : 0,
      primaryAngleLabel,
      minPrimaryAngleDeg,
      maxPrimaryAngleDeg,
      romDegrees,
      symmetryDiffDeg: symScores.length
        ? Math.round(symScores.reduce((a, b) => a + b, 0) / symScores.length)
        : null,
      torsoAlignmentDeg: torsoScores.length ? Math.min(...torsoScores) : null,
      tempoSecondsPerRep,
    };

    return {
      durationSec: Number(durationSec.toFixed(1)),
      metrics,
      poseEngineStatus,
      visionFramesBase64,
      startSnapshotUrl: startFrame?.thumbUrl,
      depthSnapshotUrl: minFrame?.thumbUrl,
      peakSnapshotUrl: maxFrame?.thumbUrl,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Deterministic offline biomechanical analysis from MediaPipe telemetry + Riversails exercise rules
 * when offline or when no Gemini API key is configured.
 */
export function buildOfflinePoseAssessment(
  exercise: Exercise,
  analyzed: AnalyzedVideoData,
  fallbackReason?: string
): {
  overallScore: number;
  verdict: FormVerdict;
  cameraAngleFeedback: string;
  equipmentSetupCheck: string;
  phaseBreakdown: FormCheckPhaseBreakdown;
  whatLookedGood: string[];
  priorityFixes: string[];
  nextSetCue: string;
} {
  const { metrics } = analyzed;
  const station = STATION_MAP[exercise.stationId];
  const camGuide = getExerciseCameraGuidance(exercise);
  const whatLookedGood: string[] = [];
  const priorityFixes: string[] = [];
  let score = 80;

  if (metrics.landmarkVisibilityPct < 45) {
    score -= 10;
    priorityFixes.push(
      `Only ${metrics.landmarkVisibilityPct}% of core joints were visible. Adjust phone to "${camGuide.angleLabel}" (${camGuide.distanceTip}).`
    );
  } else {
    whatLookedGood.push(
      `Clear tracking across ${metrics.framesAnalyzed} sampled frames (${metrics.landmarkVisibilityPct}% key joint visibility).`
    );
  }

  if (metrics.romDegrees !== null) {
    if (metrics.romDegrees >= 45) {
      score += 7;
      whatLookedGood.push(
        `Full range of motion captured on ${metrics.primaryAngleLabel}: ${metrics.minPrimaryAngleDeg}° to ${metrics.maxPrimaryAngleDeg}° (${metrics.romDegrees}° excursion).`
      );
    } else if (metrics.romDegrees >= 20) {
      whatLookedGood.push(
        `Controlled joint excursion measured (${metrics.romDegrees}° on ${metrics.primaryAngleLabel}).`
      );
    } else {
      score -= 8;
      priorityFixes.push(
        `Detected narrow joint travel (${metrics.romDegrees}°). Aim to pause cleanly at full stretch before reversing.`
      );
    }
  }

  if (metrics.symmetryDiffDeg !== null) {
    if (metrics.symmetryDiffDeg <= 8) {
      score += 5;
      whatLookedGood.push(
        `Balanced left-to-right joint symmetry (${metrics.symmetryDiffDeg}° average delta).`
      );
    } else {
      score -= 7;
      priorityFixes.push(
        `Left/right angle asymmetry of ~${metrics.symmetryDiffDeg}° detected — slow the lowering phase to keep both sides even.`
      );
    }
  }

  if (metrics.tempoSecondsPerRep !== null && !exercise.isCardio) {
    if (metrics.tempoSecondsPerRep >= 2.4 && metrics.tempoSecondsPerRep <= 6.5) {
      score += 4;
      whatLookedGood.push(
        `Controlled rep cadence (~${metrics.tempoSecondsPerRep}s/rep across ${metrics.estimatedReps} rep(s)) matching tempo ${exercise.tempo}.`
      );
    } else if (metrics.tempoSecondsPerRep < 1.8) {
      score -= 6;
      priorityFixes.push(
        `Reps moved fast (~${metrics.tempoSecondsPerRep}s/rep). Stretch the eccentric to match target tempo ${exercise.tempo}.`
      );
    }
  }

  if (priorityFixes.length === 0) {
    priorityFixes.push(exercise.commonMistakes[0] || exercise.safetyCues[0] || 'Keep tension through the end range without bouncing.');
  }

  const clampedScore = Math.min(96, Math.max(52, score));
  const verdict: FormVerdict =
    clampedScore >= 88
      ? 'Dialed In'
      : clampedScore >= 76
      ? 'Solid Form'
      : clampedScore >= 64
      ? 'Minor Tune-Up'
      : 'Fix Priority Cue';

  const setupDetail = [
    exercise.setup.benchAngle,
    exercise.setup.seatHeight,
    exercise.setup.pulleyLevel,
    exercise.setup.attachment,
  ]
    .filter(Boolean)
    .join(' · ');

  return {
    overallScore: clampedScore,
    verdict,
    cameraAngleFeedback:
      metrics.landmarkVisibilityPct >= 65
        ? `Good camera framing (${metrics.landmarkVisibilityPct}% joint detection).`
        : `${camGuide.angleLabel}: ${camGuide.distanceTip}. ${camGuide.framingTip}`,
    equipmentSetupCheck:
      setupDetail || `${station?.shortName}: Verify stable setup before your next set.`,
    phaseBreakdown: {
      setupAndStart: exercise.steps[0].instruction,
      eccentricAndDepth: exercise.steps[1].instruction,
      concentricAndLockout: exercise.steps[2].instruction,
    },
    whatLookedGood,
    priorityFixes,
    nextSetCue:
      exercise.video?.keyTakeaway ||
      exercise.safetyCues[0] ||
      `Focus on ${exercise.tempo} control throughout every rep.`,
    ...(fallbackReason ? {} : {}),
  };
}
