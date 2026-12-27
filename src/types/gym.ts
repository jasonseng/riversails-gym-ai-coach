export type GymScope = 'riversails' | 'external';

export type MuscleGroup =
  | 'chest'
  | 'upper_chest'
  | 'front_delts'
  | 'side_delts'
  | 'rear_delts'
  | 'triceps'
  | 'lats'
  | 'upper_back'
  | 'traps'
  | 'biceps'
  | 'forearms'
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'core'
  | 'cardio';

export type SplitType = 'push' | 'pull' | 'legs' | 'upper' | 'lower' | 'full_body';

export type SessionDurationMinutes = number;

export type ReadinessFeel = 'fresh' | 'normal' | 'tired';

export type SetSafetyFlag = 'clean' | 'form_breakdown' | 'pain' | 'failed';

export type StationAvailabilityState = 'unknown' | 'free' | 'busy';

export type StationId =
  | 'life-fitness-multipress'
  | 'life-fitness-lat-row'
  | 'life-fitness-leg-ext-curl'
  | 'bh-smith-machine'
  | 'bh-dual-cable'
  | 'bh-rack-bodyweight'
  | 'dumbbells-benches'
  | 'cardio-mobility'
  | 'ext-barbell-rack'
  | 'ext-leg-press'
  | 'ext-ez-preacher'
  | 'ext-kettlebells'
  | 'ext-plate-loaded';

export interface EquipmentStation {
  id: StationId;
  name: string;
  shortName: string;
  brandModel: string;
  scope: GymScope;
  category: 'machine' | 'cable' | 'smith' | 'free_weights' | 'cardio' | 'external';
  verifiedFromPhotos: string[];
  description: string;
  availableWeightsKg: number[];
  weightUnitNote: string;
  minIncrementKg: number;
  baseResistanceKg?: number;
  attachments?: string[];
  configurations: string[];
  setupTips: string[];
}

export interface ExerciseSetup {
  seatHeight?: string;
  pulleyLevel?: string;
  attachment?: string;
  benchAngle?: string;
  notes?: string;
}

export interface ExerciseStep {
  phase: 'Setup & Brace' | 'Eccentric (Lower)' | 'Concentric (Drive)' | 'Breathe & Reset';
  instruction: string;
}

export interface ExerciseAlternative {
  exerciseId: string;
  reason: string;
  weightFactor: number;
}

export interface ExerciseVideoReference {
  youtubeId: string;
  title: string;
  channel: string;
  url: string;
  keyTakeaway: string;
}

export type FormVerdict =
  | 'Dialed In'
  | 'Solid Form'
  | 'Minor Tune-Up'
  | 'Fix Priority Cue';

export interface FormCheckMetrics {
  estimatedReps: number;
  framesAnalyzed: number;
  landmarkVisibilityPct: number;
  primaryAngleLabel: string;
  minPrimaryAngleDeg: number | null;
  maxPrimaryAngleDeg: number | null;
  romDegrees: number | null;
  symmetryDiffDeg: number | null;
  torsoAlignmentDeg: number | null;
  tempoSecondsPerRep: number | null;
}

export interface FormCheckPhaseBreakdown {
  setupAndStart: string;
  eccentricAndDepth: string;
  concentricAndLockout: string;
}

export interface FormCheckReport {
  id: string;
  createdAt: string;
  exerciseId: string;
  exerciseName: string;
  stationName: string;
  captureMode: 'camera' | 'upload';
  durationSec: number;
  source: 'hybrid-gemini-vision' | 'gemini-vision' | 'offline-pose';
  modelUsed: string;
  fallbackReason?: string;
  overallScore: number;
  verdict: FormVerdict;
  metrics: FormCheckMetrics;
  cameraAngleFeedback: string;
  equipmentSetupCheck: string;
  phaseBreakdown: FormCheckPhaseBreakdown;
  whatLookedGood: string[];
  priorityFixes: string[];
  nextSetCue: string;
  startSnapshotUrl?: string;
  depthSnapshotUrl?: string;
  peakSnapshotUrl?: string;
}

export type BiomechPosture =
  | 'incline-press'
  | 'flat-press'
  | 'seated-machine-press'
  | 'overhead-press'
  | 'cable-fly'
  | 'triceps-pushdown'
  | 'triceps-overhead'
  | 'lateral-raise'
  | 'lat-pulldown'
  | 'seated-row'
  | 'face-pull'
  | 'pull-up'
  | 'biceps-curl'
  | 'squat'
  | 'hinge-rdl'
  | 'split-squat'
  | 'leg-extension'
  | 'leg-curl'
  | 'calf-raise'
  | 'core-cable'
  | 'cardio-stride';

export interface Exercise {
  id: string;
  slug: string;
  name: string;
  stationId: StationId;
  scope: GymScope;
  splitTags: SplitType[];
  movementPattern: string;
  primaryMuscles: MuscleGroup[];
  secondaryMuscles: MuscleGroup[];
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  defaultSets: number;
  repRange: [number, number];
  defaultRestSeconds: number;
  tempo: string;
  startingWeightKg: number;
  isBodyweight?: boolean;
  isCardio?: boolean;
  isPerHand?: boolean;
  setup: ExerciseSetup;
  steps: [ExerciseStep, ExerciseStep, ExerciseStep, ExerciseStep];
  commonMistakes: string[];
  safetyCues: string[];
  alternatives: ExerciseAlternative[];
  hasGeneratedImages?: boolean;
  hasDemoVideo?: boolean;
  posture: BiomechPosture;
  video?: ExerciseVideoReference;
}

export interface LoggedSet {
  id: string;
  revision?: number;
  deleted?: boolean;
  timestamp: string;
  sessionId: string;
  slotId?: string;
  split: SplitType;
  exerciseId: string;
  exerciseName: string;
  stationName: string;
  setNumber: number;
  prescribedWeightKg?: number;
  targetWeightKg: number;
  actualWeightKg: number;
  targetReps: number;
  actualReps: number;
  rpe: number;
  safetyFlag?: SetSafetyFlag;
  isCardio?: boolean;
  isBodyweight?: boolean;
  isPerHand?: boolean;
  notes: string;
  synced: boolean;
  syncedRevision?: number;
  syncedDestination?: string;
}

export interface PlannedExercise {
  slotId: string;
  exerciseId: string;
  targetWeightKg: number;
  sets: number;
  repRange: [number, number];
  restSeconds: number;
  tempo: string;
  progressionNote: string;
  swappedFromId?: string;
  aiSwapReason?: string;
  requiresCalibration?: boolean;
  largeJumpWarning?: string;
}

export type SessionLifecycleState = 'planned' | 'active' | 'completed';

export interface WorkoutSessionRecord {
  id: string;
  dateIso: string;
  split: SplitType;
  gymScope: GymScope;
  status: SessionLifecycleState;
  exercises: PlannedExercise[];
  sets: LoggedSet[];
  completedAt?: string;
  durationMinutes?: number;
  totalVolumeKg: number;
  totalCardioMinutes?: number;
  reviewId?: string;
}

export interface ExerciseReviewBreakdown {
  exerciseId?: string;
  exerciseName: string;
  setsCompleted: number;
  prescribedSets?: number;
  topSetSummary: string;
  avgRpe: number;
  weightVerdict:
    | 'Spot On'
    | 'Ready to Progress ↑'
    | 'Trim / Hold Safely'
    | 'Solid Build'
    | 'Partial / Incomplete'
    | 'Safety Hold (Pain/Form)';
  analysis: string;
}

export interface AICoachingFeedback {
  id: string;
  revision?: number;
  sessionId: string;
  createdAt: string;
  split: SplitType;
  source: 'gemini' | 'offline-coach';
  modelUsed: string;
  fallbackReason?: string;
  sessionGrade?: string;
  completionRatePct?: number;
  stimulusToFatigue?: string;
  totalVolumeKg?: number;
  totalCardioMinutes?: number;
  totalSets?: number;
  prescribedSets?: number;
  avgRpe?: number;
  keyTakeaway?: string;
  volumeAndPrSummary: string;
  performanceAndFatigueCritique: string;
  exerciseBreakdown?: ExerciseReviewBreakdown[];
  recoveryAndMobilityAdvice?: string;
  nextRecommendedSplit?: string;
  improvementAndNextTargets: string;
  nextTargets: Array<{
    exerciseId?: string;
    exerciseName: string;
    nextWeightKg: number;
    nextRepTarget: string;
    loadingCue?: string;
    cue: string;
  }>;
  synced: boolean;
  syncedRevision?: number;
  syncedDestination?: string;
}

export interface UserTrainingProfile {
  goal: 'hypertrophy' | 'strength' | 'recomp';
  experience: 'beginner' | 'intermediate' | 'advanced';
  daysPerWeek: 2 | 3 | 4 | 5;
  sessionDurationMinutes: SessionDurationMinutes;
}

export interface AppSettings {
  externalGymMode: boolean;
  geminiApiKey: string;
  geminiModel: string;
  sheetsWebAppUrl: string;
  defaultSplitCycle: SplitType[];
  restSoundEnabled: boolean;
  wakeLockEnabled: boolean;
  uiScale?: 'standard' | 'comfort' | 'compact';
  bodyweightKg: number;
  profile: UserTrainingProfile;
}

export interface MuscleRecoveryStatus {
  muscle: MuscleGroup;
  label: string;
  fatiguePercent: number;
  recoveryPercent: number;
  hoursSinceTrained: number | null;
  recentSets72h: number;
  hardSets7d: number;
}
