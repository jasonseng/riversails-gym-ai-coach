import type { Exercise, MuscleGroup } from '../types/gym';

export const MUSCLE_LABELS: Record<MuscleGroup, string> = {
  chest: 'Chest',
  upper_chest: 'Upper Chest',
  front_delts: 'Front Delts',
  side_delts: 'Side Delts',
  rear_delts: 'Rear Delts',
  triceps: 'Triceps',
  lats: 'Lats',
  upper_back: 'Upper Back',
  traps: 'Traps',
  biceps: 'Biceps',
  forearms: 'Forearms',
  quads: 'Quads',
  hamstrings: 'Hamstrings',
  glutes: 'Glutes',
  calves: 'Calves',
  core: 'Core',
  cardio: 'Cardio',
};

export const EXERCISES: Exercise[] = [
  // =========================================================================
  // PUSH Ã¢â‚¬â€ CHEST, SHOULDERS & TRICEPS (RIVERSAILS)
  // =========================================================================
  {
    id: 'smith-incline-bench-press',
    slug: 'smith-incline-bench-press',
    name: 'Smith Machine Incline Bench Press',
    stationId: 'bh-smith-machine',
    scope: 'riversails',
    splitTags: ['push', 'upper', 'full_body'],
    movementPattern: 'Incline Horizontal Press',
    primaryMuscles: ['upper_chest', 'chest'],
    secondaryMuscles: ['front_delts', 'triceps'],
    difficulty: 'Intermediate',
    defaultSets: 4,
    repRange: [8, 10],
    defaultRestSeconds: 120,
    tempo: '3-1-1-0',
    startingWeightKg: 45,
    hasGeneratedImages: true,
    posture: 'incline-press',
    setup: {
      benchAngle: '30Ã‚Â° Incline (2nd notch on silver/brown or black bench)',
      seatHeight: 'Seat pad tilted slightly up to prevent sliding forward',
      pulleyLevel: 'Smith hooks at chest reach; orange safety stops 1 notch below upper chest',
      attachment: 'BH Smith Bar (15 kg) + Rubber Olympic Plates',
      notes: 'Roll bench centered under guide rail so bar touches 2Ã¢â‚¬â€œ3 cm below collarbones.',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Lie back with feet planted firmly flat on the floor, shoulder blades pinched down and back into the pad, slight natural arch, and grip slightly wider than shoulder width so forearms stay vertical.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Rotate wrists to unhook the Smith bar, then lower with a controlled 3-second tempo straight down toward your upper sternum while keeping elbows tucked ~45Ã‚Â° from your torso.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Pause briefly without bouncing off the chest, then drive feet into the floor and press powerfully straight up until arms reach near-lockout without protracting your shoulders.',
      },
      {
        phase: 'Breathe & Reset',
        instruction:
          'Inhale deeply before lowering, hold brace through the sticking point, exhale cleanly near the top, and re-brace your upper back before starting the next rep.',
      },
    ],
    commonMistakes: [
      'Setting the bench at 45Ã¢â‚¬â€œ60Ã‚Â° which shifts tension away from upper chest into front delts.',
      'Flaring elbows out to 90Ã‚Â° and bouncing the bar off the collarbone.',
      'Placing the bench too far forward so the bar tracks over the neck.',
    ],
    safetyCues: [
      'Always set the BH orange safety stops just below chest touch height.',
      'Keep wrists stacked straight over elbows Ã¢â‚¬â€ avoid excessive wrist extension.',
    ],
    alternatives: [
      {
        exerciseId: 'life-fitness-incline-press',
        reason: 'Fixed-path selectorized incline press on Life Fitness Optima (zero setup time).',
        weightFactor: 0.9,
      },
      {
        exerciseId: 'db-incline-bench-press',
        reason: 'Free-weight incline press on Adjustable Bench for deeper pec stretch & joint freedom.',
        weightFactor: 0.38,
      },
      {
        exerciseId: 'cable-low-to-high-fly',
        reason: 'Upper-chest constant-tension cable swap if Smith & benches are busy.',
        weightFactor: 0.22,
      },
    ],
  },
  {
    id: 'life-fitness-chest-press',
    slug: 'life-fitness-chest-press',
    name: 'Life Fitness Seated Chest Press',
    stationId: 'life-fitness-multipress',
    scope: 'riversails',
    splitTags: ['push', 'upper', 'full_body'],
    movementPattern: 'Horizontal Press',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['front_delts', 'triceps'],
    difficulty: 'Beginner',
    defaultSets: 3,
    repRange: [8, 12],
    defaultRestSeconds: 90,
    tempo: '2-1-1-1',
    startingWeightKg: 41,
    hasGeneratedImages: true,
    posture: 'seated-machine-press',
    setup: {
      seatHeight: 'Adjust seat pin so horizontal handles align with mid-chest / nipple line',
      pulleyLevel: 'Yellow cam arm locked in Position 1 (Chest Press)',
      benchAngle: 'Backrest upright against pad',
      attachment: 'Dual horizontal / neutral machine handles',
      notes: 'Life Fitness Optima stack moves in ~6.8 kg (15 lb) steps Ã¢â‚¬â€ push reps to 12 before stepping up.',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Plant both feet flat, press hips and shoulder blades firmly into the backrest, and grip the handles with wrists straight and elbows angled ~45Ã‚Â° below shoulder height.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Lower the handles back slowly over 2Ã¢â‚¬â€œ3 seconds until you feel a crisp stretch across the outer pectorals without letting the weight stack clang down.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Press smoothly forward by driving your biceps toward your midline, squeezing your pecs hard for 1 full second at near-extension without rolling shoulders forward.',
      },
      {
        phase: 'Breathe & Reset',
        instruction:
          'Inhale during the return stretch, exhale steadily through the press, and keep your chest proud against the pad between every rep.',
      },
    ],
    commonMistakes: [
      'Seat set too low, causing handles to sit near shoulders and irritating anterior delts.',
      'Letting shoulder blades peel forward off the backrest at the end of each rep.',
      'Slamming the selectorized stack between reps, losing tension at peak stretch.',
    ],
    safetyCues: [
      'Verify the yellow cam pin clicks fully into Position 1 before loading heavy weight.',
      'Keep head neutral against the pad Ã¢â‚¬â€ avoid craning your neck forward.',
    ],
    alternatives: [
      {
        exerciseId: 'db-flat-bench-press',
        reason: 'Free-weight horizontal chest press using Gymost dumbbells & flat bench.',
        weightFactor: 0.42,
      },
      {
        exerciseId: 'smith-flat-bench-press',
        reason: 'Heavy guided flat barbell press on the BH Smith Machine.',
        weightFactor: 1.1,
      },
      {
        exerciseId: 'cable-chest-press',
        reason: 'Standing dual-cable press at mid pulley (Level 08) for smooth converging pec contraction.',
        weightFactor: 0.3,
      },
    ],
  },
  {
    id: 'db-seated-shoulder-press',
    slug: 'db-seated-shoulder-press',
    name: 'Seated Dumbbell Shoulder Press',
    stationId: 'dumbbells-benches',
    scope: 'riversails',
    splitTags: ['push', 'upper', 'full_body'],
    movementPattern: 'Vertical Press',
    primaryMuscles: ['front_delts', 'side_delts'],
    secondaryMuscles: ['triceps', 'upper_chest'],
    difficulty: 'Intermediate',
    defaultSets: 3,
    repRange: [8, 12],
    defaultRestSeconds: 90,
    tempo: '2-1-1-0',
    startingWeightKg: 14,
    isPerHand: true,
    hasGeneratedImages: true,
    posture: 'overhead-press',
    setup: {
      benchAngle: '75Ã¢â‚¬â€œ80Ã‚Â° High Incline (one notch below vertical 90Ã‚Â° for healthier shoulder mechanics)',
      seatHeight: 'Seat angled slightly up to keep glutes locked back',
      attachment: 'Matched pair of Gymost / Aspire Dumbbells (logged weight = per hand)',
      notes: 'Use knees to kick dumbbells cleanly up to shoulder height on heavier 16Ã¢â‚¬â€œ25 kg sets.',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Sit tall with lower back braced lightly against the pad, feet driven firmly into the floor, and hold dumbbells at ear level with elbows angled 30Ã‚Â° forward in the scapular plane.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Lower both dumbbells under tight 2-second control until handles align just beside your ears/jawline while keeping forearms perfectly vertical.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Drive the dumbbells smoothly upward in a slight inward arc until arms are nearly extended overhead without clanking the bells together or shrugging your traps.',
      },
      {
        phase: 'Breathe & Reset',
        instruction:
          'Exhale past the sticking point near forehead height, inhale at the top while bracing your ribcage down, and keep abs tight so your lower back never hyperextends.',
      },
    ],
    commonMistakes: [
      'Flaring elbows completely straight out to the sides (90Ã‚Â°), pinching the shoulder joint.',
      'Arching the lumbar spine aggressively off the bench to turn it into an incline chest press.',
      'Clanking the dumbbells together at the top and losing deltoid tension.',
    ],
    safetyCues: [
      'Keep elbows angled ~30Ã‚Â° forward (scapular plane) throughout every rep.',
      'Lower dumbbells onto your thighs first before setting them down on the floor.',
    ],
    alternatives: [
      {
        exerciseId: 'life-fitness-shoulder-press',
        reason: 'Guided overhead press on Life Fitness Optima (Position 3) Ã¢â‚¬â€ zero kick-up fatigue.',
        weightFactor: 2.2,
      },
      {
        exerciseId: 'landmine-half-kneeling-press',
        reason: 'Joint-friendly angled overhead press using the BH Rack landmine attachment.',
        weightFactor: 1.0,
      },
      {
        exerciseId: 'db-lateral-raise',
        reason: 'Isolates medial delts directly if heavy pressing dumbbells (16Ã¢â‚¬â€œ20 kg) are taken.',
        weightFactor: 0.45,
      },
    ],
  },
  {
    id: 'cable-mid-chest-fly',
    slug: 'cable-mid-chest-fly',
    name: 'Dual-Cable Mid-Chest Fly',
    stationId: 'bh-dual-cable',
    scope: 'riversails',
    splitTags: ['push', 'upper'],
    movementPattern: 'Horizontal Adduction',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['front_delts'],
    difficulty: 'Beginner',
    defaultSets: 3,
    repRange: [12, 15],
    defaultRestSeconds: 75,
    tempo: '3-1-1-1',
    startingWeightKg: 10,
    isPerHand: true,
    hasGeneratedImages: true,
    posture: 'cable-fly',
    setup: {
      pulleyLevel: 'BH Dual Columns set evenly to Mid Level 08 (shoulder/chest height)',
      attachment: 'Pair of Single D-Handles clipped to left & right pulleys',
      notes: 'Step 1Ã¢â‚¬â€œ2 paces forward into a staggered split stance for continuous stretch tension.',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Take a solid staggered stance centered between the cable towers, lean torso forward ~10Ã‚Â°, lock your chest proud, and hold a slight fixed 15Ã‚Â° bend in both elbows.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Allow the cables to open your arms wide over 3 seconds until elbows travel just inline with your torso, feeling a deep stretch across the entire pectoral fan.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Sweep your hands forward in a wide tree-hugging arc until wrists meet directly in front of your mid-sternum; pause 1 second and squeeze your inner chest hard.',
      },
      {
        phase: 'Breathe & Reset',
        instruction:
          'Inhale smoothly while opening into the stretch, exhale crisply on the squeeze, and maintain identical elbow angle so it stays a fly rather than a press.',
      },
    ],
    commonMistakes: [
      'Turning the fly into a pressing motion by bending and straightening the elbows.',
      'Letting arms drift too far behind the torso, straining the front shoulder capsule.',
      'Rounding the shoulders forward at peak contraction.',
    ],
    safetyCues: [
      'Step back toward the stack to release handles cleanly instead of letting arms snap backward.',
      'Switch lead foot between sets to keep hip and core stabilization balanced.',
    ],
    alternatives: [
      {
        exerciseId: 'cable-low-to-high-fly',
        reason: 'Low-pulley angle (Level 15) targeting upper clavicular chest fibers.',
        weightFactor: 0.85,
      },
      {
        exerciseId: 'db-incline-chest-fly',
        reason: 'Free-weight chest stretch on adjustable bench when BH Cables are occupied.',
        weightFactor: 1.0,
      },
      {
        exerciseId: 'rack-chest-dips',
        reason: 'High-stimulus bodyweight chest finisher using BH Rack dip bars.',
        weightFactor: 0,
      },
    ],
  },
  {
    id: 'cable-triceps-rope-pushdown',
    slug: 'cable-triceps-rope-pushdown',
    name: 'Cable Triceps Rope Pushdown',
    stationId: 'bh-dual-cable',
    scope: 'riversails',
    splitTags: ['push', 'upper', 'full_body'],
    movementPattern: 'Elbow Extension',
    primaryMuscles: ['triceps'],
    secondaryMuscles: ['forearms'],
    difficulty: 'Beginner',
    defaultSets: 3,
    repRange: [10, 15],
    defaultRestSeconds: 60,
    tempo: '2-0-1-1',
    startingWeightKg: 15,
    hasGeneratedImages: true,
    posture: 'triceps-pushdown',
    setup: {
      pulleyLevel: 'BH Single Column set to High Level 01 (top notch)',
      attachment: 'Double-Ended Black Triceps Rope (rear rack of BH station)',
      notes: 'Stand 30 cm back from pulley with slight hip hinge so rope clears your torso cleanly.',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Grip both ends of the rope with neutral palms facing each other, hinge slightly at the hips, draw shoulder blades down, and pin your upper arms tightly against your ribs.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Allow the rope to rise smoothly under 2-second control until forearms break just past 90Ã‚Â° (hands near mid-chest) while keeping elbows completely stationary.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Drive your hands downward and slightly outward beside your thighs, fully locking out the elbows and holding a sharp 1-second contraction in the lateral and long triceps heads.',
      },
      {
        phase: 'Breathe & Reset',
        instruction:
          'Exhale through the downward lockout, inhale during the controlled return, and avoid letting your shoulders roll forward at the bottom.',
      },
    ],
    commonMistakes: [
      'Flaring elbows wide and leaning over the rope to use bodyweight instead of triceps.',
      'Letting elbows drift forward and backward during the set (turning it into a mini pullover).',
      'Cutting range of motion short at the top instead of getting full elbow flexion.',
    ],
    safetyCues: [
      'Use light enough load that your upper arm stays glued vertically to your torso.',
      'Keep wrists neutral Ã¢â‚¬â€ do not curl wrists downward at lockout.',
    ],
    alternatives: [
      {
        exerciseId: 'cable-vbar-pushdown',
        reason: 'Rigid angled V-Bar on the same high pulley allows slightly heavier progressive overload.',
        weightFactor: 1.15,
      },
      {
        exerciseId: 'cable-overhead-rope-extension',
        reason: 'Long-head triceps stretch bias using mid-low cable and rope.',
        weightFactor: 0.85,
      },
      {
        exerciseId: 'db-lying-skullcrusher',
        reason: 'Bench + dumbbell triceps isolation when the BH Cable station is occupied.',
        weightFactor: 0.55,
      },
    ],
  },
  {
    id: 'db-lateral-raise',
    slug: 'db-lateral-raise',
    name: 'Dumbbell Lateral Raise',
    stationId: 'dumbbells-benches',
    scope: 'riversails',
    splitTags: ['push', 'upper', 'full_body'],
    movementPattern: 'Shoulder Abduction',
    primaryMuscles: ['side_delts'],
    secondaryMuscles: ['traps', 'front_delts'],
    difficulty: 'Beginner',
    defaultSets: 3,
    repRange: [12, 18],
    defaultRestSeconds: 60,
    tempo: '2-0-1-1',
    startingWeightKg: 7,
    isPerHand: true,
    hasGeneratedImages: true,
    posture: 'lateral-raise',
    setup: {
      attachment: 'Aspire 1Ã¢â‚¬â€œ10 kg Tower (1 kg micro-jumps!) or Gymost 12 kg pair',
      notes: 'Use the Aspire vertical tower for exact 1 kg progression (e.g., 6 Ã¢â€ â€™ 7 Ã¢â€ â€™ 8 Ã¢â€ â€™ 9 kg).',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Stand tall with feet hip-width, slight 10Ã‚Â° forward hip hinge, dumbbells resting slightly in front of thighs, and a soft fixed bend in your elbows.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Lower the dumbbells slowly over 2Ã¢â‚¬â€œ3 seconds against gravity, stopping just before hands touch your legs to maintain continuous side-delt tension.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Sweep arms out and slightly forward (20Ã¢â‚¬â€œ30Ã‚Â° scapular plane) by thinking "push walls away" until elbows reach shoulder height; pause briefly without shrugging.',
      },
      {
        phase: 'Breathe & Reset',
        instruction:
          'Exhale softly as arms rise, inhale on the slow descent, and keep neck relaxed with traps depressed.',
      },
    ],
    commonMistakes: [
      'Swinging torso momentum to heave heavy dumbbells upward.',
      'Shrugging traps toward ears or raising hands higher than elbows ("pouring water" internal rotation).',
    ],
    safetyCues: [
      'Keep thumbs level or very slightly elevated rather than pointing down to protect the rotator cuff.',
    ],
    alternatives: [
      {
        exerciseId: 'cable-lateral-raise',
        reason: 'Superior stretched-position tension on BH Low Pulley (Level 15) with single D-handle.',
        weightFactor: 0.7,
      },
      {
        exerciseId: 'db-seated-shoulder-press',
        reason: 'Compound shoulder builder if light dumbbells are busy.',
        weightFactor: 1.8,
      },
    ],
  },
  {
    id: 'life-fitness-incline-press',
    slug: 'life-fitness-incline-press',
    name: 'Life Fitness Incline Machine Press',
    stationId: 'life-fitness-multipress',
    scope: 'riversails',
    splitTags: ['push', 'upper'],
    movementPattern: 'Incline Horizontal Press',
    primaryMuscles: ['upper_chest', 'chest'],
    secondaryMuscles: ['front_delts', 'triceps'],
    difficulty: 'Beginner',
    defaultSets: 3,
    repRange: [8, 12],
    defaultRestSeconds: 90,
    tempo: '2-1-1-1',
    startingWeightKg: 34,
    posture: 'seated-machine-press',
    hasGeneratedImages: true,
    setup: {
      seatHeight: 'Seat lowered 1Ã¢â‚¬â€œ2 notches from Flat so handles track across upper pecs',
      pulleyLevel: 'Yellow cam arm locked in Position 2 (Incline Press)',
      benchAngle: 'Backrest reclined slightly to Position 2',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Set the Optima cam arm to Position 2, plant feet firmly, retract shoulder blades into the pad, and grip handles cleanly with wrists stacked.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Control the handles back toward upper chest height over 2Ã¢â‚¬â€œ3 seconds until elbows reach just behind torso line without resting the stack.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Press smoothly upward and forward along the incline arc, squeezing upper pecs hard for 1 second near full extension.',
      },
      {
        phase: 'Breathe & Reset',
        instruction:
          'Inhale during the eccentric stretch, exhale on the drive, keeping head and upper back glued to the pad.',
      },
    ],
    commonMistakes: ['Lifting glutes off the seat to turn it into a flat press.', 'Short-stroking the bottom stretch.'],
    safetyCues: ['Confirm Position 2 yellow pin is fully seated before unweighting the stack.'],
    alternatives: [
      { exerciseId: 'smith-incline-bench-press', reason: 'Heavy guided incline press on BH Smith Machine.', weightFactor: 1.1 },
      { exerciseId: 'db-incline-bench-press', reason: 'Free-weight upper chest press on adjustable bench.', weightFactor: 0.45 },
      { exerciseId: 'cable-low-to-high-fly', reason: 'Constant-tension upper chest isolation on dual cables.', weightFactor: 0.25 },
    ],
  },
  {
    id: 'life-fitness-shoulder-press',
    slug: 'life-fitness-shoulder-press',
    name: 'Life Fitness Seated Shoulder Press',
    stationId: 'life-fitness-multipress',
    scope: 'riversails',
    splitTags: ['push', 'upper'],
    movementPattern: 'Vertical Press',
    primaryMuscles: ['front_delts', 'side_delts'],
    secondaryMuscles: ['triceps'],
    difficulty: 'Beginner',
    defaultSets: 3,
    repRange: [8, 12],
    defaultRestSeconds: 90,
    tempo: '2-1-1-0',
    startingWeightKg: 27,
    posture: 'overhead-press',
    hasGeneratedImages: true,
    setup: {
      seatHeight: 'Seat lowered so overhead grips start at ear/chin level',
      pulleyLevel: 'Yellow cam arm locked in Position 3 (Shoulder Press)',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Lock the Optima arm in Position 3, brace lower back firmly into the seat pad, plant feet wide, and grasp the neutral or pronated grips at ear level.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Lower the handles smoothly over 2 seconds until elbows sit slightly below shoulders, keeping tension off the weight stack.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Press powerfully straight overhead to near-extension while keeping ribcage braced down and traps relaxed.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Exhale through the top half of the press, inhale during the controlled descent.',
      },
    ],
    commonMistakes: ['Hyperextending the lower back off the pad.', 'Bouncing weight plates off the stack at the bottom.'],
    safetyCues: ['Use the neutral (palms-facing) grips if your shoulders feel tight overhead.'],
    alternatives: [
      { exerciseId: 'db-seated-shoulder-press', reason: 'Natural scapular-plane overhead press with dumbbells.', weightFactor: 0.45 },
      { exerciseId: 'landmine-half-kneeling-press', reason: 'Shoulder-friendly angled press on the BH Rack landmine.', weightFactor: 0.55 },
    ],
  },
  {
    id: 'smith-flat-bench-press',
    slug: 'smith-flat-bench-press',
    name: 'Smith Machine Flat Bench Press',
    stationId: 'bh-smith-machine',
    scope: 'riversails',
    splitTags: ['push', 'upper', 'full_body'],
    movementPattern: 'Horizontal Press',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['front_delts', 'triceps'],
    difficulty: 'Intermediate',
    defaultSets: 4,
    repRange: [6, 10],
    defaultRestSeconds: 120,
    tempo: '3-1-1-0',
    startingWeightKg: 50,
    hasGeneratedImages: true,
    posture: 'flat-press',
    setup: {
      benchAngle: '0Ã‚Â° Flat Bench centered beneath BH Smith guide rail',
      pulleyLevel: 'Orange safety stops set 1 notch below lower-chest touch point',
      attachment: 'BH Smith Bar (15 kg) + Rubber Olympic Plates',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Position flat bench so bar touches directly over your mid-to-lower sternum; retract shoulder blades, plant feet firmly, and take a grip 1.5x shoulder width.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Unlatch the bar and lower under a strict 3-second tempo to touch the chest lightly with elbows tucked ~45Ã‚Â°.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Drive legs slightly into the floor and press smoothly upward along the guide rails until elbows near lockout while keeping chest proud.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Inhale at top, hold brace during descent and press initiation, exhale near lockout.',
      },
    ],
    commonMistakes: ['Bench positioned too low so bar drops onto stomach or too high onto neck.', 'Bouncing off the sternum.'],
    safetyCues: ['Always engage orange safety stops before solo heavy sets.'],
    alternatives: [
      { exerciseId: 'life-fitness-chest-press', reason: 'Quick selectorized flat press when Smith is busy.', weightFactor: 0.85 },
      { exerciseId: 'db-flat-bench-press', reason: 'Free-weight flat press for fuller adduction arc.', weightFactor: 0.36 },
      { exerciseId: 'cable-chest-press', reason: 'Standing cable press for joint-friendly chest volume.', weightFactor: 0.25 },
    ],
  },
  {
    id: 'db-incline-bench-press',
    slug: 'db-incline-bench-press',
    name: 'Incline Dumbbell Bench Press',
    stationId: 'dumbbells-benches',
    scope: 'riversails',
    splitTags: ['push', 'upper'],
    movementPattern: 'Incline Horizontal Press',
    primaryMuscles: ['upper_chest', 'chest'],
    secondaryMuscles: ['front_delts', 'triceps'],
    difficulty: 'Intermediate',
    defaultSets: 3,
    repRange: [8, 12],
    defaultRestSeconds: 90,
    tempo: '3-1-1-0',
    startingWeightKg: 16,
    isPerHand: true,
    posture: 'incline-press',
    hasGeneratedImages: true,
    setup: {
      benchAngle: '30Ã‚Â° Low Incline on Adjustable Bench',
      attachment: 'Matched Gymost Dumbbells (logged weight = per hand)',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Kick dumbbells up from thighs as you lie back onto the 30Ã‚Â° bench; lock shoulder blades down and back, feet planted solid, bells angled slightly inward at ~30Ã‚Â°.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Lower dumbbells slowly over 3 seconds outside your upper chest until you feel a deep, controlled pectoral stretch with forearms vertical.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Drive bells upward and slightly inward along a smooth arc, squeezing upper pecs hard without slamming dumbbells together.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Inhale into the bottom stretch, exhale cleanly through the top half of the press.',
      },
    ],
    commonMistakes: ['Flaring elbows out 90Ã‚Â° and dropping bells too wide.', 'Using too steep a 45Ã‚Â°+ angle.'],
    safetyCues: ['Bring knees up to meet the dumbbells as you sit up after your final rep.'],
    alternatives: [
      { exerciseId: 'smith-incline-bench-press', reason: 'Guided heavy incline press when 16Ã¢â‚¬â€œ25 kg DBs are occupied.', weightFactor: 2.5 },
      { exerciseId: 'life-fitness-incline-press', reason: 'Quick selectorized incline press on Optima.', weightFactor: 2.1 },
      { exerciseId: 'cable-low-to-high-fly', reason: 'Upper-chest constant-tension cable alternative.', weightFactor: 0.6 },
    ],
  },
  {
    id: 'db-flat-bench-press',
    slug: 'db-flat-bench-press',
    name: 'Flat Dumbbell Bench Press',
    stationId: 'dumbbells-benches',
    scope: 'riversails',
    splitTags: ['push', 'upper', 'full_body'],
    movementPattern: 'Horizontal Press',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['front_delts', 'triceps'],
    difficulty: 'Intermediate',
    defaultSets: 3,
    repRange: [8, 12],
    defaultRestSeconds: 90,
    tempo: '3-1-1-0',
    startingWeightKg: 18,
    isPerHand: true,
    posture: 'flat-press',
    hasGeneratedImages: true,
    setup: {
      benchAngle: '0Ã‚Â° Flat Adjustable Bench',
      attachment: 'Gymost Dumbbells (12Ã¢â‚¬â€œ30 kg pairs, logged per hand)',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Lie flat with shoulder blades retracted, slight arch under lower back, feet planted wide, and dumbbells held directly over mid-chest.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Lower slowly over 3 seconds with elbows tucked ~45Ã‚Â°, sinking slightly below chest level for an active pectoral stretch.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Press smoothly upward while squeezing your upper arms inward toward the midline, stopping just before bells touch.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Inhale on the descent, exhale through the press, keeping wrists vertical.',
      },
    ],
    commonMistakes: ['Bouncing bells off the bottom or twisting wrists inward.', 'Letting feet float off the ground.'],
    safetyCues: ['When training near 25Ã¢â‚¬â€œ30 kg pairs, keep control on the sit-up dismount rather than dropping bells sideways.'],
    alternatives: [
      { exerciseId: 'life-fitness-chest-press', reason: 'Selectorized press when benches or heavy DBs are occupied.', weightFactor: 2.2 },
      { exerciseId: 'smith-flat-bench-press', reason: 'Guided flat barbell press with 5 kg loading steps.', weightFactor: 2.6 },
      { exerciseId: 'cable-chest-press', reason: 'Standing dual-cable press with zero shoulder torque.', weightFactor: 0.7 },
    ],
  },
  {
    id: 'cable-chest-press',
    slug: 'cable-chest-press',
    name: 'Standing Dual-Cable Chest Press',
    stationId: 'bh-dual-cable',
    scope: 'riversails',
    splitTags: ['push', 'upper'],
    movementPattern: 'Horizontal Press',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['front_delts', 'triceps', 'core'],
    difficulty: 'Beginner',
    defaultSets: 3,
    repRange: [10, 15],
    defaultRestSeconds: 75,
    tempo: '2-1-1-1',
    startingWeightKg: 12.5,
    isPerHand: true,
    posture: 'cable-fly',
    hasGeneratedImages: true,
    setup: {
      pulleyLevel: 'BH Dual Columns Level 08 (mid-chest height)',
      attachment: 'Pair of Single D-Handles',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Step forward between the cable towers into a staggered athletic stance, keep cables running just beneath your forearms, and brace your core tight.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Bend elbows at ~45Ã‚Â° and allow handles to glide back beside your outer chest for a crisp stretch without letting shoulders roll forward.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Press both handles forward and slightly together in front of your sternum, holding a 1-second peak pec squeeze.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Inhale smoothly on the return, exhale through the forward drive, keeping torso rock-solid.',
      },
    ],
    commonMistakes: ['Letting the cable rub harshly across the upper arm.', 'Leaning too far forward with rounded shoulders.'],
    safetyCues: ['Step back cleanly after finishing so weight stacks donÃ¢â‚¬â„¢t slam.'],
    alternatives: [
      { exerciseId: 'life-fitness-chest-press', reason: 'Seated stability for heavier chest loading.', weightFactor: 3.0 },
      { exerciseId: 'db-flat-bench-press', reason: 'Classic flat dumbbell press.', weightFactor: 1.4 },
    ],
  },
  {
    id: 'cable-low-to-high-fly',
    slug: 'cable-low-to-high-fly',
    name: 'Dual-Cable Low-to-High Upper Chest Fly',
    stationId: 'bh-dual-cable',
    scope: 'riversails',
    splitTags: ['push', 'upper'],
    movementPattern: 'Incline Adduction',
    primaryMuscles: ['upper_chest'],
    secondaryMuscles: ['chest', 'front_delts'],
    difficulty: 'Beginner',
    defaultSets: 3,
    repRange: [12, 15],
    defaultRestSeconds: 60,
    tempo: '2-1-1-1',
    startingWeightKg: 7.5,
    isPerHand: true,
    posture: 'cable-fly',
    hasGeneratedImages: true,
    setup: {
      pulleyLevel: 'BH Dual Columns Level 15 (low position)',
      attachment: 'Pair of Single D-Handles',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Stand centered in a staggered stance holding low handles with palms facing forward/upward, chest lifted proud, and elbows softly bent.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Lower hands back down and slightly behind hips under 2-second control to load the clavicular chest fibers.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Scoop arms upward and inward until wrists meet at upper-chest / chin height, squeezing upper pecs hard for 1 second.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Exhale at the top squeeze, inhale on the slow lowering arc without shrugging traps.',
      },
    ],
    commonMistakes: ['Curling the biceps instead of keeping elbows fixed.', 'Shrugging shoulders up toward ears.'],
    safetyCues: ['Use moderate weight to isolate upper pecs cleanly without lower-back sway.'],
    alternatives: [
      { exerciseId: 'cable-mid-chest-fly', reason: 'Mid-pulley horizontal chest fly.', weightFactor: 1.2 },
      { exerciseId: 'db-incline-chest-fly', reason: 'Adjustable bench + dumbbell alternative.', weightFactor: 1.1 },
    ],
  },
  {
    id: 'db-incline-chest-fly',
    slug: 'db-incline-chest-fly',
    name: 'Incline Dumbbell Chest Fly',
    stationId: 'dumbbells-benches',
    scope: 'riversails',
    splitTags: ['push', 'upper'],
    movementPattern: 'Horizontal Adduction',
    primaryMuscles: ['upper_chest', 'chest'],
    secondaryMuscles: ['front_delts'],
    difficulty: 'Intermediate',
    defaultSets: 3,
    repRange: [12, 15],
    defaultRestSeconds: 60,
    tempo: '3-1-1-0',
    startingWeightKg: 10,
    isPerHand: true,
    posture: 'incline-press',
    hasGeneratedImages: true,
    setup: {
      benchAngle: '30Ã‚Â° Incline Bench',
      attachment: 'Aspire 6Ã¢â‚¬â€œ10 kg or Gymost 12Ã¢â‚¬â€œ14 kg Dumbbells (per hand)',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Lie on a 30Ã‚Â° bench with bells held above upper chest, palms facing each other, shoulder blades pinched back, and a soft 20Ã‚Â° elbow bend.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Arc the dumbbells wide and downward over 3 seconds until elbows dip comfortably to chest level for a rich pectoral stretch.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Drive your biceps inward along the same arc, stopping ~15 cm before bells touch so chest tension never drops off.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Inhale into the wide stretch, exhale smoothly as arms converge.',
      },
    ],
    commonMistakes: ['Dropping elbows too deep past shoulder comfort.', 'Touching bells at top where gravity torque is zero.'],
    safetyCues: ['Prioritize light-to-moderate load and silky tempo over ego weight.'],
    alternatives: [
      { exerciseId: 'cable-mid-chest-fly', reason: 'Maintains peak tension all the way to the midline squeeze.', weightFactor: 1.0 },
      { exerciseId: 'cable-low-to-high-fly', reason: 'Upper-chest constant-tension cable swap.', weightFactor: 0.8 },
    ],
  },
  {
    id: 'cable-lateral-raise',
    slug: 'cable-lateral-raise',
    name: 'Single-Arm Cable Lateral Raise',
    stationId: 'bh-dual-cable',
    scope: 'riversails',
    splitTags: ['push', 'upper'],
    movementPattern: 'Shoulder Abduction',
    primaryMuscles: ['side_delts'],
    secondaryMuscles: ['traps'],
    difficulty: 'Beginner',
    defaultSets: 3,
    repRange: [12, 16],
    defaultRestSeconds: 45,
    tempo: '2-1-1-1',
    startingWeightKg: 5,
    isPerHand: true,
    posture: 'lateral-raise',
    hasGeneratedImages: true,
    setup: {
      pulleyLevel: 'BH Single Column Level 13Ã¢â‚¬â€œ14 (wrist/mid-thigh height for peak stretch tension)',
      attachment: 'Single D-Handle (or ankle cuff around wrist)',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Stand sideways to the pulley, grasp the handle with your outside hand so the cable runs across your front thighs, and brace your off hand on the rack frame.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Control the arm smoothly back across the front of your hip over 2Ã¢â‚¬â€œ3 seconds without letting the stack rest.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Sweep your working arm out and slightly forward until elbow reaches shoulder height; hold 1 second at peak contraction.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Exhale on the raise, inhale during the slow descent; complete all reps before switching sides.',
      },
    ],
    commonMistakes: ['Setting pulley at absolute bottom when wrist height gives better biomechanical resistance profile.', 'Using body lean momentum.'],
    safetyCues: ['Keep neck long and shoulder depressed away from ear.'],
    alternatives: [
      { exerciseId: 'db-lateral-raise', reason: 'Bilateral free-weight swap using Aspire 1Ã¢â‚¬â€œ10 kg tower.', weightFactor: 1.3 },
    ],
  },
  {
    id: 'cable-vbar-pushdown',
    slug: 'cable-vbar-pushdown',
    name: 'Cable V-Bar Triceps Pushdown',
    stationId: 'bh-dual-cable',
    scope: 'riversails',
    splitTags: ['push', 'upper'],
    movementPattern: 'Elbow Extension',
    primaryMuscles: ['triceps'],
    secondaryMuscles: ['forearms'],
    difficulty: 'Beginner',
    defaultSets: 3,
    repRange: [10, 14],
    defaultRestSeconds: 60,
    tempo: '2-0-1-1',
    startingWeightKg: 17.5,
    posture: 'triceps-pushdown',
    hasGeneratedImages: true,
    setup: {
      pulleyLevel: 'BH High Pulley Level 01',
      attachment: 'Angled Chrome V-Bar (verified hanging on BH rear panel in IMG_9876 & IMG_9915)',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Grip the angled V-Bar handles with thumb-over or full grip, lean torso slightly forward, and pin elbows rigidly beside your ribcage.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Control the bar upward until forearms reach ~110Ã‚Â° flexion without letting elbows flare or lift forward.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Press smoothly straight down to full elbow lockout, squeezing triceps hard for 1 second at the bottom.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Exhale on full lockout, inhale smoothly on the controlled return.',
      },
    ],
    commonMistakes: ['Rocking torso weight over the V-bar.', 'Bending wrists excessively under heavy load.'],
    safetyCues: ['Keep wrists neutral inline with forearms.'],
    alternatives: [
      { exerciseId: 'cable-triceps-rope-pushdown', reason: 'Extra range of motion spreading rope ends apart.', weightFactor: 0.85 },
      { exerciseId: 'cable-overhead-rope-extension', reason: 'Maximizes triceps long-head hypertrophy via overhead stretch.', weightFactor: 0.8 },
    ],
  },
  {
    id: 'cable-overhead-rope-extension',
    slug: 'cable-overhead-rope-extension',
    name: 'Cable Overhead Triceps Rope Extension',
    stationId: 'bh-dual-cable',
    scope: 'riversails',
    splitTags: ['push', 'upper'],
    movementPattern: 'Overhead Elbow Extension',
    primaryMuscles: ['triceps'],
    secondaryMuscles: ['core'],
    difficulty: 'Intermediate',
    defaultSets: 3,
    repRange: [10, 15],
    defaultRestSeconds: 60,
    tempo: '3-1-1-0',
    startingWeightKg: 12.5,
    posture: 'triceps-overhead',
    hasGeneratedImages: true,
    setup: {
      pulleyLevel: 'BH Column set to Mid-Low Level 11 (hip height)',
      attachment: 'Double-Ended Triceps Rope',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Face away from the column in a staggered lunge stance, bring rope handles overhead behind your head, brace abs tight, and point elbows forward-upward at ~45Ã‚Â°.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Lower hands slowly behind your neck over 3 seconds until you feel a deep stretch down the long head of the triceps.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Extend forearms cleanly forward and upward until elbows lock out fully, spreading the rope handles apart slightly at the finish.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Inhale into the deep stretch behind your head, exhale crisply through full extension.',
      },
    ],
    commonMistakes: ['Flaring elbows wide out to the sides.', 'Arching lower back excessively instead of bracing abs.'],
    safetyCues: ['Step smoothly back to the stack to release the rope Ã¢â‚¬â€ never let it yank overhead.'],
    alternatives: [
      { exerciseId: 'cable-triceps-rope-pushdown', reason: 'Elbow-friendly high-pulley pushdown.', weightFactor: 1.15 },
      { exerciseId: 'db-lying-skullcrusher', reason: 'Free-weight long-head triceps builder on flat bench.', weightFactor: 0.7 },
    ],
  },
  {
    id: 'db-lying-skullcrusher',
    slug: 'db-lying-skullcrusher',
    name: 'Dumbbell Lying Triceps Extension (Skullcrusher)',
    stationId: 'dumbbells-benches',
    scope: 'riversails',
    splitTags: ['push', 'upper'],
    movementPattern: 'Elbow Extension',
    primaryMuscles: ['triceps'],
    secondaryMuscles: ['forearms'],
    difficulty: 'Intermediate',
    defaultSets: 3,
    repRange: [10, 14],
    defaultRestSeconds: 60,
    tempo: '3-1-1-0',
    startingWeightKg: 8,
    isPerHand: true,
    posture: 'triceps-overhead',
    hasGeneratedImages: true,
    setup: {
      benchAngle: '0Ã‚Â° Flat Bench',
      attachment: 'Aspire 6Ã¢â‚¬â€œ10 kg or Gymost 12 kg Dumbbells (per hand)',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Lie flat with dumbbells pressed overhead using a neutral grip (palms facing each other), then angle upper arms ~15Ã‚Â° back behind vertical so tension stays on triceps.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Hinge strictly at the elbows over 3 seconds, lowering dumbbell ends beside your ears/temples into a deep triceps stretch.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Extend elbows smoothly back to the slight-backward top angle, squeezing triceps hard without swinging upper arms forward.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Inhale on the controlled stretch, exhale cleanly through elbow lockout.',
      },
    ],
    commonMistakes: ['Pointing upper arms straight vertical (90Ã‚Â°), killing tension at lockout.', 'Flaring elbows wide.'],
    safetyCues: ['Lower bells beside your ears rather than directly over your forehead.'],
    alternatives: [
      { exerciseId: 'cable-overhead-rope-extension', reason: 'Constant cable tension for triceps long head.', weightFactor: 1.5 },
      { exerciseId: 'cable-triceps-rope-pushdown', reason: 'Fast setup triceps isolation on BH High Pulley.', weightFactor: 1.8 },
    ],
  },
  {
    id: 'rack-chest-dips',
    slug: 'rack-chest-dips',
    name: 'BH Rack Parallel Bar Chest Dips',
    stationId: 'bh-rack-bodyweight',
    scope: 'riversails',
    splitTags: ['push', 'upper'],
    movementPattern: 'Vertical Push / Dip',
    primaryMuscles: ['chest', 'triceps'],
    secondaryMuscles: ['front_delts'],
    difficulty: 'Intermediate',
    defaultSets: 3,
    repRange: [8, 15],
    defaultRestSeconds: 90,
    tempo: '3-1-1-0',
    startingWeightKg: 0,
    isBodyweight: true,
    posture: 'flat-press',
    hasGeneratedImages: true,
    setup: {
      pulleyLevel: 'Lock BH Dip Bar Attachments at chest height on rack uprights (IMG_9876)',
      attachment: 'Pair of Rack-Mounted Dip Handles (log 0 kg for bodyweight or added DB kg)',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Mount dip handles firmly, press to straight arms with shoulders depressed away from ears, cross ankles behind you, and lean torso forward ~20Ã‚Â°.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Lower under strict 3-second control until shoulders reach elbow level (90Ã‚Â° bend), keeping elbows angled slightly outward for chest emphasis.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Drive powerfully upward through your palms to near-lockout, squeezing lower pecs and triceps hard while keeping shoulders down.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Inhale during descent, exhale smoothly on the ascent; reset shoulder depression every rep.',
      },
    ],
    commonMistakes: ['Dropping too deep into anterior shoulder impingement.', 'Shrugging ears down into shoulders.'],
    safetyCues: ['Double-check both dip attachment pins are fully locked before suspending bodyweight.'],
    alternatives: [
      { exerciseId: 'life-fitness-chest-press', reason: 'Joint-friendly chest & triceps press.', weightFactor: 0 },
      { exerciseId: 'cable-mid-chest-fly', reason: 'High-tension chest isolation.', weightFactor: 0 },
    ],
  },
  {
    id: 'landmine-half-kneeling-press',
    slug: 'landmine-half-kneeling-press',
    name: 'Half-Kneeling Landmine Shoulder Press',
    stationId: 'bh-rack-bodyweight',
    scope: 'riversails',
    splitTags: ['push', 'upper', 'full_body'],
    movementPattern: 'Angled Overhead Press',
    primaryMuscles: ['front_delts', 'upper_chest'],
    secondaryMuscles: ['triceps', 'core'],
    difficulty: 'Intermediate',
    defaultSets: 3,
    repRange: [10, 12],
    defaultRestSeconds: 75,
    tempo: '2-1-1-0',
    startingWeightKg: 15,
    posture: 'overhead-press',
    hasGeneratedImages: true,
    setup: {
      attachment: 'BH Rack Landmine Pivot + Olympic Plates (logged weight = plates added)',
      notes: 'Kneel on a yoga mat (IMG_9876) on the same knee as your pressing arm.',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Adopt a half-kneeling stance with down-knee aligned under hip, squeeze glute and brace abs, and cup the end of the landmine sleeve at shoulder height.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Lower the sleeve cleanly back to the front of your shoulder with elbow tucked ~45Ã‚Â°.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Press smoothly upward and forward along the natural arc, finishing with slight upward shoulder reach (serratus protraction) at the top.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Exhale through the press, inhale on the return; switch knees and pressing arm after completing reps.',
      },
    ],
    commonMistakes: ['Leaning torso backward to heave heavy plates.', 'Flaring elbow out wide.'],
    safetyCues: ['Keep glute of the kneeling leg squeezed to protect the lumbar spine.'],
    alternatives: [
      { exerciseId: 'db-seated-shoulder-press', reason: 'Bilateral seated dumbbell overhead press.', weightFactor: 0.9 },
      { exerciseId: 'life-fitness-shoulder-press', reason: 'Guided machine overhead press.', weightFactor: 1.8 },
    ],
  },

  // =========================================================================
  // PULL Ã¢â‚¬â€ LATS, UPPER BACK, REAR DELTS & BICEPS (RIVERSAILS)
  // =========================================================================
  {
    id: 'life-fitness-lat-pulldown',
    slug: 'life-fitness-lat-pulldown',
    name: 'Life Fitness Wide-Grip Lat Pulldown',
    stationId: 'life-fitness-lat-row',
    scope: 'riversails',
    splitTags: ['pull', 'upper', 'full_body'],
    movementPattern: 'Vertical Pull',
    primaryMuscles: ['lats'],
    secondaryMuscles: ['upper_back', 'biceps', 'rear_delts'],
    difficulty: 'Beginner',
    defaultSets: 4,
    repRange: [8, 12],
    defaultRestSeconds: 90,
    tempo: '2-1-1-1',
    startingWeightKg: 47.5,
    hasGeneratedImages: true,
    posture: 'lat-pulldown',
    setup: {
      seatHeight: 'Adjust thigh hold-down roller snugly over top of quads',
      pulleyLevel: 'Life Fitness Optima High Pulley',
      attachment: 'Wide Curved Lat Bar (grip just outside shoulder width)',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Lock knees tightly beneath the thigh pad, take an overhand grip slightly wider than shoulders, lift your chest proudly, and lean back ~10Ã¢â‚¬â€œ15Ã‚Â°.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Allow the bar to glide upward under 2Ã¢â‚¬â€œ3 second control until arms fully lengthen and lats stretch overhead without letting the stack clank.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Depress shoulder blades first, then drive elbows straight down toward your hips, pulling the bar cleanly to your upper chest / collarbone and holding a 1-second lat squeeze.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Exhale forcefully as bar reaches upper chest, inhale deeply as lats lengthen overhead.',
      },
    ],
    commonMistakes: [
      'Swinging torso far backward into a pseudo-row using lower back momentum.',
      'Pulling the bar behind the neck, straining shoulder capsules.',
      'Curling wrists and pulling with biceps instead of driving elbows down.',
    ],
    safetyCues: ['Use a thumbless hook grip if forearms fatigue before lats.', 'Control the upward return so cable stays taut.'],
    alternatives: [
      { exerciseId: 'rack-pull-ups', reason: 'Bodyweight vertical pull on BH Rack multi-grip pull-up bar.', weightFactor: 0 },
      { exerciseId: 'cable-straight-arm-pulldown', reason: 'Pure lat isolation on BH High Pulley if Life Fitness station is occupied.', weightFactor: 0.35 },
      { exerciseId: 'cable-kneeling-lat-pulldown', reason: 'Unilateral/bilateral lat pulldown on BH Dual Cables.', weightFactor: 0.45 },
    ],
  },
  {
    id: 'life-fitness-seated-row',
    slug: 'life-fitness-seated-row',
    name: 'Life Fitness Seated Cable Row',
    stationId: 'life-fitness-lat-row',
    scope: 'riversails',
    splitTags: ['pull', 'upper', 'full_body'],
    movementPattern: 'Horizontal Pull',
    primaryMuscles: ['upper_back', 'lats'],
    secondaryMuscles: ['rear_delts', 'biceps', 'traps'],
    difficulty: 'Beginner',
    defaultSets: 4,
    repRange: [8, 12],
    defaultRestSeconds: 90,
    tempo: '2-1-1-1',
    startingWeightKg: 47.5,
    hasGeneratedImages: true,
    posture: 'seated-row',
    setup: {
      seatHeight: 'Sit back on bench with slight knee bend and feet braced firmly on front plates',
      pulleyLevel: 'Life Fitness Optima Low Pulley',
      attachment: 'Neutral Row Handle (or clip Close-Grip V-Handle from BH Rack)',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Sit tall with spine completely neutral, knees softly bent, chest proud, and arms extended forward with slight shoulder protraction to load the mid-back.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Control the handle forward over 2Ã¢â‚¬â€œ3 seconds letting shoulder blades wrap smoothly around your ribcage without rounding your lower back.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Retract shoulder blades and drive elbows cleanly past your ribs, pulling the handle to your lower sternum/navel and pausing 1 second to squeeze rhomboids and lats.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Exhale on the squeeze, inhale deeply into the forward stretch while keeping torso upright.',
      },
    ],
    commonMistakes: [
      'Rocking back and forth aggressively with the lumbar spine.',
      'Shrugging shoulders upward toward ears during the pull.',
    ],
    safetyCues: ['Brace abs continuously so lower back stays locked neutral.'],
    alternatives: [
      { exerciseId: 'db-chest-supported-row', reason: 'Zero lower-back fatigue horizontal row using 30Ã‚Â° bench + dumbbells.', weightFactor: 0.35 },
      { exerciseId: 'cable-single-arm-row', reason: 'Unilateral horizontal pull on BH Mid-Pulley (Level 09).', weightFactor: 0.35 },
      { exerciseId: 'smith-inverted-row', reason: 'Bodyweight horizontal pull on BH Smith bar.', weightFactor: 0 },
    ],
  },
  {
    id: 'db-chest-supported-row',
    slug: 'db-chest-supported-row',
    name: 'Chest-Supported Incline Dumbbell Row',
    stationId: 'dumbbells-benches',
    scope: 'riversails',
    splitTags: ['pull', 'upper'],
    movementPattern: 'Horizontal Pull',
    primaryMuscles: ['upper_back', 'lats'],
    secondaryMuscles: ['rear_delts', 'biceps', 'traps'],
    difficulty: 'Beginner',
    defaultSets: 3,
    repRange: [10, 12],
    defaultRestSeconds: 90,
    tempo: '2-1-1-1',
    startingWeightKg: 16,
    isPerHand: true,
    posture: 'seated-row',
    hasGeneratedImages: true,
    setup: {
      benchAngle: '30Ã‚Â° Incline Adjustable Bench (chest lying prone against backrest)',
      attachment: 'Matched Gymost Dumbbells (12Ã¢â‚¬â€œ25 kg, logged per hand)',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Lie chest-down on the 30Ã‚Â° incline bench with chin just clearing the top edge, toes planted firmly on floor, and dumbbells hanging straight down at armÃ¢â‚¬â„¢s length.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Lower dumbbells slowly over 2Ã¢â‚¬â€œ3 seconds letting shoulder blades protract gently into a full upper-back stretch.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Row elbows back and slightly wide toward your hips (or 45Ã‚Â° for rhomboids/traps), squeezing shoulder blades together for 1 full second while keeping chest glued to the pad.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Exhale through the pull, inhale smoothly during the stretch without bouncing chest off the bench.',
      },
    ],
    commonMistakes: ['Lifting chest off the pad to jerk heavier dumbbells up.', 'Curling wrists instead of pulling elbows back.'],
    safetyCues: ['Eliminates spinal shear Ã¢â‚¬â€ ideal after heavy squats or RDLs.'],
    alternatives: [
      { exerciseId: 'life-fitness-seated-row', reason: 'Selectorized seated row on Optima.', weightFactor: 2.8 },
      { exerciseId: 'db-one-arm-row', reason: 'Heavy unilateral bench-supported row using 20Ã¢â‚¬â€œ30 kg DBs.', weightFactor: 1.25 },
      { exerciseId: 'cable-single-arm-row', reason: 'Constant-tension cable row on BH Functional Trainer.', weightFactor: 1.0 },
    ],
  },
  {
    id: 'db-one-arm-row',
    slug: 'db-one-arm-row',
    name: 'Single-Arm Dumbbell Bench Row',
    stationId: 'dumbbells-benches',
    scope: 'riversails',
    splitTags: ['pull', 'upper', 'full_body'],
    movementPattern: 'Unilateral Horizontal Pull',
    primaryMuscles: ['lats', 'upper_back'],
    secondaryMuscles: ['rear_delts', 'biceps', 'core'],
    difficulty: 'Intermediate',
    defaultSets: 3,
    repRange: [8, 12],
    defaultRestSeconds: 75,
    tempo: '2-1-1-1',
    startingWeightKg: 20,
    isPerHand: true,
    posture: 'seated-row',
    hasGeneratedImages: true,
    setup: {
      benchAngle: '0Ã‚Â° Flat Bench (hand & knee supported, or tripod stance with hand on incline bench)',
      attachment: 'Gymost Heavy Dumbbell (16Ã¢â‚¬â€œ30 kg)',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Brace one hand firmly on the bench with torso nearly parallel to the floor, spine long and flat, and allow the working arm to hang smoothly below your shoulder.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Reach the dumbbell slightly forward and down under 2-second control to stretch the lat fully without twisting your lower back.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Sweep your elbow back in a J-arc toward your hip pocket, holding a tight 1-second lat squeeze at torso level.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Exhale on the row, inhale during the stretch; complete all reps cleanly before switching arms.',
      },
    ],
    commonMistakes: ['Pulling straight up to the armpit (biceps dominant) instead of sweeping back toward the hip.', 'Twisting the torso violently.'],
    safetyCues: ['Push firmly through your support hand to keep shoulders square to the floor.'],
    alternatives: [
      { exerciseId: 'cable-single-arm-row', reason: 'Smooth horizontal line of pull on BH Dual Cables.', weightFactor: 0.8 },
      { exerciseId: 'db-chest-supported-row', reason: 'Bilateral strict row with zero torso rotation.', weightFactor: 0.75 },
      { exerciseId: 'life-fitness-seated-row', reason: 'Heavy bilateral seated row.', weightFactor: 2.3 },
    ],
  },
  {
    id: 'cable-face-pull',
    slug: 'cable-face-pull',
    name: 'Cable Rope Face Pull',
    stationId: 'bh-dual-cable',
    scope: 'riversails',
    splitTags: ['pull', 'upper', 'full_body'],
    movementPattern: 'Horizontal Pull + External Rotation',
    primaryMuscles: ['rear_delts', 'upper_back'],
    secondaryMuscles: ['traps'],
    difficulty: 'Beginner',
    defaultSets: 3,
    repRange: [15, 20],
    defaultRestSeconds: 60,
    tempo: '2-1-1-1',
    startingWeightKg: 10,
    hasGeneratedImages: true,
    posture: 'face-pull',
    setup: {
      pulleyLevel: 'BH Column set to Upper-Chest / Forehead Height (Level 03Ã¢â‚¬â€œ04)',
      attachment: 'Double-Ended Triceps Rope (thumbs pointing back toward you)',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Grip the rope ends neutrally with thumbs pointing back, step away in a staggered athletic stance, and extend arms forward with shoulders retracted slightly.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Control the rope smoothly forward over 2 seconds while keeping chest tall and resisting being pulled off balance.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Pull the rope apart toward your forehead/ears while externally rotating your hands behind your elbows (double-biceps pose); pause 1 full second.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Exhale at peak external rotation, inhale cleanly as arms extend forward.',
      },
    ],
    commonMistakes: ['Using too much weight and leaning way back.', 'Letting elbows lead behind wrists instead of rotating hands back.'],
    safetyCues: ['Essential shoulder-health balancer for all pressing days Ã¢â‚¬â€ prioritize crisp rear-delt & rotator cuff squeeze.'],
    alternatives: [
      { exerciseId: 'db-rear-delt-fly', reason: 'Chest-supported bench rear delt isolation when cables are busy.', weightFactor: 0.5 },
    ],
  },
  {
    id: 'cable-straight-arm-pulldown',
    slug: 'cable-straight-arm-pulldown',
    name: 'Cable Straight-Arm Lat Pulldown',
    stationId: 'bh-dual-cable',
    scope: 'riversails',
    splitTags: ['pull', 'upper'],
    movementPattern: 'Shoulder Extension',
    primaryMuscles: ['lats'],
    secondaryMuscles: ['triceps', 'core'],
    difficulty: 'Beginner',
    defaultSets: 3,
    repRange: [12, 15],
    defaultRestSeconds: 60,
    tempo: '2-1-1-1',
    startingWeightKg: 15,
    posture: 'lat-pulldown',
    hasGeneratedImages: true,
    setup: {
      pulleyLevel: 'BH High Pulley Level 01',
      attachment: 'Short Straight Bar or Triceps Rope',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Stand two steps back, hinge hips back ~25Ã¢â‚¬â€œ30Ã‚Â° with flat spine, keep arms long with a tiny soft elbow lock, and feel lats stretch overhead.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Raise the bar smoothly overhead over 2Ã¢â‚¬â€œ3 seconds until hands reach head height without letting ribs flare upward.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Sweep the bar down in a wide arc straight to your upper thighs using your lats; hold a sharp 1-second contraction while keeping chest proud.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Exhale as bar reaches thighs, inhale smoothly into the overhead stretch.',
      },
    ],
    commonMistakes: ['Bending and extending elbows like a triceps pushdown.', 'Rounding the upper back at the bottom.'],
    safetyCues: ['Keep core braced tightly so lower back never arches during the overhead stretch.'],
    alternatives: [
      { exerciseId: 'life-fitness-lat-pulldown', reason: 'Heavy compound vertical pull on Optima.', weightFactor: 2.8 },
      { exerciseId: 'cable-kneeling-lat-pulldown', reason: 'Kneeling pulldown right on the BH Dual Cables.', weightFactor: 1.2 },
    ],
  },
  {
    id: 'cable-kneeling-lat-pulldown',
    slug: 'cable-kneeling-lat-pulldown',
    name: 'Half-Kneeling Dual-Cable Lat Pulldown',
    stationId: 'bh-dual-cable',
    scope: 'riversails',
    splitTags: ['pull', 'upper'],
    movementPattern: 'Vertical Pull',
    primaryMuscles: ['lats'],
    secondaryMuscles: ['biceps', 'upper_back'],
    difficulty: 'Beginner',
    defaultSets: 3,
    repRange: [10, 14],
    defaultRestSeconds: 75,
    tempo: '2-1-1-1',
    startingWeightKg: 15,
    isPerHand: true,
    posture: 'lat-pulldown',
    hasGeneratedImages: true,
    setup: {
      pulleyLevel: 'BH Dual Columns Level 01 (highest)',
      attachment: 'Pair of Single D-Handles (or Wide Lat Bar clipped to high pulley)',
      notes: 'Kneel on floor mat centered between towers for full natural shoulder-blade motion.',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Kneel tall between the dual high pulleys, grip single D-handles with palms neutral, brace abs, and let shoulders elevate gently into a full lat stretch.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Extend arms smoothly upward over 2Ã¢â‚¬â€œ3 seconds without letting hips drop back onto heels.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Drive elbows smoothly down and slightly inward toward your obliques, rotating palms slightly supinated at the bottom for peak lat shortening.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Exhale at the bottom squeeze, inhale cleanly into the overhead stretch.',
      },
    ],
    commonMistakes: ['Leaning far back and turning the movement into a row.', 'Rushing the top stretch.'],
    safetyCues: ['Great joint-friendly swap whenever the Life Fitness Lat Pulldown is occupied.'],
    alternatives: [
      { exerciseId: 'life-fitness-lat-pulldown', reason: 'Seated thigh-locked heavy lat pulldown.', weightFactor: 3.0 },
      { exerciseId: 'rack-pull-ups', reason: 'Bodyweight vertical pull overhead on the same rack.', weightFactor: 0 },
    ],
  },
  {
    id: 'cable-single-arm-row',
    slug: 'cable-single-arm-row',
    name: 'Single-Arm Cable Lat Row',
    stationId: 'bh-dual-cable',
    scope: 'riversails',
    splitTags: ['pull', 'upper'],
    movementPattern: 'Unilateral Horizontal Pull',
    primaryMuscles: ['lats', 'upper_back'],
    secondaryMuscles: ['biceps', 'rear_delts', 'core'],
    difficulty: 'Beginner',
    defaultSets: 3,
    repRange: [10, 14],
    defaultRestSeconds: 60,
    tempo: '2-1-1-1',
    startingWeightKg: 15,
    isPerHand: true,
    posture: 'seated-row',
    hasGeneratedImages: true,
    setup: {
      pulleyLevel: 'BH Single Column Level 09Ã¢â‚¬â€œ10 (lower-chest / rib height)',
      attachment: 'Single D-Handle',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Stand in a sturdy staggered stance (opposite foot forward), brace abs against rotation, and reach forward with your working arm for a clean lat stretch.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Allow the handle to glide forward smoothly over 2 seconds, letting the scapula protract without twisting your hips.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Drive your elbow tight along your ribcage straight toward your hip, rotating your palm slightly neutral/supinated and holding 1 second.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Exhale on the drive, inhale into the reach; repeat symmetrically on the other arm.',
      },
    ],
    commonMistakes: ['Twisting torso aggressively to yank heavy weight.', 'Pulling elbow too high out to the side.'],
    safetyCues: ['Keep shoulder down away from ear throughout the pull.'],
    alternatives: [
      { exerciseId: 'life-fitness-seated-row', reason: 'Bilateral heavy seated row.', weightFactor: 3.0 },
      { exerciseId: 'db-one-arm-row', reason: 'Free-weight heavy dumbbell row.', weightFactor: 1.3 },
    ],
  },
  {
    id: 'rack-pull-ups',
    slug: 'rack-pull-ups',
    name: 'BH Rack Multi-Grip Pull-Ups',
    stationId: 'bh-rack-bodyweight',
    scope: 'riversails',
    splitTags: ['pull', 'upper', 'full_body'],
    movementPattern: 'Vertical Pull',
    primaryMuscles: ['lats', 'upper_back'],
    secondaryMuscles: ['biceps', 'forearms', 'core'],
    difficulty: 'Advanced',
    defaultSets: 3,
    repRange: [6, 12],
    defaultRestSeconds: 120,
    tempo: '3-1-1-0',
    startingWeightKg: 0,
    isBodyweight: true,
    posture: 'pull-up',
    hasGeneratedImages: true,
    setup: {
      pulleyLevel: 'Integrated top multi-grip pull-up bar on BH Fitness Station (IMG_6032)',
      attachment: 'Wide Pronated, Neutral Parallel, or Underhand Chin-Up handles (log 0 kg or added DB kg)',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Hang smoothly from the multi-grip bar with feet slightly forward in a tight hollow-body brace, glutes engaged, and shoulders active.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Lower slowly over 3 full seconds back to an active dead hang with arms straight so lats achieve maximal loaded stretch.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Initiate by pulling shoulder blades down, then drive elbows sharply toward your ribs until chin clears the bar or upper chest nears the handles.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Exhale strongly through the top pull, inhale cleanly at the bottom before re-initiating without kipping.',
      },
    ],
    commonMistakes: ['Kipping legs violently for momentum.', 'Stopping halfway down instead of hitting full elbow extension.'],
    safetyCues: ['Use neutral parallel handles if pronated wide grip bothers elbows or shoulders.'],
    alternatives: [
      { exerciseId: 'life-fitness-lat-pulldown', reason: 'Scalable vertical pull when fatiguing below 6 reps.', weightFactor: 0 },
      { exerciseId: 'cable-kneeling-lat-pulldown', reason: 'Smooth dual-cable vertical pull.', weightFactor: 0 },
    ],
  },
  {
    id: 'smith-inverted-row',
    slug: 'smith-inverted-row',
    name: 'Smith Machine Inverted Row',
    stationId: 'bh-smith-machine',
    scope: 'riversails',
    splitTags: ['pull', 'upper'],
    movementPattern: 'Horizontal Pull',
    primaryMuscles: ['upper_back', 'lats'],
    secondaryMuscles: ['rear_delts', 'biceps', 'core'],
    difficulty: 'Beginner',
    defaultSets: 3,
    repRange: [10, 15],
    defaultRestSeconds: 75,
    tempo: '2-1-1-1',
    startingWeightKg: 0,
    isBodyweight: true,
    posture: 'seated-row',
    hasGeneratedImages: true,
    setup: {
      pulleyLevel: 'Lock BH Smith Bar firmly at hip/waist height (check hook lock!)',
      notes: 'Bend knees to make easier, extend legs straight or elevate heels on bench to make harder.',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Hang beneath the locked Smith bar with an overhand grip slightly wider than shoulders, squeeze glutes and abs so your body forms a rigid plank.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction: 'Lower smoothly over 2Ã¢â‚¬â€œ3 seconds to straight arms while keeping hips elevated.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Row your chest cleanly up to touch the Smith bar while pinching shoulder blades together; hold 1 second.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Exhale as chest meets bar, inhale on the slow descent.',
      },
    ],
    commonMistakes: ['Letting hips sag toward the floor.', 'Craning chin upward to fake range of motion.'],
    safetyCues: ['Verify the Smith bar hooks are securely engaged in both slots before hanging your weight.'],
    alternatives: [
      { exerciseId: 'life-fitness-seated-row', reason: 'Heavy adjustable horizontal pull.', weightFactor: 0 },
      { exerciseId: 'db-chest-supported-row', reason: 'Free-weight upper-back row.', weightFactor: 0 },
    ],
  },
  {
    id: 'db-rear-delt-fly',
    slug: 'db-rear-delt-fly',
    name: 'Chest-Supported Dumbbell Rear Delt Fly',
    stationId: 'dumbbells-benches',
    scope: 'riversails',
    splitTags: ['pull', 'upper'],
    movementPattern: 'Horizontal Abduction',
    primaryMuscles: ['rear_delts'],
    secondaryMuscles: ['upper_back', 'traps'],
    difficulty: 'Beginner',
    defaultSets: 3,
    repRange: [15, 20],
    defaultRestSeconds: 60,
    tempo: '2-1-1-1',
    startingWeightKg: 5,
    isPerHand: true,
    posture: 'lateral-raise',
    hasGeneratedImages: true,
    setup: {
      benchAngle: '30Ã‚Â° Incline Bench (lying chest-down)',
      attachment: 'Aspire Light Dumbbells (3Ã¢â‚¬â€œ8 kg per hand)',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Lie face-down on the 30Ã‚Â° bench with chest supported, arms hanging straight down, palms facing slightly back, and soft bend in elbows.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Lower bells smoothly over 2 seconds without letting momentum swing them underneath the bench.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Sweep arms wide at a 45Ã¢â‚¬â€œ60Ã‚Â° angle away from your torso (not straight back) until elbows align with shoulders; hold 1 second on rear delts.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Exhale cleanly on the wide sweep, inhale during descent keeping traps relaxed.',
      },
    ],
    commonMistakes: ['Pinching shoulder blades aggressively together so rhomboids/traps steal all the work.'],
    safetyCues: ['Think "push knuckles out to the walls" to isolate posterior delts.'],
    alternatives: [
      { exerciseId: 'cable-face-pull', reason: 'Cable external rotation + rear delt builder.', weightFactor: 2.0 },
    ],
  },
  {
    id: 'cable-biceps-curl',
    slug: 'cable-biceps-curl',
    name: 'Low-Pulley Cable Biceps Curl',
    stationId: 'bh-dual-cable',
    scope: 'riversails',
    splitTags: ['pull', 'upper', 'full_body'],
    movementPattern: 'Elbow Flexion',
    primaryMuscles: ['biceps'],
    secondaryMuscles: ['forearms'],
    difficulty: 'Beginner',
    defaultSets: 3,
    repRange: [10, 15],
    defaultRestSeconds: 60,
    tempo: '3-0-1-1',
    startingWeightKg: 15,
    hasGeneratedImages: true,
    posture: 'biceps-curl',
    setup: {
      pulleyLevel: 'BH Single Column Level 16 (lowest notch)',
      attachment: 'Short Straight/EZ Cable Bar (stored on floor behind BH Rack, IMG_9876)',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Stand tall one step back from the low pulley with an underhand shoulder-width grip, chest lifted, abs braced, and elbows pinned gently at your sides.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Lower the bar under strict 3-second tension all the way to straight arms without letting the weight stack touch down.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Curl the bar smoothly up toward your shoulders while keeping upper arms quiet; squeeze biceps hard for 1 full second at the top.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Exhale through the curl peak, inhale on the slow eccentric stretch.',
      },
    ],
    commonMistakes: ['Swinging hips backward to heave the bar.', 'Letting elbows swing far forward at the top.'],
    safetyCues: ['Use the angled grip section if straight wrists feel tight.'],
    alternatives: [
      { exerciseId: 'db-incline-biceps-curl', reason: 'Long-head stretch-mediated hypertrophy on 45Ã‚Â° incline bench.', weightFactor: 0.6 },
      { exerciseId: 'db-hammer-curl', reason: 'Neutral-grip biceps & brachialis builder with dumbbells.', weightFactor: 0.7 },
      { exerciseId: 'cable-rope-hammer-curl', reason: 'Swap to Triceps Rope on same low pulley for brachialis focus.', weightFactor: 0.9 },
    ],
  },
  {
    id: 'cable-rope-hammer-curl',
    slug: 'cable-rope-hammer-curl',
    name: 'Cable Rope Hammer Curl',
    stationId: 'bh-dual-cable',
    scope: 'riversails',
    splitTags: ['pull', 'upper'],
    movementPattern: 'Neutral Elbow Flexion',
    primaryMuscles: ['biceps', 'forearms'],
    secondaryMuscles: [],
    difficulty: 'Beginner',
    defaultSets: 3,
    repRange: [10, 15],
    defaultRestSeconds: 60,
    tempo: '2-0-1-1',
    startingWeightKg: 12.5,
    posture: 'biceps-curl',
    hasGeneratedImages: true,
    setup: {
      pulleyLevel: 'BH Single Column Level 16 (lowest notch)',
      attachment: 'Double-Ended Triceps Rope (thumbs up neutral grip)',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Hold rope ends with palms facing each other (thumbs up), stand tall one step away from the low pulley, and lock elbows cleanly at your sides.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction: 'Lower smoothly over 2Ã¢â‚¬â€œ3 seconds to full elbow extension while keeping tension on the cable.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Curl thumbs smoothly up toward shoulders, pulling rope ends slightly apart at peak squeeze for 1 second.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Exhale at the top, inhale on the slow return without torso sway.',
      },
    ],
    commonMistakes: ['Swinging shoulders backward.', 'Cutting the bottom stretch short.'],
    safetyCues: ['Zero wrist strain Ã¢â‚¬â€ great alternative when straight-bar curls irritate forearms.'],
    alternatives: [
      { exerciseId: 'db-hammer-curl', reason: 'Free-weight neutral hammer curl.', weightFactor: 0.8 },
      { exerciseId: 'cable-biceps-curl', reason: 'Supinated cable bar curl.', weightFactor: 1.1 },
    ],
  },
  {
    id: 'db-incline-biceps-curl',
    slug: 'db-incline-biceps-curl',
    name: 'Incline Bench Dumbbell Curl',
    stationId: 'dumbbells-benches',
    scope: 'riversails',
    splitTags: ['pull', 'upper'],
    movementPattern: 'Stretched Elbow Flexion',
    primaryMuscles: ['biceps'],
    secondaryMuscles: ['forearms'],
    difficulty: 'Intermediate',
    defaultSets: 3,
    repRange: [10, 14],
    defaultRestSeconds: 60,
    tempo: '3-1-1-1',
    startingWeightKg: 9,
    isPerHand: true,
    hasGeneratedImages: true,
    posture: 'biceps-curl',
    setup: {
      benchAngle: '45Ã‚Â° Incline Adjustable Bench',
      attachment: 'Aspire 6Ã¢â‚¬â€œ10 kg or Gymost 12 kg Dumbbells (per hand)',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Lie back fully against the 45Ã‚Â° incline pad with shoulders pinned down and arms hanging straight vertical behind your torso.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Lower dumbbells slowly over 3 full seconds until elbows straighten completely behind your torso for an intense long-head biceps stretch.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Keep upper arms pointed toward the floor while curling palms upward (supinated) into a tight 1-second peak contraction.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Exhale through the curl, inhale into the stretched hang.',
      },
    ],
    commonMistakes: ['Swinging elbows forward in front of the ribs, losing the incline stretch benefit.', 'Going too heavy.'],
    safetyCues: ['Choose 20% lighter dumbbells than standing curls Ã¢â‚¬â€ strict form yields huge stimulus.'],
    alternatives: [
      { exerciseId: 'cable-biceps-curl', reason: 'Constant tension from low pulley.', weightFactor: 1.6 },
      { exerciseId: 'db-hammer-curl', reason: 'Standing neutral biceps & brachialis curl.', weightFactor: 1.2 },
    ],
  },
  {
    id: 'db-hammer-curl',
    slug: 'db-hammer-curl',
    name: 'Standing Dumbbell Hammer Curl',
    stationId: 'dumbbells-benches',
    scope: 'riversails',
    splitTags: ['pull', 'upper'],
    movementPattern: 'Neutral Elbow Flexion',
    primaryMuscles: ['biceps', 'forearms'],
    secondaryMuscles: [],
    difficulty: 'Beginner',
    defaultSets: 3,
    repRange: [10, 14],
    defaultRestSeconds: 60,
    tempo: '2-0-1-1',
    startingWeightKg: 10,
    isPerHand: true,
    posture: 'biceps-curl',
    hasGeneratedImages: true,
    setup: {
      attachment: 'Aspire 7Ã¢â‚¬â€œ10 kg or Gymost 12Ã¢â‚¬â€œ16 kg Dumbbells (per hand)',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Stand tall with feet hip-width, dumbbells at your sides with thumbs pointing straight forward, abs braced, and elbows pinned to ribs.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction: 'Lower both dumbbells smoothly over 2Ã¢â‚¬â€œ3 seconds to full arm length without swinging.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction: 'Curl thumbs straight toward shoulders keeping wrists completely neutral; pause 1 second at top.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Exhale on the lift, inhale smoothly on the lowering phase.',
      },
    ],
    commonMistakes: ['Swinging lower back to cheat weight up.', 'Curling across the chest instead of straight up.'],
    safetyCues: ['Alternate arms if lower back fatigues at end of Pull day.'],
    alternatives: [
      { exerciseId: 'cable-rope-hammer-curl', reason: 'Constant-tension cable rope hammer curl.', weightFactor: 1.3 },
      { exerciseId: 'db-incline-biceps-curl', reason: 'Supinated long-head stretch curl.', weightFactor: 0.85 },
    ],
  },

  // =========================================================================
  // LEGS & CORE (RIVERSAILS)
  // =========================================================================
  {
    id: 'smith-squat',
    slug: 'smith-squat',
    name: 'Smith Machine Quad-Biased Squat',
    stationId: 'bh-smith-machine',
    scope: 'riversails',
    splitTags: ['legs', 'lower', 'full_body'],
    movementPattern: 'Knee-Dominant Squat',
    primaryMuscles: ['quads', 'glutes'],
    secondaryMuscles: ['hamstrings', 'core'],
    difficulty: 'Intermediate',
    defaultSets: 4,
    repRange: [8, 10],
    defaultRestSeconds: 150,
    tempo: '3-1-1-0',
    startingWeightKg: 55,
    hasGeneratedImages: true,
    posture: 'squat',
    setup: {
      pulleyLevel: 'Bar resting at upper-chest height; orange safety catches set just below parallel squat depth',
      attachment: 'BH Smith Bar (15 kg) + Rubber Olympic Plates',
      notes: 'Place feet 15Ã¢â‚¬â€œ20 cm slightly FORWARD of the bar path to keep torso upright and load quads cleanly.',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Rest the bar snugly across your upper traps (not neck), step feet shoulder-width and ~15 cm slightly ahead of the rail with toes angled 15Ã‚Â° out, and brace a 360Ã‚Â° belly breath.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Unhook the bar and descend slowly over 3 seconds, letting knees track smoothly forward over toes until thighs break parallel with torso upright.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Pause 1 beat at the bottom without bouncing, then drive evenly through midfoot and heels to stand powerfully up to soft knee lockout.',
      },
      {
        phase: 'Breathe & Reset',
        instruction:
          'Inhale deeply and brace abs before descending, exhale forcefully through the top third of the stand-up.',
      },
    ],
    commonMistakes: [
      'Standing directly under the bar like a free barbell squat, causing awkward backward lean.',
      'Letting heels lift off the rubber floor at depth or knees cave inward.',
    ],
    safetyCues: ['Always set the orange safety catches before loading working plates.'],
    alternatives: [
      { exerciseId: 'db-goblet-squat', reason: 'Upright quad squat using a single heavy 20Ã¢â‚¬â€œ30 kg dumbbell.', weightFactor: 0.45 },
      { exerciseId: 'db-bulgarian-split-squat', reason: 'Brutal unilateral quad & glute builder needing only light dumbbells + bench.', weightFactor: 0.25 },
      { exerciseId: 'life-fitness-leg-extension', reason: 'Pure quad isolation if Smith is occupied.', weightFactor: 0.85 },
    ],
  },
  {
    id: 'smith-rdl',
    slug: 'smith-rdl',
    name: 'Smith Machine Romanian Deadlift (RDL)',
    stationId: 'bh-smith-machine',
    scope: 'riversails',
    splitTags: ['legs', 'lower', 'full_body'],
    movementPattern: 'Hip Hinge',
    primaryMuscles: ['hamstrings', 'glutes'],
    secondaryMuscles: ['upper_back', 'core', 'forearms'],
    difficulty: 'Intermediate',
    defaultSets: 4,
    repRange: [8, 12],
    defaultRestSeconds: 120,
    tempo: '3-1-1-0',
    startingWeightKg: 55,
    hasGeneratedImages: true,
    posture: 'hinge-rdl',
    setup: {
      pulleyLevel: 'Start bar at mid-thigh hook height; orange safety stops at mid-shin level',
      attachment: 'BH Smith Bar (15 kg) + Rubber Olympic Plates',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Stand tall with feet hip-width just behind the bar path, grip shoulder-width, pull lats tightly back ("squeeze oranges in armpits"), and unlock knees softly (~15Ã‚Â°).',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Push your hips straight backward over 3 seconds while shaving the bar down along your thighs and shins until hamstrings hit maximal tight stretch (just below knees) with a completely flat spine.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Drive your hips cleanly forward by contracting glutes and hamstrings to stand tall without hyperextending your lower back at lockout.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Inhale and brace core at the top, exhale forcefully as hips lock through at the finish.',
      },
    ],
    commonMistakes: [
      'Rounding the lower back trying to touch the floor past your natural hamstring range.',
      'Bending knees too much and turning the hinge into a squat.',
    ],
    safetyCues: ['Stop lowering the instant your hips stop moving backward Ã¢â‚¬â€ that is your exact hamstring limit.'],
    alternatives: [
      { exerciseId: 'db-rdl', reason: 'Free-weight dumbbell RDL using 16Ã¢â‚¬â€œ30 kg pairs when Smith is busy.', weightFactor: 0.36 },
      { exerciseId: 'life-fitness-leg-curl', reason: 'Seated hamstring isolation with zero spinal loading.', weightFactor: 0.75 },
    ],
  },
  {
    id: 'smith-bulgarian-split-squat',
    slug: 'smith-bulgarian-split-squat',
    name: 'Smith Machine Bulgarian Split Squat',
    stationId: 'bh-smith-machine',
    scope: 'riversails',
    splitTags: ['legs', 'lower'],
    movementPattern: 'Unilateral Squat',
    primaryMuscles: ['quads', 'glutes'],
    secondaryMuscles: ['hamstrings', 'core'],
    difficulty: 'Advanced',
    defaultSets: 3,
    repRange: [8, 12],
    defaultRestSeconds: 90,
    tempo: '3-1-1-0',
    startingWeightKg: 35,
    posture: 'split-squat',
    hasGeneratedImages: true,
    setup: {
      benchAngle: '0Ã‚Â° Flat Adjustable Bench positioned ~75 cm behind Smith bar rail',
      pulleyLevel: 'Orange safety stops set 1 notch below bottom lunge depth',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Place the top of your rear foot lightly on the flat bench behind you, plant your front foot slightly ahead of the bar line, rest bar on upper traps, and brace torso upright or slightly hinged.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Lower slowly over 3 seconds until back knee approaches the rubber floor and front thigh reaches parallel or deeper.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Drive forcefully through your entire front foot (midfoot & heel) back to near-lockout without pushing off your back leg.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Inhale on the drop, exhale through the drive; finish all reps on your weaker leg first.',
      },
    ],
    commonMistakes: ['Standing too close to the bench so the heel lifts off the floor.', 'Twisting hips unevenly.'],
    safetyCues: ['Smith rail stability lets you push unilateral glutes/quads close to failure safely.'],
    alternatives: [
      { exerciseId: 'db-bulgarian-split-squat', reason: 'Free-weight split squat with dumbbells and bench anywhere on floor.', weightFactor: 0.35 },
      { exerciseId: 'db-walking-lunge', reason: 'Dynamic unilateral leg builder.', weightFactor: 0.32 },
    ],
  },
  {
    id: 'life-fitness-leg-extension',
    slug: 'life-fitness-leg-extension',
    name: 'Life Fitness Seated Leg Extension',
    stationId: 'life-fitness-leg-ext-curl',
    scope: 'riversails',
    splitTags: ['legs', 'lower', 'full_body'],
    movementPattern: 'Knee Extension',
    primaryMuscles: ['quads'],
    secondaryMuscles: [],
    difficulty: 'Beginner',
    defaultSets: 3,
    repRange: [12, 15],
    defaultRestSeconds: 75,
    tempo: '2-1-1-1',
    startingWeightKg: 41,
    hasGeneratedImages: true,
    posture: 'leg-extension',
    setup: {
      seatHeight: 'Adjust backrest pin so knees sit flush against seat edge aligned with silver pivot axle',
      pulleyLevel: 'Yellow ROM cam locked down for Leg Extension; lower roller resting just above shoelaces',
      notes: 'Grip side handles tightly to anchor your hips down into the cushion.',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Sit snugly back against the pad with knees aligned directly with the machine pivot, pull yourself downward using the side handles, and dorsiflex toes slightly upward.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Lower the roller slowly over 2Ã¢â‚¬â€œ3 seconds into deep knee flexion without letting the stack slam down.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Extend both knees smoothly to full straightening and hold a fierce 1-second isometric quad squeeze at the top.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Exhale through full extension, inhale smoothly on the slow descent.',
      },
    ],
    commonMistakes: ['Kicking weight up explosively with momentum.', 'Letting hips lift off the seat during heavy reps.'],
    safetyCues: ['Try single-leg extensions at ~45% stack weight if knees ever feel uneven.'],
    alternatives: [
      { exerciseId: 'smith-squat', reason: 'Compound quad builder.', weightFactor: 1.3 },
      { exerciseId: 'db-goblet-squat', reason: 'Heels-elevated quad goblet squat.', weightFactor: 0.55 },
    ],
  },
  {
    id: 'life-fitness-leg-curl',
    slug: 'life-fitness-leg-curl',
    name: 'Life Fitness Seated Leg Curl',
    stationId: 'life-fitness-leg-ext-curl',
    scope: 'riversails',
    splitTags: ['legs', 'lower', 'full_body'],
    movementPattern: 'Knee Flexion',
    primaryMuscles: ['hamstrings'],
    secondaryMuscles: ['calves'],
    difficulty: 'Beginner',
    defaultSets: 3,
    repRange: [10, 15],
    defaultRestSeconds: 75,
    tempo: '3-0-1-1',
    startingWeightKg: 41,
    hasGeneratedImages: true,
    posture: 'leg-curl',
    setup: {
      seatHeight: 'Backrest aligned with pivot; pull yellow pin to raise lever arm forward to extended start',
      pulleyLevel: 'Lock upper thigh pad snugly down over quads; lower pad positioned behind Achilles tendon',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Lock the thigh lap pad tight over your upper legs so hips cannot lift, lean torso very slightly forward for extra hamstring stretch, and grip side handles.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Allow legs to straighten slowly over 3 full seconds until hamstrings feel deeply stretched at near-full knee extension.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Drive heels strongly down and back underneath the seat as far as range allows; pause 1 second at full hamstring contraction.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Exhale on the heel curl, inhale steadily during the 3-second stretch return.',
      },
    ],
    commonMistakes: ['Leaving the thigh lap pad loose so hips pop upward.', 'Pointing toes heavily so calves take over.'],
    safetyCues: ['Seated leg curls train hamstrings at long muscle lengths Ã¢â‚¬â€ clinically superior for hamstring growth.'],
    alternatives: [
      { exerciseId: 'db-rdl', reason: 'Hip-hinge hamstring builder using dumbbells.', weightFactor: 0.45 },
      { exerciseId: 'smith-rdl', reason: 'Heavy Smith hip hinge.', weightFactor: 1.3 },
      { exerciseId: 'stability-ball-leg-curl', reason: 'Bodyweight posterior chain curl on Riversails stability ball.', weightFactor: 0 },
    ],
  },
  {
    id: 'db-goblet-squat',
    slug: 'db-goblet-squat',
    name: 'Dumbbell Goblet Squat (Heels Elevated Option)',
    stationId: 'dumbbells-benches',
    scope: 'riversails',
    splitTags: ['legs', 'lower', 'full_body'],
    movementPattern: 'Knee-Dominant Squat',
    primaryMuscles: ['quads', 'glutes'],
    secondaryMuscles: ['core', 'upper_back'],
    difficulty: 'Beginner',
    defaultSets: 3,
    repRange: [10, 15],
    defaultRestSeconds: 90,
    tempo: '3-1-1-0',
    startingWeightKg: 20,
    posture: 'squat',
    hasGeneratedImages: true,
    setup: {
      attachment: 'Single Heavy Gymost Dumbbell (16Ã¢â‚¬â€œ30 kg) cupped vertically under top bell',
      notes: 'Optional: elevate heels on two 2.5 kg plates from the BH rack for deeper quad knee travel.',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Cup one heavy dumbbell vertically against your sternum with elbows tucked down, feet shoulder-width, toes turned slightly out, and abs braced tight.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Sit smoothly straight down between your knees over 3 seconds until elbows brush inside your thighs at full squat depth.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Pause 1 beat in the hole without losing torso posture, then drive smoothly upward through whole foot to full standing.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Inhale at top, brace down, exhale through the ascent.',
      },
    ],
    commonMistakes: ['Letting elbows flare out so dumbbell pulls chest forward.', 'Knees collapsing inward.'],
    safetyCues: ['Excellent Smith-free quad builder when the BH rack is busy.'],
    alternatives: [
      { exerciseId: 'smith-squat', reason: 'Heavier progressive overload beyond 30 kg max dumbbell.', weightFactor: 2.3 },
      { exerciseId: 'db-bulgarian-split-squat', reason: 'Doubles per-leg stimulus with moderate dumbbells.', weightFactor: 0.6 },
    ],
  },
  {
    id: 'db-rdl',
    slug: 'db-rdl',
    name: 'Dumbbell Romanian Deadlift (RDL)',
    stationId: 'dumbbells-benches',
    scope: 'riversails',
    splitTags: ['legs', 'lower', 'full_body'],
    movementPattern: 'Hip Hinge',
    primaryMuscles: ['hamstrings', 'glutes'],
    secondaryMuscles: ['upper_back', 'core', 'forearms'],
    difficulty: 'Intermediate',
    defaultSets: 3,
    repRange: [10, 12],
    defaultRestSeconds: 90,
    tempo: '3-1-1-0',
    startingWeightKg: 18,
    isPerHand: true,
    posture: 'hinge-rdl',
    hasGeneratedImages: true,
    setup: {
      attachment: 'Matched Gymost Dumbbells (14Ã¢â‚¬â€œ30 kg per hand)',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Hold dumbbells smoothly along the front/outer edge of thighs, retract shoulder blades slightly, unlock knees ~15Ã‚Â°, and brace your midsection.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Push hips straight behind you over 3 seconds, keeping dumbbells skimming close along thighs and shins until hamstrings reach peak stretch just below knees.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Drive hips cleanly forward by firing glutes and hamstrings, finishing tall with ribcage stacked over pelvis.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Inhale and brace before each hinge, exhale powerfully during the hip lock-through.',
      },
    ],
    commonMistakes: ['Letting dumbbells drift forward away from shins, overloading the lower back.', 'Rounding the thoracic/lumbar spine.'],
    safetyCues: ['Think "close a car door behind you with your glutes".'],
    alternatives: [
      { exerciseId: 'smith-rdl', reason: 'Heavier guided hip hinge beyond 30 kg DB ceiling.', weightFactor: 2.7 },
      { exerciseId: 'life-fitness-leg-curl', reason: 'Direct hamstring isolation.', weightFactor: 2.1 },
    ],
  },
  {
    id: 'db-bulgarian-split-squat',
    slug: 'db-bulgarian-split-squat',
    name: 'Dumbbell Bulgarian Split Squat',
    stationId: 'dumbbells-benches',
    scope: 'riversails',
    splitTags: ['legs', 'lower'],
    movementPattern: 'Unilateral Squat',
    primaryMuscles: ['quads', 'glutes'],
    secondaryMuscles: ['hamstrings', 'core'],
    difficulty: 'Intermediate',
    defaultSets: 3,
    repRange: [8, 12],
    defaultRestSeconds: 90,
    tempo: '3-1-1-0',
    startingWeightKg: 12,
    isPerHand: true,
    posture: 'split-squat',
    hasGeneratedImages: true,
    setup: {
      benchAngle: '0Ã‚Â° Flat Adjustable Bench behind you (top of rear foot resting on pad)',
      attachment: 'Matched Dumbbells (8Ã¢â‚¬â€œ20 kg per hand) or single contralateral DB',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Take ~2.5 foot-lengths forward from the flat bench, hook rear shoelaces softly on pad, hold dumbbells at your sides, and hinge torso forward ~10Ã‚Â° for glutes (or stay tall for quads).',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Descend smoothly over 3 seconds lowering back knee toward floor until front thigh hits parallel or deeper.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Push forcefully through your front midfoot and heel straight up without locking out harshly; keep 85% weight on the front leg.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Inhale on descent, exhale through the drive; rest 30s between legs if heart rate spikes.',
      },
    ],
    commonMistakes: ['Narrow tightrope stance causing constant wobbling Ã¢â‚¬â€ keep feet hip-width apart laterally.'],
    safetyCues: ['You can hold a single dumbbell in the opposite hand and lightly steady your free hand on the rack if balancing is tough.'],
    alternatives: [
      { exerciseId: 'smith-bulgarian-split-squat', reason: 'Zero balance limitation on BH Smith rails.', weightFactor: 2.6 },
      { exerciseId: 'db-walking-lunge', reason: 'Continuous stride lunge alternative.', weightFactor: 0.9 },
    ],
  },
  {
    id: 'db-walking-lunge',
    slug: 'db-walking-lunge',
    name: 'Dumbbell Reverse / Walking Lunge',
    stationId: 'dumbbells-benches',
    scope: 'riversails',
    splitTags: ['legs', 'lower', 'full_body'],
    movementPattern: 'Unilateral Lunge',
    primaryMuscles: ['quads', 'glutes'],
    secondaryMuscles: ['hamstrings', 'calves', 'core'],
    difficulty: 'Beginner',
    defaultSets: 3,
    repRange: [10, 14],
    defaultRestSeconds: 75,
    tempo: '2-0-1-0',
    startingWeightKg: 12,
    isPerHand: true,
    posture: 'split-squat',
    hasGeneratedImages: true,
    setup: {
      attachment: 'Matched Dumbbells (10Ã¢â‚¬â€œ20 kg per hand)',
      notes: 'Use stationary alternating reverse lunges in front of the mirror if condo gym floor is busy.',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Stand tall holding dumbbells cleanly at your sides with shoulders packed back and abs braced.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Step smoothly backward (or forward) into a controlled stride, lowering back knee gently within 2 cm of the floor while front knee tracks over midfoot.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Drive powerfully through your front foot to stand cleanly back to neutral stance without slamming your trailing foot.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Inhale as you step and drop, exhale forcefully as you drive upright.',
      },
    ],
    commonMistakes: ['Banging back kneecap onto the floor.', 'Taking too short a stride causing knee heel-lift.'],
    safetyCues: ['Reverse lunges are friendlier on patellar tendons than forward lunges.'],
    alternatives: [
      { exerciseId: 'db-bulgarian-split-squat', reason: 'Higher stability and deeper range of motion.', weightFactor: 1.0 },
      { exerciseId: 'smith-squat', reason: 'Bilateral heavy quad & glute compound.', weightFactor: 4.0 },
    ],
  },
  {
    id: 'smith-calf-raise',
    slug: 'smith-calf-raise',
    name: 'Smith Machine Deficit Standing Calf Raise',
    stationId: 'bh-smith-machine',
    scope: 'riversails',
    splitTags: ['legs', 'lower'],
    movementPattern: 'Ankle Plantarflexion',
    primaryMuscles: ['calves'],
    secondaryMuscles: [],
    difficulty: 'Beginner',
    defaultSets: 4,
    repRange: [12, 16],
    defaultRestSeconds: 60,
    tempo: '3-2-1-1',
    startingWeightKg: 55,
    posture: 'calf-raise',
    hasGeneratedImages: true,
    setup: {
      pulleyLevel: 'Place two 20 kg rubber Olympic plates flat under the Smith rail to stand on for a deep heel deficit',
      attachment: 'BH Smith Bar (15 kg) + Plates',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Rest Smith bar on upper traps, stand with the balls of both feet planted securely on the edge of the flat plates, and keep knees straight (softly unlocked).',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Lower heels slowly over 3 seconds all the way down into a deep Achilles/gastrocnemius stretch, pausing a full 2 seconds at the bottom to kill elastic bounce.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Press smoothly up through the big-toe mound as high as possible; squeeze calves hard for 1 full second at peak plantarflexion.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Exhale at the top squeeze, inhale slowly into the 2-second bottom stretch.',
      },
    ],
    commonMistakes: ['Bouncing rapidly out of the bottom using Achilles tendon elasticity instead of calf muscle.', 'Rolling onto outer pinky toes.'],
    safetyCues: ['The 2-second stretched pause transforms calf hypertrophy Ã¢â‚¬â€ resist rushing reps.'],
    alternatives: [
      { exerciseId: 'db-single-leg-calf-raise', reason: 'Unilateral deficit calf raise using one dumbbell & plate.', weightFactor: 0.25 },
    ],
  },
  {
    id: 'db-single-leg-calf-raise',
    slug: 'db-single-leg-calf-raise',
    name: 'Single-Leg Dumbbell Deficit Calf Raise',
    stationId: 'dumbbells-benches',
    scope: 'riversails',
    splitTags: ['legs', 'lower'],
    movementPattern: 'Ankle Plantarflexion',
    primaryMuscles: ['calves'],
    secondaryMuscles: [],
    difficulty: 'Beginner',
    defaultSets: 3,
    repRange: [12, 16],
    defaultRestSeconds: 45,
    tempo: '3-2-1-1',
    startingWeightKg: 14,
    isPerHand: true,
    posture: 'calf-raise',
    hasGeneratedImages: true,
    setup: {
      attachment: 'Single Dumbbell (10Ã¢â‚¬â€œ25 kg) in same-side hand; free hand braced lightly on rack/wall',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Stand on one forefoot on a raised weight plate edge, hold dumbbell in same-side hand, and steady your balance lightly with the opposite hand.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction: 'Drop your heel slowly over 3 seconds into a deep stretched pause for 2 seconds.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction: 'Drive smoothly onto tiptoe over big-toe ball and squeeze calf tightly for 1 second.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Exhale on peak rise, inhale during descent; switch legs immediately with minimal rest.',
      },
    ],
    commonMistakes: ['Bending the knee to cheat reps.', 'Skipping the bottom pause.'],
    safetyCues: ['Easy zero-machine setup whenever Smith is busy.'],
    alternatives: [
      { exerciseId: 'smith-calf-raise', reason: 'Heavy bilateral Smith calf raise.', weightFactor: 3.5 },
    ],
  },
  {
    id: 'cable-glute-kickback',
    slug: 'cable-glute-kickback',
    name: 'Cable Ankle-Strap Glute Kickback',
    stationId: 'bh-dual-cable',
    scope: 'riversails',
    splitTags: ['legs', 'lower'],
    movementPattern: 'Hip Extension',
    primaryMuscles: ['glutes'],
    secondaryMuscles: ['hamstrings', 'core'],
    difficulty: 'Beginner',
    defaultSets: 3,
    repRange: [12, 16],
    defaultRestSeconds: 45,
    tempo: '2-0-1-1',
    startingWeightKg: 10,
    posture: 'hinge-rdl',
    hasGeneratedImages: true,
    setup: {
      pulleyLevel: 'BH Single Column Level 16 (lowest notch)',
      attachment: 'Black Ankle Strap (verified hanging on far-right hook of BH rear rack, IMG_9876)',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Strap cuff snugly above ankle, face the cable column holding the upright with both hands, hinge torso forward ~25Ã‚Â°, and brace abs tight.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction: 'Allow working leg to glide smoothly forward until foot passes just beside your stance leg.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Drive your heel backward and slightly outward (~15Ã‚Â°) by firing your glute; pause 1 second at full hip extension without arching your lower back.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Exhale at peak glute squeeze, inhale smoothly on the return; switch legs.',
      },
    ],
    commonMistakes: ['Hyperextending the lower back to swing leg higher.', 'Swinging with momentum.'],
    safetyCues: ['Keep pelvis completely square to the cable frame.'],
    alternatives: [
      { exerciseId: 'smith-rdl', reason: 'Heavy compound glute/hamstring builder.', weightFactor: 5.0 },
      { exerciseId: 'db-bulgarian-split-squat', reason: 'High-tension unilateral glute bias.', weightFactor: 1.2 },
    ],
  },
  {
    id: 'cable-pallof-press',
    slug: 'cable-pallof-press',
    name: 'Cable Anti-Rotation Pallof Press',
    stationId: 'bh-dual-cable',
    scope: 'riversails',
    splitTags: ['legs', 'lower', 'full_body', 'pull'],
    movementPattern: 'Anti-Rotation Core',
    primaryMuscles: ['core'],
    secondaryMuscles: ['glutes'],
    difficulty: 'Beginner',
    defaultSets: 3,
    repRange: [12, 15],
    defaultRestSeconds: 45,
    tempo: '2-2-1-0',
    startingWeightKg: 10,
    posture: 'core-cable',
    hasGeneratedImages: true,
    setup: {
      pulleyLevel: 'BH Single Column Level 09 (mid-sternum height)',
      attachment: 'Single D-Handle held interlocked with both hands',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Stand sideways 2 steps out from the pulley in an athletic half-squat stance, interlock both hands on the D-handle at mid-chest, and brace abs & glutes rigidly.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction: 'Draw hands smoothly back to your sternum under complete anti-rotation control.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Press both hands straight forward until arms lock out cleanly in front of your chest, resisting any cable twist for a solid 2-second hold.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Exhale forcefully during the 2-second straight-arm hold, inhale on return; repeat facing opposite direction.',
      },
    ],
    commonMistakes: ['Letting hips or shoulders twist toward the cable tower.', 'Standing too close with slack cable.'],
    safetyCues: ['Bulletproofs spine stability for heavy squats and RDLs.'],
    alternatives: [
      { exerciseId: 'stability-ball-pike', reason: 'Dynamic core anti-extension using Riversails stability ball.', weightFactor: 0 },
      { exerciseId: 'cable-kneeling-crunch', reason: 'Loaded spinal-flexion ab builder on BH High Pulley.', weightFactor: 1.8 },
    ],
  },
  {
    id: 'cable-kneeling-crunch',
    slug: 'cable-kneeling-crunch',
    name: 'Kneeling Cable Rope Ab Crunch',
    stationId: 'bh-dual-cable',
    scope: 'riversails',
    splitTags: ['push', 'legs', 'lower', 'full_body'],
    movementPattern: 'Loaded Spinal Flexion',
    primaryMuscles: ['core'],
    secondaryMuscles: [],
    difficulty: 'Intermediate',
    defaultSets: 3,
    repRange: [12, 18],
    defaultRestSeconds: 60,
    tempo: '2-0-1-1',
    startingWeightKg: 20,
    hasGeneratedImages: true,
    posture: 'core-cable',
    setup: {
      pulleyLevel: 'BH High Pulley Level 01',
      attachment: 'Double-Ended Triceps Rope + Yoga Mat under knees',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Kneel on a floor mat 1 step away from the high pulley, anchor rope handles snugly beside your temples/neck, and lock your hips stacked over knees.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Uncurl your spine smoothly upward over 2 seconds until abs feel lengthened without sitting hips back onto heels.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Curl your ribcage downward toward your pelvis (rounding thoracic & lumbar spine intentionally) until elbows draw toward mid-thighs; squeeze abs 1 full second.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Exhale ALL air out at the bottom crunch to maximize rectus abdominis contraction; inhale cleanly on the rise.',
      },
    ],
    commonMistakes: ['Bowing forward at the hips with a flat back (works hip flexors, not abs).', 'Pulling down with arms.'],
    safetyCues: ['Hips stay completely frozen in space Ã¢â‚¬â€ only the spine flexes and extends.'],
    alternatives: [
      { exerciseId: 'cable-pallof-press', reason: 'Spine-neutral anti-rotation core work.', weightFactor: 0.5 },
      { exerciseId: 'stability-ball-pike', reason: 'Bodyweight stability ball ab burner.', weightFactor: 0 },
    ],
  },
  {
    id: 'stability-ball-pike',
    slug: 'stability-ball-pike',
    name: 'Stability Ball Plank-to-Pike',
    stationId: 'dumbbells-benches',
    scope: 'riversails',
    splitTags: ['legs', 'lower', 'full_body'],
    movementPattern: 'Core Anti-Extension & Flexion',
    primaryMuscles: ['core'],
    secondaryMuscles: ['front_delts'],
    difficulty: 'Intermediate',
    defaultSets: 3,
    repRange: [10, 15],
    defaultRestSeconds: 60,
    tempo: '2-0-1-1',
    startingWeightKg: 0,
    isBodyweight: true,
    posture: 'core-cable',
    hasGeneratedImages: true,
    setup: {
      attachment: '65 cm Purple or 75 cm Bronze Stability Ball (by pool window pillar, IMG_6024)',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Place hands directly beneath shoulders on the rubber floor with shins/insteps balanced atop the stability ball in a rigid high plank.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction: 'Roll the ball slowly back out into a flat plank without letting lower back sag.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Fire lower abs to lift hips straight upward toward the ceiling with straight legs, rolling the ball forward onto your toes; hold 1 second.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Exhale as hips pike upward, inhale smoothly back to tight plank.',
      },
    ],
    commonMistakes: ['Dropping lumbar spine into extension at the flat plank return.'],
    safetyCues: ['Bend knees into a Stability Ball Knee Tuck if straight-leg pikes feel too intense.'],
    alternatives: [
      { exerciseId: 'cable-kneeling-crunch', reason: 'Progressively overloadable cable abs.', weightFactor: 0 },
      { exerciseId: 'cable-pallof-press', reason: 'Standing anti-rotation core control.', weightFactor: 0 },
    ],
  },
  {
    id: 'stability-ball-leg-curl',
    slug: 'stability-ball-leg-curl',
    name: 'Stability Ball Hamstring Bridge Curl',
    stationId: 'dumbbells-benches',
    scope: 'riversails',
    splitTags: ['legs', 'lower'],
    movementPattern: 'Knee Flexion + Hip Extension',
    primaryMuscles: ['hamstrings', 'glutes'],
    secondaryMuscles: ['core'],
    difficulty: 'Beginner',
    defaultSets: 3,
    repRange: [12, 18],
    defaultRestSeconds: 60,
    tempo: '2-0-1-1',
    startingWeightKg: 0,
    isBodyweight: true,
    posture: 'leg-curl',
    hasGeneratedImages: true,
    setup: {
      attachment: 'Stability Ball + Floor Yoga Mat (IMG_6024 & IMG_9876)',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Lie supine on a yoga mat with calves/heels resting atop the stability ball, arms out at 45Ã‚Â° for balance, and bridge hips up into a straight shoulder-to-heel line.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction: 'Extend legs smoothly back out over 2Ã¢â‚¬â€œ3 seconds while keeping glutes lifted high off the mat.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Dig heels into the ball and curl it crisply toward your glutes while elevating hips even higher; squeeze hamstrings hard for 1 second.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Exhale on the curl-in, inhale on the slow extension.',
      },
    ],
    commonMistakes: ['Dropping hips to the floor while curling the ball in.'],
    safetyCues: ['Zero-wait hamstring swap if Life Fitness Leg Curl is occupied.'],
    alternatives: [
      { exerciseId: 'life-fitness-leg-curl', reason: 'Heavy selectorized seated leg curl.', weightFactor: 0 },
      { exerciseId: 'db-rdl', reason: 'Weighted hip hinge for posterior chain.', weightFactor: 0 },
    ],
  },

  // =========================================================================
  // CARDIO & MOBILITY ZONE (RIVERSAILS)
  // =========================================================================
  {
    id: 'incline-treadmill-walk',
    slug: 'incline-treadmill-walk',
    name: 'Gymost Incline Treadmill Zone-2 Walk',
    stationId: 'cardio-mobility',
    scope: 'riversails',
    splitTags: ['push', 'pull', 'legs', 'full_body'],
    movementPattern: 'Zone 2 Aerobic Conditioning',
    primaryMuscles: ['cardio', 'glutes'],
    secondaryMuscles: ['calves', 'hamstrings'],
    difficulty: 'Beginner',
    defaultSets: 1,
    repRange: [15, 25],
    defaultRestSeconds: 0,
    tempo: 'Steady 10Ã¢â‚¬â€œ12% incline',
    startingWeightKg: 10,
    isCardio: true,
    posture: 'cardio-stride',
    hasGeneratedImages: true,
    setup: {
      notes: 'Any of the 5x Gymost Commercial Treadmills facing the pool (IMG_6023). Log Incline % in kg field & Minutes in reps.',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Set incline to 10Ã¢â‚¬â€œ12% and walking speed to 4.8Ã¢â‚¬â€œ5.5 km/h; stand completely tall with arms swinging naturally Ã¢â‚¬â€ do NOT hang on the front handrails.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction: 'Land cleanly midfoot on every stride with rhythmic cadence and relaxed shoulders.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction: 'Push off firmly through heel and glutes to hold heart rate steadily in Zone 2 (125Ã¢â‚¬â€œ142 bpm).',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Maintain nasal or conversational breathing; finish with a 2-minute 0% flat cooldown.',
      },
    ],
    commonMistakes: ['Holding onto the rails and leaning back, which cancels out the incline benefit by ~40%.'],
    safetyCues: ['Clip safety lanyard if running HIIT intervals.'],
    alternatives: [
      { exerciseId: 'gymost-stepmill-climb', reason: 'Higher glute & cardio density on Gymost Stair Climber.', weightFactor: 0.7 },
      { exerciseId: 'ultra-rower-intervals', reason: 'Full-body non-impact aerobic work on Ultra Rower.', weightFactor: 0.8 },
    ],
  },
  {
    id: 'gymost-stepmill-climb',
    slug: 'gymost-stepmill-climb',
    name: 'Gymost Stair Climber / Stepmill Conditioning',
    stationId: 'cardio-mobility',
    scope: 'riversails',
    splitTags: ['legs', 'lower', 'full_body'],
    movementPattern: 'Vertical Climb Conditioning',
    primaryMuscles: ['cardio', 'glutes'],
    secondaryMuscles: ['quads', 'calves'],
    difficulty: 'Intermediate',
    defaultSets: 1,
    repRange: [10, 20],
    defaultRestSeconds: 0,
    tempo: 'Steady Level 6Ã¢â‚¬â€œ9',
    startingWeightKg: 7,
    isCardio: true,
    posture: 'cardio-stride',
    hasGeneratedImages: true,
    setup: {
      notes: 'Gymost LED Stair Climber beside the Upright Bike (IMG_6026). Log Level in kg field & Minutes in reps.',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Step onto the revolving stairs, start at Level 5Ã¢â‚¬â€œ8, keep chest proud with only fingertip touch on rails for balance.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction: 'Plant your ENTIRE foot flat on each step rather than tiptoeing to engage glutes fully.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction: 'Drive upright steadily through your heel on every step with smooth, controlled rhythm.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Keep rhythmic breathing; slow to Level 3 for the final 2 minutes to bring heart rate down.',
      },
    ],
    commonMistakes: ['Drapping elbows across the top console, removing bodyweight from legs.'],
    safetyCues: ['Wait for the steps to come to a complete stop before stepping off backward.'],
    alternatives: [
      { exerciseId: 'incline-treadmill-walk', reason: 'Lower-impact incline walk if Stepmill is taken.', weightFactor: 1.3 },
      { exerciseId: 'ultra-rower-intervals', reason: 'Upper + lower body conditioning on Ultra Rower.', weightFactor: 1.0 },
    ],
  },
  {
    id: 'ultra-rower-intervals',
    slug: 'ultra-rower-intervals',
    name: 'HSR Ultra Foldable Rower Intervals',
    stationId: 'cardio-mobility',
    scope: 'riversails',
    splitTags: ['pull', 'full_body'],
    movementPattern: 'Full-Body Conditioning',
    primaryMuscles: ['cardio', 'upper_back'],
    secondaryMuscles: ['quads', 'lats', 'core'],
    difficulty: 'Intermediate',
    defaultSets: 1,
    repRange: [10, 15],
    defaultRestSeconds: 0,
    tempo: 'Legs Ã¢â€ â€™ Hips Ã¢â€ â€™ Arms',
    startingWeightKg: 6,
    isCardio: true,
    posture: 'seated-row',
    hasGeneratedImages: true,
    setup: {
      notes: 'Unfold the silver HSR Ultra Rower from vertical storage lock (IMG_6027 / IMG_9963). Strap feet snugly.',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Strap feet securely with strap across ball of foot, slide forward to catch position with shins vertical, arms straight, and back tall.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Recover cleanly in reverse order: extend Arms first Ã¢â€ â€™ hinge Hips forward Ã¢â€ â€™ bend Knees to glide back smoothly.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Push forcefully with Legs first (60% power), lean back slightly from Hips, then pull handle crisply to lower ribs with Arms.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Exhale through the pull finish, inhale smoothly during the unhurried recovery slide.',
      },
    ],
    commonMistakes: ['Bending knees too early on the return so handle has to hop over them.', 'Pulling with arms before legs extend.'],
    safetyCues: ['Re-fold the track upright and lock the safety pin when done to keep walkway clear.'],
    alternatives: [
      { exerciseId: 'incline-treadmill-walk', reason: 'Easy Zone-2 cardio alternative.', weightFactor: 1.5 },
    ],
  },
  {
    id: 'landmine-tbar-row',
    slug: 'landmine-tbar-row',
    name: 'BH Rack Landmine T-Bar Row',
    stationId: 'bh-rack-bodyweight',
    scope: 'riversails',
    splitTags: ['pull', 'upper'],
    movementPattern: 'Heavy Horizontal Pull',
    primaryMuscles: ['upper_back', 'lats'],
    secondaryMuscles: ['rear_delts', 'biceps', 'traps', 'core'],
    difficulty: 'Intermediate',
    defaultSets: 4,
    repRange: [8, 12],
    defaultRestSeconds: 90,
    tempo: '2-1-1-1',
    startingWeightKg: 25,
    posture: 'seated-row',
    hasGeneratedImages: true,
    setup: {
      attachment: 'BH Rack Landmine Pivot + T-Bar V-Handle (stored behind rack in IMG_9876) + 10 kg plates for max ROM',
      notes: 'Use 10 kg plates instead of 20 kg plates so the bar reaches higher toward your chest.',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Straddle the loaded landmine sleeve with feet slightly wider than hip-width, hinge torso to ~45Ã‚Â° with flat spine, lock lats, and grip the neutral V-handle.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Lower the weight under 2Ã¢â‚¬â€œ3 second control until arms straighten fully and shoulder blades wrap forward without rounding the lower back.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Drive elbows cleanly back past your ribcage, pulling the handle into your lower sternum and squeezing mid-back hard for 1 full second.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Exhale through the pull squeeze, inhale cleanly during the stretched descent.',
      },
    ],
    commonMistakes: ['Standing almost upright and turning the row into a shrug.', 'Rounding the lumbar spine.'],
    safetyCues: ['Brace glutes and abs continuously to stabilize your lower back.'],
    alternatives: [
      { exerciseId: 'life-fitness-seated-row', reason: 'Selectorized seated row with zero lower-back fatigue.', weightFactor: 1.8 },
      { exerciseId: 'db-chest-supported-row', reason: 'Chest-supported bench row for strict mid-back isolation.', weightFactor: 0.65 },
    ],
  },
  {
    id: 'gymost-elliptical-zone2',
    slug: 'gymost-elliptical-zone2',
    name: 'Gymost Commercial Elliptical Cross-Trainer',
    stationId: 'cardio-mobility',
    scope: 'riversails',
    splitTags: ['push', 'pull', 'legs', 'full_body'],
    movementPattern: 'Low-Impact Full-Body Cardio',
    primaryMuscles: ['cardio', 'quads'],
    secondaryMuscles: ['glutes', 'hamstrings', 'upper_back'],
    difficulty: 'Beginner',
    defaultSets: 1,
    repRange: [15, 25],
    defaultRestSeconds: 0,
    tempo: 'Steady Level 8Ã¢â‚¬â€œ12',
    startingWeightKg: 8,
    isCardio: true,
    posture: 'cardio-stride',
    hasGeneratedImages: true,
    setup: {
      notes: '2x Gymost Elliptical Cross-Trainers beside the Recumbent Bike (IMG_6029, IMG_6035). Log Resistance Level in kg & Minutes in reps.',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Step securely onto the lower pedal first, plant feet flat on oversized footplates, stand tall, and actively grip the moving upper-body arms.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction: 'Keep heels grounded through the full elliptical sweep rather than bouncing on your toes.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction: 'Push and pull rhythmically with upper-body levers while driving through glutes and quads at 60Ã¢â‚¬â€œ70 RPM.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Keep shoulders relaxed and breathing steady; ideal zero-impact cardio on sore leg days.',
      },
    ],
    commonMistakes: ['Setting resistance too low so flywheel momentum spins your legs passively.'],
    safetyCues: ['Wait for pedals to stop completely before stepping off.'],
    alternatives: [
      { exerciseId: 'incline-treadmill-walk', reason: 'Motorized incline walking.', weightFactor: 1.2 },
      { exerciseId: 'gymost-upright-recumbent-bike', reason: 'Seated cycling alternative.', weightFactor: 1.0 },
    ],
  },
  {
    id: 'gymost-upright-recumbent-bike',
    slug: 'gymost-upright-recumbent-bike',
    name: 'Gymost Upright / Recumbent Bike Flush',
    stationId: 'cardio-mobility',
    scope: 'riversails',
    splitTags: ['legs', 'lower', 'full_body'],
    movementPattern: 'Low-Impact Cycling Flush',
    primaryMuscles: ['cardio', 'quads'],
    secondaryMuscles: ['hamstrings', 'calves'],
    difficulty: 'Beginner',
    defaultSets: 1,
    repRange: [12, 20],
    defaultRestSeconds: 0,
    tempo: '80Ã¢â‚¬â€œ90 RPM Zone 2',
    startingWeightKg: 8,
    isCardio: true,
    posture: 'cardio-stride',
    hasGeneratedImages: true,
    setup: {
      seatHeight: 'Set seat so knee retains a slight 15Ã‚Â° soft bend at the bottom of the pedal stroke',
      notes: 'Upright Bike (IMG_6025) or Recumbent Bike with red lever backrest (IMG_6028, IMG_6498).',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Adjust seat height/distance cleanly, strap feet over pedal cages, and maintain neutral posture without slumping over the handlebars.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction: 'Keep pedal strokes smooth and circular without rocking hips side to side.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction: 'Hold steady 80Ã¢â‚¬â€œ90 RPM cadence at moderate resistance to flush leg-day lactate and boost blood flow.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Drop resistance for final 2 minutes to bring heart rate cleanly under 110 bpm.',
      },
    ],
    commonMistakes: ['Seat set too low causing front-knee compression on every stroke.'],
    safetyCues: ['Recumbent bike is ideal if lower back feels fatigued after heavy RDLs.'],
    alternatives: [
      { exerciseId: 'gymost-elliptical-zone2', reason: 'Standing low-impact cardio.', weightFactor: 1.0 },
      { exerciseId: 'incline-treadmill-walk', reason: 'Incline walk conditioning.', weightFactor: 1.2 },
    ],
  },
  {
    id: 'impulse-stretch-trainer',
    slug: 'impulse-stretch-trainer',
    name: 'Impulse IT7004 Assisted Stretch Circuit',
    stationId: 'cardio-mobility',
    scope: 'riversails',
    splitTags: ['push', 'pull', 'legs', 'upper', 'lower', 'full_body'],
    movementPattern: 'Assisted Mobility & Decompression',
    primaryMuscles: ['hamstrings', 'glutes'],
    secondaryMuscles: ['lats', 'upper_back', 'quads'],
    difficulty: 'Beginner',
    defaultSets: 1,
    repRange: [5, 8],
    defaultRestSeconds: 0,
    tempo: 'Hold 30Ã¢â‚¬â€œ45s per stretch',
    startingWeightKg: 0,
    isBodyweight: true,
    isCardio: true,
    posture: 'seated-row',
    hasGeneratedImages: true,
    setup: {
      notes: 'Impulse IT7004 Stretch Trainer by the pool window pillar next to the stability balls (IMG_6024). Follow the 7-position placard on the upright.',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Sit snugly on the grey rocking seat, brace feet on the lower pedals or tuck shins under thigh rollers, and take a relaxed grip on the multi-position front handlebar.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Lean smoothly backward letting the rocking seat pivot gently under your bodyweight to decompress lats, thoracic spine, glutes (figure-4), and hamstrings.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Hold each gentle stretch position for 30Ã¢â‚¬â€œ45 seconds at 6/10 stretch tension without forcing or bouncing into pain.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Take slow 4-second nasal inhales and 6-second exhales to down-regulate your nervous system and accelerate 72-hour recovery.',
      },
    ],
    commonMistakes: ['Jerking rapidly into end-range stretch.', 'Holding breath instead of relaxing into long exhales.'],
    safetyCues: ['Use the upper back & glute figure-4 positions after every Push/Pull/Legs session.'],
    alternatives: [
      { exerciseId: 'incline-treadmill-walk', reason: 'Light 5-min cooldown walk.', weightFactor: 0 },
    ],
  },

  // =========================================================================
  // EXTERNAL / FULL GYM MODE EXERCISES
  // =========================================================================
  {
    id: 'ext-barbell-back-squat',
    slug: 'ext-barbell-back-squat',
    name: 'Barbell Back Squat (Power Rack)',
    stationId: 'ext-barbell-rack',
    scope: 'external',
    splitTags: ['legs', 'lower', 'full_body'],
    movementPattern: 'Free-Weight Squat',
    primaryMuscles: ['quads', 'glutes'],
    secondaryMuscles: ['hamstrings', 'core', 'upper_back'],
    difficulty: 'Advanced',
    defaultSets: 4,
    repRange: [5, 8],
    defaultRestSeconds: 180,
    tempo: '3-0-1-0',
    startingWeightKg: 80,
    posture: 'squat',
    hasGeneratedImages: true,
    setup: {
      pulleyLevel: 'J-cups at mid-sternum height; safety spotter bars just below parallel squat depth',
      attachment: '20 kg Olympic Barbell + Plates + Collars',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Wedge bar securely across upper traps, grip narrow enough to lock upper back tight, unrack cleanly with 2 small steps back, and take a 360Ã‚Â° diaphragmatic brace.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Break knees and hips together over 3 seconds, keeping midfoot balance and neutral spine until hip crease passes below top of knee.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Drive chest and hips up together explosively through midfoot to strong standing lockout.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Hold intra-abdominal pressure past the sticking point, exhale near top, and re-brace cleanly before each rep.',
      },
    ],
    commonMistakes: ['Hips shooting up faster than chest ("good morning squat").', 'Knees caving inward.'],
    safetyCues: ['Always verify rack safety arms are set before loading heavy sets.'],
    alternatives: [
      { exerciseId: 'ext-45-leg-press', reason: 'High-volume quad/glute overload with zero spinal fatigue.', weightFactor: 1.8 },
      { exerciseId: 'smith-squat', reason: 'Riversails Condo Gym guided squat equivalent.', weightFactor: 0.85 },
    ],
  },
  {
    id: 'ext-barbell-bench-press',
    slug: 'ext-barbell-bench-press',
    name: 'Olympic Barbell Bench Press',
    stationId: 'ext-barbell-rack',
    scope: 'external',
    splitTags: ['push', 'upper', 'full_body'],
    movementPattern: 'Horizontal Press',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['front_delts', 'triceps'],
    difficulty: 'Intermediate',
    defaultSets: 4,
    repRange: [5, 8],
    defaultRestSeconds: 150,
    tempo: '3-1-1-0',
    startingWeightKg: 65,
    posture: 'flat-press',
    hasGeneratedImages: true,
    setup: {
      benchAngle: '0Ã‚Â° Competition Flat Bench in Power Rack with safety pins',
      attachment: '20 kg Olympic Barbell + Collars',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Eyes directly beneath bar, shoulder blades pinned down and back, strong leg drive through planted feet, grip slightly wider than shoulders.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction: 'Lower smoothly over 3 seconds in a slight diagonal arc to touch lower sternum lightly.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction: 'Pause 1 beat and drive bar upward and slightly back toward shoulders to full control.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Inhale at top, brace through bottom touch, exhale through top half.',
      },
    ],
    commonMistakes: ['Bouncing bar violently off ribs.', 'Lifting glutes off the bench.'],
    safetyCues: ['Set safety pins at chest-arch height when training solo.'],
    alternatives: [
      { exerciseId: 'smith-flat-bench-press', reason: 'Riversails Condo Gym Smith press.', weightFactor: 0.9 },
      { exerciseId: 'db-flat-bench-press', reason: 'Dumbbell horizontal press.', weightFactor: 0.36 },
    ],
  },
  {
    id: 'ext-45-leg-press',
    slug: 'ext-45-leg-press',
    name: '45Ã‚Â° Plate-Loaded Leg Press',
    stationId: 'ext-leg-press',
    scope: 'external',
    splitTags: ['legs', 'lower'],
    movementPattern: 'Knee-Dominant Press',
    primaryMuscles: ['quads', 'glutes'],
    secondaryMuscles: ['hamstrings'],
    difficulty: 'Beginner',
    defaultSets: 4,
    repRange: [10, 15],
    defaultRestSeconds: 120,
    tempo: '3-1-1-0',
    startingWeightKg: 140,
    posture: 'squat',
    hasGeneratedImages: true,
    setup: {
      seatHeight: 'Backrest low-to-mid incline; feet placed low-to-middle on sled at shoulder width',
      notes: 'Keep safety stop handles locked before loading plates.',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Anchor hips and lower back solidly into the seat pad, grip side handles hard, and unlatch safety catches.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Lower sled over 3 seconds as deep as possible while keeping your tailbone completely glued to the pad.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Press smoothly upward through full foot to ~95% extension Ã¢â‚¬â€ NEVER snap knees into hard hyperextension.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Inhale on the drop, exhale powerfully through the press.',
      },
    ],
    commonMistakes: ['Tailbone curling off the seat pad at bottom.', 'Hyperextending knees at lockout.'],
    safetyCues: ['Always engage both safety latches cleanly before stepping out.'],
    alternatives: [
      { exerciseId: 'smith-squat', reason: 'Riversails Smith Machine quad squat.', weightFactor: 0.45 },
      { exerciseId: 'life-fitness-leg-extension', reason: 'Direct quad isolation.', weightFactor: 0.35 },
    ],
  },
  {
    id: 'ext-ez-preacher-curl',
    slug: 'ext-ez-preacher-curl',
    name: 'EZ-Bar Preacher Curl',
    stationId: 'ext-ez-preacher',
    scope: 'external',
    splitTags: ['pull', 'upper'],
    movementPattern: 'Strict Elbow Flexion',
    primaryMuscles: ['biceps'],
    secondaryMuscles: ['forearms'],
    difficulty: 'Beginner',
    defaultSets: 3,
    repRange: [8, 12],
    defaultRestSeconds: 75,
    tempo: '3-1-1-1',
    startingWeightKg: 25,
    posture: 'biceps-curl',
    hasGeneratedImages: true,
    setup: {
      seatHeight: 'Adjust seat so armpits sit snugly over top ridge of angled preacher pad',
      attachment: '10 kg Cambered EZ-Curl Bar + Plates',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Plant feet solidly, lock backs of upper arms flush against the preacher pad, and grip inner or outer cambered angles comfortably.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Lower the EZ bar slowly over 3 seconds to ~90% arm extension, stopping just before elbow hyperextension.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Curl smoothly upward without lifting elbows off the pad; hold a 1-second peak biceps squeeze before the bar reaches vertical.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Exhale through the curl, inhale slowly on the eccentric stretch.',
      },
    ],
    commonMistakes: ['Dropping rapidly into elbow lockout at the bottom.', 'Lifting shoulders off the pad.'],
    safetyCues: ['Never snap into straight-arm bottom under heavy load Ã¢â‚¬â€ control the final 15 degrees carefully.'],
    alternatives: [
      { exerciseId: 'cable-biceps-curl', reason: 'Riversails low-pulley strict curl.', weightFactor: 0.7 },
      { exerciseId: 'db-incline-biceps-curl', reason: 'Stretch-biased biceps curl.', weightFactor: 0.4 },
    ],
  },
  {
    id: 'ext-kettlebell-swing',
    slug: 'ext-kettlebell-swing',
    name: 'Hardstyle Two-Hand Kettlebell Swing',
    stationId: 'ext-kettlebells',
    scope: 'external',
    splitTags: ['legs', 'lower', 'full_body'],
    movementPattern: 'Ballistic Hip Hinge',
    primaryMuscles: ['glutes', 'hamstrings'],
    secondaryMuscles: ['core', 'upper_back', 'cardio'],
    difficulty: 'Intermediate',
    defaultSets: 3,
    repRange: [15, 20],
    defaultRestSeconds: 75,
    tempo: 'Explosive Hip Snap',
    startingWeightKg: 16,
    posture: 'hinge-rdl',
    hasGeneratedImages: true,
    setup: {
      attachment: '16Ã¢â‚¬â€œ24 kg Kettlebell placed 30 cm ahead of feet for hike start',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Hinge hips back with flat spine, pack lats tightly, grab bell handle, and hike it forcefully high between your upper thighs.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Wait until wrists nearly contact upper inner thighs ("play chicken with the bell") before hinging hips cleanly back.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Snap hips sharply forward, squeezing glutes, quads, and abs at full vertical plank so the bell floats weightlessly to chest height.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Sharp forceful exhale at the top hip snap, brisk inhale on the backswing hike.',
      },
    ],
    commonMistakes: ['Squatting up and down instead of hinging hips.', 'Lifting bell with arms and front delts.'],
    safetyCues: ['Stop the set immediately if lower back begins to fatigue or round.'],
    alternatives: [
      { exerciseId: 'db-rdl', reason: 'Controlled posterior chain hip hinge.', weightFactor: 1.1 },
    ],
  },
  {
    id: 'ext-plate-loaded-iso-row',
    slug: 'ext-plate-loaded-iso-row',
    name: 'Plate-Loaded Iso-Lateral Row',
    stationId: 'ext-plate-loaded',
    scope: 'external',
    splitTags: ['pull', 'upper'],
    movementPattern: 'Horizontal Pull',
    primaryMuscles: ['lats', 'upper_back'],
    secondaryMuscles: ['rear_delts', 'biceps'],
    difficulty: 'Beginner',
    defaultSets: 4,
    repRange: [8, 12],
    defaultRestSeconds: 90,
    tempo: '2-1-1-1',
    startingWeightKg: 60,
    posture: 'seated-row',
    hasGeneratedImages: true,
    setup: {
      seatHeight: 'Adjust seat so chest pad supports mid-sternum cleanly',
      attachment: 'Plate-loaded Hammer Strength / Iso-Lateral Row',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction: 'Press sternum firmly against chest pad, plant feet wide, and grasp neutral handles with full shoulder reach.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction: 'Extend lever arms slowly forward over 2Ã¢â‚¬â€œ3 seconds to maximize lat & mid-back stretch.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction: 'Drive elbows back hard along torso, squeezing shoulder blades together for 1 full second.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Exhale on the contraction, inhale cleanly during the stretch.',
      },
    ],
    commonMistakes: ['Peeling chest off the support pad to jerk extra weight.'],
    safetyCues: ['Can also be performed single-arm while bracing free hand on the pad for extra lat stretch.'],
    alternatives: [
      { exerciseId: 'life-fitness-seated-row', reason: 'Riversails Optima Seated Row.', weightFactor: 0.8 },
      { exerciseId: 'db-chest-supported-row', reason: 'Riversails Dumbbell Chest-Supported Row.', weightFactor: 0.3 },
    ],
  },
];

export const EXERCISE_MAP: Record<string, Exercise> = EXERCISES.reduce((acc, ex) => {
  acc[ex.id] = ex;
  return acc;
}, {} as Record<string, Exercise>);

export function getAvailableExercises(externalGymMode: boolean): Exercise[] {
  return EXERCISES.filter((ex) => externalGymMode || ex.scope === 'riversails');
}
