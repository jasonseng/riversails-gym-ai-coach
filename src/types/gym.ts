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
  posture: BiomechPosture;
}

export interface LoggedSet {
  id: string;
  timestamp: string;
  sessionId: string;
  split: SplitType;
  exerciseId: string;
  exerciseName: string;
  stationName: string;
  setNumber: number;
  targetWeightKg: number;
  actualWeightKg: number;
  targetReps: number;
  actualReps: number;
  rpe: number;
  notes: string;
  synced: boolean;
}

export interface PlannedExercise {
  exerciseId: string;
  targetWeightKg: number;
  sets: number;
  repRange: [number, number];
  restSeconds: number;
  tempo: string;
  progressionNote: string;
  swappedFromId?: string;
  aiSwapReason?: string;
}

export interface WorkoutSessionRecord {
  id: string;
  dateIso: string;
  split: SplitType;
  gymScope: GymScope;
  exercises: PlannedExercise[];
  sets: LoggedSet[];
  completedAt?: string;
  durationMinutes?: number;
  totalVolumeKg: number;
}

export interface ExerciseReviewBreakdown {
  exerciseName: string;
  setsCompleted: number;
  topSetSummary: string;
  avgRpe: number;
  weightVerdict: 'Spot On' | 'Too Light — Bump Up' | 'Too Heavy — Trim Slightly' | 'Solid Build';
  analysis: string;
}

export interface AICoachingFeedback {
  id: string;
  sessionId: string;
  createdAt: string;
  split: SplitType;
  source: 'gemini' | 'offline-coach';
  modelUsed: string;
  sessionGrade?: string;
  stimulusToFatigue?: string;
  totalVolumeKg?: number;
  totalSets?: number;
  avgRpe?: number;
  volumeAndPrSummary: string;
  performanceAndFatigueCritique: string;
  exerciseBreakdown?: ExerciseReviewBreakdown[];
  recoveryAndMobilityAdvice?: string;
  improvementAndNextTargets: string;
  nextTargets: Array<{
    exerciseName: string;
    nextWeightKg: number;
    nextRepTarget: string;
    loadingCue?: string;
    cue: string;
  }>;
  synced: boolean;
}

export interface AppSettings {
  externalGymMode: boolean;
  geminiApiKey: string;
  geminiModel: string;
  sheetsWebAppUrl: string;
  defaultSplitCycle: SplitType[];
  restSoundEnabled: boolean;
  bodyweightKg: number;
}

export interface MuscleRecoveryStatus {
  muscle: MuscleGroup;
  label: string;
  fatiguePercent: number; // 0 = completely fresh, 100 = maxed out
  recoveryPercent: number; // 100 - fatiguePercent
  hoursSinceTrained: number | null;
  recentSets72h: number;
}
