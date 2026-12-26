import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  Film,
  FlipHorizontal,
  History,
  Loader2,
  Play,
  SlidersHorizontal,
  Sparkles,
  Square,
  Timer,
  Trash2,
  Upload,
  Video,
  Wrench,
} from 'lucide-react';
import { STATION_MAP } from '../data/equipmentInventory';
import { EXERCISE_MAP, getAvailableExercises } from '../data/exercises';
import {
  analyzeRecordedExerciseVideo,
  drawPoseSkeletonOnCanvas,
  getExerciseCameraGuidance,
  getPoseLandmarker,
  nextLandmarkerTimestampMs,
} from '../engine/poseAnalyzer';
import { analyzeExerciseFormWithGemini } from '../services/geminiCoach';
import type { Exercise, FormCheckReport } from '../types/gym';
import { ExerciseVisual } from './ExerciseVisual';

interface FormCheckViewProps {
  selectedExerciseId: string;
  externalGymMode: boolean;
  geminiApiKey: string;
  geminiModel: string;
  soundEnabled: boolean;
  reports: FormCheckReport[];
  onSelectExerciseId: (id: string) => void;
  onSaveReport: (report: FormCheckReport) => void;
  onDeleteReport: (id: string) => void;
  onOpenExerciseGuide: (ex: Exercise) => void;
}

type CaptureTab = 'camera' | 'upload';
type CountdownOption = 0 | 3 | 5 | 10;

function pickRecorderMimeType(): string {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
    'video/mp4',
  ];
  for (const mime of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(mime)) return mime;
    } catch {
      // ignore
    }
  }
  return '';
}

function playCountdownBeep(high: boolean, enabled: boolean): void {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = high ? 960 : 620;
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (high ? 0.25 : 0.12));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + (high ? 0.26 : 0.13));
  } catch {
    // Ignore autoplay restrictions
  }
}

export const FormCheckView: React.FC<FormCheckViewProps> = ({
  selectedExerciseId,
  externalGymMode,
  geminiApiKey,
  geminiModel,
  soundEnabled,
  reports,
  onSelectExerciseId,
  onSaveReport,
  onDeleteReport,
  onOpenExerciseGuide,
}) => {
  const availableExercises = useMemo(
    () => getAvailableExercises(externalGymMode),
    [externalGymMode]
  );

  const selectedExercise =
    EXERCISE_MAP[selectedExerciseId] ?? availableExercises[0];
  const station = selectedExercise ? STATION_MAP[selectedExercise.stationId] : undefined;
  const cameraGuide = selectedExercise ? getExerciseCameraGuidance(selectedExercise) : null;

  const [captureTab, setCaptureTab] = useState<CaptureTab>('camera');
  const [searchQuery, setSearchQuery] = useState('');
  const [showRefVisual, setShowRefVisual] = useState(false);
  const [showSetupTips, setShowSetupTips] = useState(true);
  const [userNotes, setUserNotes] = useState('');

  // Camera state
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [countdownDelay, setCountdownDelay] = useState<CountdownOption>(5);
  const [countdownRemaining, setCountdownRemaining] = useState<number | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [livePoseEnabled, setLivePoseEnabled] = useState(true);
  const [poseStatusHint, setPoseStatusHint] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Analysis state
  const [analyzingStage, setAnalyzingStage] = useState<string | null>(null);
  const [activeReport, setActiveReport] = useState<FormCheckReport | null>(
    () => reports[0] ?? null
  );
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const rafRef = useRef<number | null>(null);
  const countdownTimerRef = useRef<number | null>(null);
  const recTimerRef = useRef<number | null>(null);
  const recStartMsRef = useRef<number>(0);
  const abortRef = useRef<AbortController | null>(null);

  const filteredExercises = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return availableExercises;
    return availableExercises.filter((ex) => {
      const st = STATION_MAP[ex.stationId]?.shortName ?? '';
      return `${ex.name} ${st} ${ex.primaryMuscles.join(' ')}`.toLowerCase().includes(q);
    });
  }, [availableExercises, searchQuery]);

  const stopLivePoseLoop = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const c = overlayCanvasRef.current;
    if (c) {
      const ctx = c.getContext('2d');
      ctx?.clearRect(0, 0, c.width, c.height);
    }
  };

  const stopCameraStream = () => {
    stopLivePoseLoop();
    if (countdownTimerRef.current !== null) {
      window.clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    if (recTimerRef.current !== null) {
      window.clearInterval(recTimerRef.current);
      recTimerRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      try {
        recorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    setIsRecording(false);
    setCountdownRemaining(null);
    setRecordingSeconds(0);
  };

  useEffect(() => {
    return () => {
      stopCameraStream();
      abortRef.current?.abort();
    };
  }, []);

  // Live MediaPipe skeleton loop while camera preview is active
  useEffect(() => {
    if (!cameraActive || !livePoseEnabled) {
      stopLivePoseLoop();
      return;
    }

    let cancelled = false;
    let lastTick = 0;

    (async () => {
      const landmarker = await getPoseLandmarker();
      if (cancelled) return;
      if (!landmarker) {
        setPoseStatusHint('Offline mode: recording clean frames (pose overlay resumes online)');
        return;
      }
      setPoseStatusHint('Live Pose Skeleton Active');

      const tick = (now: number) => {
        if (cancelled) return;
        const vid = videoRef.current;
        const cvs = overlayCanvasRef.current;
        if (vid && cvs && vid.readyState >= 2 && now - lastTick >= 90) {
          lastTick = now;
          if (cvs.width !== vid.videoWidth || cvs.height !== vid.videoHeight) {
            cvs.width = vid.videoWidth || 640;
            cvs.height = vid.videoHeight || 480;
          }
          const ctx = cvs.getContext('2d');
          if (ctx) {
            ctx.clearRect(0, 0, cvs.width, cvs.height);
            try {
              const res = landmarker.detectForVideo(vid, nextLandmarkerTimestampMs());
              if (res.landmarks && res.landmarks[0]) {
                drawPoseSkeletonOnCanvas(ctx, res.landmarks[0], cvs.width, cvs.height);
              }
            } catch {
              // ignore transient frame error
            }
          }
        }
        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    })();

    return () => {
      cancelled = true;
      stopLivePoseLoop();
    };
  }, [cameraActive, livePoseEnabled]);

  const startCamera = async (nextFacing: 'environment' | 'user' = facingMode) => {
    setCameraError(null);
    setAnalysisError(null);
    stopCameraStream();

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        'Live browser camera is unavailable on this device/context. Switch to "Upload Video" to import a clip from your Camera app.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: nextFacing },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => undefined);
      }
    } catch (err) {
      setCameraError(
        err instanceof Error
          ? `Camera access blocked or unavailable (${err.message}). Grant camera permission or use "Upload Video".`
          : 'Unable to open camera. Grant permission or use "Upload Video".'
      );
    }
  };

  const runVideoAnalysis = async (
    blob: Blob,
    mode: 'camera' | 'upload',
    recordedDurationSec?: number
  ) => {
    if (!selectedExercise) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setAnalysisError(null);
    setAnalyzingStage('Extracting set keyframes & running on-device pose analysis...');

    try {
      const analyzed = await analyzeRecordedExerciseVideo(
        blob,
        selectedExercise,
        recordedDurationSec
      );
      if (controller.signal.aborted) return;

      setAnalyzingStage(
        geminiApiKey.trim()
          ? 'Reviewing keyframes + Riversails equipment biomechanics with Gemini Vision...'
          : 'Compiling on-device biomechanical form report...'
      );

      const report = await analyzeExerciseFormWithGemini({
        exercise: selectedExercise,
        analyzed,
        captureMode: mode,
        apiKey: geminiApiKey,
        model: geminiModel,
        userNotes,
        signal: controller.signal,
      });

      if (controller.signal.aborted) return;
      setActiveReport(report);
      onSaveReport(report);
      setUserNotes('');
    } catch (err) {
      if (!controller.signal.aborted) {
        setAnalysisError(
          err instanceof Error ? err.message : 'Failed to analyze this exercise clip.'
        );
      }
    } finally {
      setAnalyzingStage(null);
    }
  };

  const beginMediaRecorder = () => {
    const stream = streamRef.current;
    if (!stream || typeof MediaRecorder === 'undefined') {
      setCameraError('MediaRecorder is unsupported here — please upload a recorded video clip.');
      return;
    }

    chunksRef.current = [];
    const mimeType = pickRecorderMimeType();
    const recorder = mimeType
      ? new MediaRecorder(stream, { mimeType })
      : new MediaRecorder(stream);

    recorderRef.current = recorder;
    recStartMsRef.current = Date.now();
    setRecordingSeconds(0);
    setIsRecording(true);
    playCountdownBeep(true, soundEnabled);

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) {
        chunksRef.current.push(e.data);
      }
    };

    recorder.onstop = () => {
      const elapsedSec = Math.max(1, (Date.now() - recStartMsRef.current) / 1000);
      if (recTimerRef.current !== null) {
        window.clearInterval(recTimerRef.current);
        recTimerRef.current = null;
      }
      setIsRecording(false);
      const outBlob = new Blob(chunksRef.current, {
        type: mimeType || recorder.mimeType || 'video/webm',
      });
      chunksRef.current = [];
      stopCameraStream();
      if (outBlob.size > 0) {
        void runVideoAnalysis(outBlob, 'camera', elapsedSec);
      }
    };

    recorder.start(500);
    recTimerRef.current = window.setInterval(() => {
      const sec = Math.floor((Date.now() - recStartMsRef.current) / 1000);
      setRecordingSeconds(sec);
      if (sec >= 45 && recorderRef.current?.state === 'recording') {
        recorderRef.current.stop();
      }
    }, 250);
  };

  const handleStartRecordingClick = () => {
    if (!cameraActive || isRecording || countdownRemaining !== null) return;
    if (countdownDelay === 0) {
      beginMediaRecorder();
      return;
    }
    let rem = countdownDelay;
    setCountdownRemaining(rem);
    playCountdownBeep(false, soundEnabled);
    countdownTimerRef.current = window.setInterval(() => {
      rem -= 1;
      if (rem <= 0) {
        if (countdownTimerRef.current !== null) {
          window.clearInterval(countdownTimerRef.current);
          countdownTimerRef.current = null;
        }
        setCountdownRemaining(null);
        beginMediaRecorder();
      } else {
        setCountdownRemaining(rem);
        playCountdownBeep(false, soundEnabled);
      }
    }, 1000);
  };

  const handleStopRecordingClick = () => {
    if (countdownTimerRef.current !== null) {
      window.clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
      setCountdownRemaining(null);
      return;
    }
    if (recorderRef.current && recorderRef.current.state === 'recording') {
      recorderRef.current.stop();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    stopCameraStream();
    void runVideoAnalysis(file, 'upload');
  };

  if (!selectedExercise) return null;

  const base = import.meta.env.BASE_URL || './';
  const scoreBadgeClass = (score: number) =>
    score >= 85
      ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-300'
      : score >= 70
      ? 'border-cyan-500/50 bg-cyan-500/20 text-cyan-300'
      : 'border-amber-500/50 bg-amber-500/20 text-amber-300';

  return (
    <div className="space-y-4 pb-6">
      {/* Header & Exercise Selector */}
      <section className="rounded-3xl border border-slate-800 bg-[#111822] p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
              <Video className="h-3 w-3" /> Hybrid AI Form Coach
            </div>
            <h2 className="mt-1.5 text-lg font-extrabold text-white">
              Video Form Check
            </h2>
            <p className="text-xs text-slate-400">
              Record or import a set for instant joint-angle tracking +{' '}
              {geminiApiKey.trim() ? 'Gemini Vision critique' : 'on-device pose feedback'}.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenExerciseGuide(selectedExercise)}
            className="flex min-h-[40px] shrink-0 items-center gap-1 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3 text-xs font-bold text-cyan-200"
          >
            <BookOpen className="h-3.5 w-3.5" /> Full Guide
          </button>
        </div>

        {/* Exercise Selector */}
        <div className="mt-3 space-y-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter exercise or station (e.g. ab wheel, cable, smith squat)..."
            className="min-h-[42px] w-full rounded-2xl border border-slate-800 bg-slate-950 px-3 text-xs text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none"
          />
          <select
            aria-label="Select exercise to check form"
            value={selectedExercise.id}
            onChange={(e) => onSelectExerciseId(e.target.value)}
            className="min-h-[44px] w-full rounded-2xl border border-slate-700 bg-slate-950 px-3 text-xs font-bold text-white focus:border-emerald-400 focus:outline-none"
          >
            {filteredExercises.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.name} ({STATION_MAP[ex.stationId]?.shortName})
              </option>
            ))}
          </select>
        </div>

        {/* Station & Camera Placement Tips */}
        {cameraGuide && (
          <div className="mt-3 rounded-2xl border border-cyan-500/25 bg-cyan-950/20 p-3">
            <button
              type="button"
              onClick={() => setShowSetupTips((v) => !v)}
              className="flex w-full items-center justify-between text-left"
            >
              <span className="flex items-center gap-1.5 text-xs font-bold text-cyan-300">
                <SlidersHorizontal className="h-3.5 w-3.5" /> Camera & {station?.shortName} Setup
              </span>
              {showSetupTips ? (
                <ChevronUp className="h-4 w-4 text-cyan-300" />
              ) : (
                <ChevronDown className="h-4 w-4 text-cyan-300" />
              )}
            </button>
            {showSetupTips && (
              <div className="mt-2 space-y-1.5 text-xs text-slate-200">
                <div>
                  <span className="font-bold text-emerald-300">Best Angle:</span>{' '}
                  {cameraGuide.angleLabel} — {cameraGuide.distanceTip}
                </div>
                <div className="text-[11px] text-slate-300">{cameraGuide.framingTip}</div>
                {(selectedExercise.setup.benchAngle ||
                  selectedExercise.setup.pulleyLevel ||
                  selectedExercise.setup.attachment) && (
                  <div className="rounded-xl bg-slate-950/75 px-2.5 py-2 text-[11px] text-cyan-200">
                    <strong>Equipment Spec:</strong>{' '}
                    {[
                      selectedExercise.setup.benchAngle,
                      selectedExercise.setup.pulleyLevel,
                      selectedExercise.setup.attachment,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setShowRefVisual((v) => !v)}
                  className="inline-flex items-center gap-1 pt-0.5 text-[11px] font-bold text-emerald-400"
                >
                  <Eye className="h-3.5 w-3.5" />
                  {showRefVisual ? 'Hide' : 'Show'} Target Start ↔ Peak Reference
                </button>
                {showRefVisual && (
                  <div className="pt-1">
                    <ExerciseVisual exercise={selectedExercise} compact />
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Capture / Upload Panel */}
      <section className="rounded-3xl border border-slate-800 bg-[#121923] p-4">
        <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-950 p-1">
          <button
            type="button"
            onClick={() => setCaptureTab('camera')}
            className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition ${
              captureTab === 'camera'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Camera className="h-4 w-4" /> Record Set
          </button>
          <button
            type="button"
            onClick={() => {
              stopCameraStream();
              setCaptureTab('upload');
            }}
            className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition ${
              captureTab === 'upload'
                ? 'bg-cyan-400 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Upload className="h-4 w-4" /> Upload Video
          </button>
        </div>

        {/* Optional Note Before Analyzing */}
        <div className="mt-3">
          <input
            type="text"
            value={userNotes}
            onChange={(e) => setUserNotes(e.target.value)}
            placeholder="Optional focus (e.g. testing 20 kg, checking squat depth or elbow flare)"
            className="min-h-[40px] w-full rounded-xl border border-slate-800 bg-slate-950 px-3 text-xs text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none"
          />
        </div>

        {captureTab === 'camera' ? (
          <div className="mt-3 space-y-3">
            {/* Timer & Camera Options */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                <Timer className="h-3.5 w-3.5 text-cyan-400" />
                <span className="text-[11px] font-bold text-slate-400">Timer:</span>
                {([0, 3, 5, 10] as CountdownOption[]).map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    disabled={isRecording || countdownRemaining !== null}
                    onClick={() => setCountdownDelay(sec)}
                    className={`min-h-[34px] rounded-lg px-2.5 text-xs font-bold ${
                      countdownDelay === sec
                        ? 'bg-cyan-400 text-slate-950'
                        : 'bg-slate-900 text-slate-300'
                    }`}
                  >
                    {sec === 0 ? 'Now' : `${sec}s`}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setLivePoseEnabled((v) => !v)}
                  className={`min-h-[34px] rounded-lg border px-2.5 text-[11px] font-bold ${
                    livePoseEnabled
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                      : 'border-slate-700 bg-slate-900 text-slate-400'
                  }`}
                >
                  Pose Overlay {livePoseEnabled ? 'On' : 'Off'}
                </button>
                <button
                  type="button"
                  disabled={isRecording}
                  onClick={() => {
                    const next = facingMode === 'environment' ? 'user' : 'environment';
                    setFacingMode(next);
                    if (cameraActive) void startCamera(next);
                  }}
                  aria-label="Flip front or rear camera"
                  className="flex min-h-[34px] items-center gap-1 rounded-lg bg-slate-900 px-2.5 text-[11px] font-bold text-slate-200"
                >
                  <FlipHorizontal className="h-3.5 w-3.5" />
                  {facingMode === 'environment' ? 'Rear' : 'Front'}
                </button>
              </div>
            </div>

            {/* Live Video Viewport */}
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-slate-800 bg-black">
              <video
                ref={videoRef}
                muted
                playsInline
                autoPlay
                className={`h-full w-full object-cover ${
                  facingMode === 'user' ? 'scale-x-[-1]' : ''
                }`}
              />
              <canvas
                ref={overlayCanvasRef}
                className={`pointer-events-none absolute inset-0 h-full w-full object-cover ${
                  facingMode === 'user' ? 'scale-x-[-1]' : ''
                }`}
              />

              {!cameraActive && (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
                  <Camera className="h-9 w-9 text-slate-600" />
                  <p className="mt-2 text-xs font-semibold text-slate-300">
                    Prop your phone up and tap Start Camera
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Raw video stays strictly in memory and is discarded right after analysis.
                  </p>
                </div>
              )}

              {countdownRemaining !== null && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-xs">
                  <span className="text-xs font-bold uppercase tracking-widest text-cyan-300">
                    Get In Position
                  </span>
                  <span className="text-6xl font-black text-white">{countdownRemaining}</span>
                </div>
              )}

              {isRecording && (
                <div className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-rose-600/95 px-3 py-1 text-xs font-extrabold text-white shadow">
                  <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-white" />
                  REC {recordingSeconds}s / 45s
                </div>
              )}

              {cameraActive && poseStatusHint && !isRecording && (
                <div className="absolute bottom-2 left-2 rounded-lg bg-slate-950/80 px-2 py-1 text-[10px] font-semibold text-emerald-300">
                  {poseStatusHint}
                </div>
              )}
            </div>

            {cameraError && (
              <div className="flex items-start gap-2 rounded-2xl border border-rose-500/40 bg-rose-950/30 p-3 text-xs text-rose-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{cameraError}</span>
              </div>
            )}

            {/* Camera Controls */}
            <div className="flex gap-2">
              {!cameraActive ? (
                <button
                  type="button"
                  disabled={Boolean(analyzingStage)}
                  onClick={() => void startCamera()}
                  className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-500 text-sm font-extrabold text-slate-950 transition active:scale-[0.98]"
                >
                  <Camera className="h-4 w-4" /> Start Camera Preview
                </button>
              ) : isRecording || countdownRemaining !== null ? (
                <button
                  type="button"
                  onClick={handleStopRecordingClick}
                  className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl bg-rose-600 text-sm font-extrabold text-white transition active:scale-[0.98]"
                >
                  <Square className="h-4 w-4 fill-white" />{' '}
                  {countdownRemaining !== null ? 'Cancel Timer' : 'Stop & Analyze Form'}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    disabled={Boolean(analyzingStage)}
                    onClick={handleStartRecordingClick}
                    className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-500 text-sm font-extrabold text-slate-950 transition active:scale-[0.98]"
                  >
                    <Play className="h-4 w-4 fill-slate-950" />{' '}
                    {countdownDelay === 0 ? 'Start Recording' : `Record (${countdownDelay}s Timer)`}
                  </button>
                  <button
                    type="button"
                    onClick={stopCameraStream}
                    className="min-h-[48px] rounded-2xl border border-slate-700 bg-slate-900 px-4 text-xs font-bold text-slate-300"
                  >
                    Close
                  </button>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-3">
            <label className="flex min-h-[150px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-700 bg-slate-950/80 p-5 text-center transition hover:border-cyan-400">
              <Film className="h-8 w-8 text-cyan-400" />
              <span className="mt-2 text-sm font-extrabold text-white">
                Tap to Select Set Video
              </span>
              <span className="mt-1 text-xs text-slate-400">
                MP4, MOV, or WebM from your phone Camera app (recommended 5–30 seconds)
              </span>
              <input
                type="file"
                accept="video/*"
                disabled={Boolean(analyzingStage)}
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>
          </div>
        )}

        {analyzingStage && (
          <div className="mt-3 flex items-center gap-3 rounded-2xl border border-emerald-500/40 bg-emerald-950/25 p-3.5 text-xs text-emerald-200">
            <Loader2 className="h-5 w-5 shrink-0 animate-spin text-emerald-400" />
            <div>
              <div className="font-bold text-white">Analyzing Exercise Mechanics...</div>
              <div className="text-[11px] text-emerald-300">{analyzingStage}</div>
            </div>
          </div>
        )}

        {analysisError && (
          <div className="mt-3 flex items-start gap-2 rounded-2xl border border-rose-500/40 bg-rose-950/30 p-3 text-xs text-rose-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{analysisError}</span>
          </div>
        )}
      </section>

      {/* Active Form Check Report */}
      {activeReport && (
        <section className="space-y-3 rounded-3xl border border-slate-800 bg-[#111822] p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-extrabold ${scoreBadgeClass(
                    activeReport.overallScore
                  )}`}
                >
                  {activeReport.overallScore}/100 · {activeReport.verdict}
                </span>
                <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[10px] font-bold text-slate-300">
                  {activeReport.source === 'offline-pose' ? 'Offline Pose' : 'Hybrid AI Vision'}
                </span>
              </div>
              <h3 className="mt-1.5 text-base font-extrabold text-white">
                {activeReport.exerciseName}
              </h3>
              <p className="text-[11px] text-slate-400">
                {activeReport.stationName} · {activeReport.durationSec}s{' '}
                {activeReport.captureMode === 'camera' ? 'recorded' : 'uploaded'} · Raw video cleared
              </p>
            </div>
          </div>

          {activeReport.fallbackReason && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 px-3 py-2 text-[11px] text-amber-200">
              {activeReport.fallbackReason}
            </div>
          )}

          {/* Priority Next-Set Cue */}
          <div className="rounded-2xl border border-emerald-500/35 bg-emerald-950/25 p-3">
            <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" /> Cue For Your Very Next Set
            </div>
            <p className="mt-1 text-xs font-bold leading-relaxed text-white">
              {activeReport.nextSetCue}
            </p>
          </div>

          {/* Measured Biomechanics Telemetry */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-2.5">
              <div className="text-[10px] font-bold uppercase text-slate-400">Est. Reps</div>
              <div className="mt-0.5 text-base font-extrabold text-white">
                {activeReport.metrics.estimatedReps}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-2.5">
              <div className="text-[10px] font-bold uppercase text-slate-400">Joint ROM</div>
              <div className="mt-0.5 text-base font-extrabold text-cyan-300">
                {activeReport.metrics.romDegrees !== null
                  ? `${activeReport.metrics.romDegrees}°`
                  : 'N/A'}
              </div>
              {activeReport.metrics.minPrimaryAngleDeg !== null && (
                <div className="text-[10px] text-slate-500">
                  {activeReport.metrics.minPrimaryAngleDeg}° → {activeReport.metrics.maxPrimaryAngleDeg}°
                </div>
              )}
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-2.5">
              <div className="text-[10px] font-bold uppercase text-slate-400">L/R Symmetry</div>
              <div className="mt-0.5 text-base font-extrabold text-emerald-300">
                {activeReport.metrics.symmetryDiffDeg !== null
                  ? `±${activeReport.metrics.symmetryDiffDeg}°`
                  : 'N/A'}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-2.5">
              <div className="text-[10px] font-bold uppercase text-slate-400">Pace / Rep</div>
              <div className="mt-0.5 text-base font-extrabold text-white">
                {activeReport.metrics.tempoSecondsPerRep !== null
                  ? `${activeReport.metrics.tempoSecondsPerRep}s`
                  : 'N/A'}
              </div>
            </div>
          </div>

          {/* Captured Keyframes vs Riversails Studio Reference */}
          {(activeReport.startSnapshotUrl || activeReport.depthSnapshotUrl) && (
            <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                Your Set Keyframes vs Riversails Target
              </div>
              <div className="grid grid-cols-2 gap-2">
                {activeReport.startSnapshotUrl && (
                  <div className="overflow-hidden rounded-xl border border-slate-800 bg-black">
                    <img
                      src={activeReport.startSnapshotUrl}
                      alt="Your Start / Max Angle"
                      className="h-32 w-full object-contain"
                    />
                    <div className="bg-slate-900 px-2 py-1 text-[10px] font-bold text-sky-300">
                      Your Frame · Start
                    </div>
                  </div>
                )}
                {activeReport.depthSnapshotUrl && (
                  <div className="overflow-hidden rounded-xl border border-slate-800 bg-black">
                    <img
                      src={activeReport.depthSnapshotUrl}
                      alt="Your Deepest / Contraction Frame"
                      className="h-32 w-full object-contain"
                    />
                    <div className="bg-slate-900 px-2 py-1 text-[10px] font-bold text-emerald-300">
                      Your Frame · Deepest / Peak
                    </div>
                  </div>
                )}
                {EXERCISE_MAP[activeReport.exerciseId]?.hasGeneratedImages && (
                  <>
                    <div className="overflow-hidden rounded-xl border border-slate-800 bg-black">
                      <img
                        src={`${base}exercises/thumbs/${EXERCISE_MAP[activeReport.exerciseId].slug}-start.jpg`}
                        alt="Reference Start"
                        className="h-28 w-full object-cover"
                      />
                      <div className="bg-slate-900 px-2 py-1 text-[10px] font-semibold text-slate-300">
                        Reference · Start
                      </div>
                    </div>
                    <div className="overflow-hidden rounded-xl border border-slate-800 bg-black">
                      <img
                        src={`${base}exercises/thumbs/${EXERCISE_MAP[activeReport.exerciseId].slug}-end.jpg`}
                        alt="Reference Peak"
                        className="h-28 w-full object-cover"
                      />
                      <div className="bg-slate-900 px-2 py-1 text-[10px] font-semibold text-slate-300">
                        Reference · Peak
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Strengths & Priority Fixes */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="rounded-2xl border border-emerald-500/25 bg-emerald-950/15 p-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" /> What Looked Good
              </div>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-200">
                {activeReport.whatLookedGood.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-amber-500/25 bg-amber-950/15 p-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                <Wrench className="h-3.5 w-3.5" /> Priority Adjustments
              </div>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-200">
                {activeReport.priorityFixes.map((fix) => (
                  <li key={fix}>{fix}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Phase Breakdown + Setup + Angle Check */}
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-950/70 p-3 text-xs text-slate-300">
            <div>
              <strong className="text-white">1. Setup & Start:</strong>{' '}
              {activeReport.phaseBreakdown.setupAndStart}
            </div>
            <div>
              <strong className="text-white">2. Eccentric & Depth:</strong>{' '}
              {activeReport.phaseBreakdown.eccentricAndDepth}
            </div>
            <div>
              <strong className="text-white">3. Drive & Lockout:</strong>{' '}
              {activeReport.phaseBreakdown.concentricAndLockout}
            </div>
            <div className="border-t border-slate-800 pt-2 text-[11px] text-cyan-200">
              <strong>Equipment Check:</strong> {activeReport.equipmentSetupCheck}
            </div>
            <div className="text-[11px] text-slate-400">
              <strong>Camera Note:</strong> {activeReport.cameraAngleFeedback}
            </div>
          </div>
        </section>
      )}

      {/* Saved Form Check History */}
      {reports.length > 0 && (
        <section className="rounded-3xl border border-slate-800 bg-[#111822] p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-300">
              <History className="h-3.5 w-3.5 text-cyan-400" /> Recent Form Checks ({reports.length})
            </div>
            <span className="text-[10px] text-slate-500">Snapshots kept locally · Max 20</span>
          </div>
          <div className="mt-2.5 space-y-2">
            {reports.map((rep) => (
              <div
                key={rep.id}
                className={`flex items-center justify-between gap-2 rounded-2xl border p-2.5 transition ${
                  activeReport?.id === rep.id
                    ? 'border-emerald-500/50 bg-emerald-950/20'
                    : 'border-slate-800 bg-slate-900/60'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActiveReport(rep)}
                  className="min-w-0 flex-1 text-left"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-md border px-1.5 py-0.5 text-[10px] font-extrabold ${scoreBadgeClass(
                        rep.overallScore
                      )}`}
                    >
                      {rep.overallScore}
                    </span>
                    <span className="truncate text-xs font-bold text-white">
                      {rep.exerciseName}
                    </span>
                  </div>
                  <div className="mt-0.5 truncate text-[10px] text-slate-400">
                    {new Date(rep.createdAt).toLocaleDateString()} · {rep.verdict} · {rep.nextSetCue}
                  </div>
                </button>
                <button
                  type="button"
                  aria-label="Delete form check report"
                  onClick={() => {
                    onDeleteReport(rep.id);
                    if (activeReport?.id === rep.id) {
                      setActiveReport(reports.find((r) => r.id !== rep.id) ?? null);
                    }
                  }}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-800 hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
