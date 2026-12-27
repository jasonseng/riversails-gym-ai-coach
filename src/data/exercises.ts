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
  // PUSH — CHEST, SHOULDERS & TRICEPS (RIVERSAILS)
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
    hasDemoVideo: true,
    posture: 'incline-press',
    setup: {
      benchAngle: '30° Incline (2nd notch on silver/brown or black bench)',
      seatHeight: 'Seat pad tilted slightly up to prevent sliding forward',
      pulleyLevel: 'Smith hooks at chest reach; orange safety stops 1 notch below upper chest',
      attachment: 'BH Smith Bar (15 kg) + Rubber Olympic Plates',
      notes: 'Roll bench centered under guide rail so bar touches 2–3 cm below collarbones.',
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
          'Rotate wrists to unhook the Smith bar, then lower with a controlled 3-second tempo straight down toward your upper sternum while keeping elbows tucked ~45° from your torso.',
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
      'Setting the bench at 45–60° which shifts tension away from upper chest into front delts.',
      'Flaring elbows out to 90° and bouncing the bar off the collarbone.',
      'Placing the bench too far forward so the bar tracks over the neck.',
    ],
    safetyCues: [
      'Always set the BH orange safety stops just below chest touch height.',
      'Keep wrists stacked straight over elbows — avoid excessive wrist extension.',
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
    video: {
      youtubeId: '8urE8Z8AMQ4',
      title: "Smith Machine Incline Press",
      channel: "Renaissance Periodization",
      url: "https://www.youtube.com/watch?v=8urE8Z8AMQ4",
      keyTakeaway: "Set bench to 30° (not 45°) and align bar 2–3 cm below collarbones with a 1-second controlled pause off the chest.",
    },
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
    hasDemoVideo: true,
    posture: 'seated-machine-press',
    setup: {
      seatHeight: 'Adjust seat pin so horizontal handles align with mid-chest / nipple line',
      pulleyLevel: 'Yellow cam arm locked in Position 1 (Chest Press)',
      benchAngle: 'Backrest upright against pad',
      attachment: 'Dual horizontal / neutral machine handles',
      notes: 'Life Fitness Optima stack moves in ~6.8 kg (15 lb) steps — push reps to 12 before stepping up.',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Plant both feet flat, press hips and shoulder blades firmly into the backrest, and grip the handles with wrists straight and elbows angled ~45° below shoulder height.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Lower the handles back slowly over 2–3 seconds until you feel a crisp stretch across the outer pectorals without letting the weight stack clang down.',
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
      'Keep head neutral against the pad — avoid craning your neck forward.',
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
    video: {
      youtubeId: 'xUm0BiZCWlQ',
      title: "How To: Chest Press (Cybex)",
      channel: "ScottHermanFitness",
      url: "https://www.youtube.com/watch?v=xUm0BiZCWlQ",
      keyTakeaway: "Align handles vertically with mid-chest, lock shoulder blades down into the pad, and avoid letting the stack rest between reps.",
    },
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
    hasDemoVideo: true,
    posture: 'overhead-press',
    setup: {
      benchAngle: '75–80° High Incline (one notch below vertical 90° for healthier shoulder mechanics)',
      seatHeight: 'Seat angled slightly up to keep glutes locked back',
      attachment: 'Matched pair of Gymost / Aspire Dumbbells (logged weight = per hand)',
      notes: 'Use knees to kick dumbbells cleanly up to shoulder height on heavier 16–25 kg sets.',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Sit tall with lower back braced lightly against the pad, feet driven firmly into the floor, and hold dumbbells at ear level with elbows angled 30° forward in the scapular plane.',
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
      'Flaring elbows completely straight out to the sides (90°), pinching the shoulder joint.',
      'Arching the lumbar spine aggressively off the bench to turn it into an incline chest press.',
      'Clanking the dumbbells together at the top and losing deltoid tension.',
    ],
    safetyCues: [
      'Keep elbows angled ~30° forward (scapular plane) throughout every rep.',
      'Lower dumbbells onto your thighs first before setting them down on the floor.',
    ],
    alternatives: [
      {
        exerciseId: 'life-fitness-shoulder-press',
        reason: 'Guided overhead press on Life Fitness Optima (Position 3) — zero kick-up fatigue.',
        weightFactor: 2.2,
      },
      {
        exerciseId: 'landmine-half-kneeling-press',
        reason: 'Joint-friendly angled overhead press using the BH Rack landmine attachment.',
        weightFactor: 1.0,
      },
      {
        exerciseId: 'db-lateral-raise',
        reason: 'Isolates medial delts directly if heavy pressing dumbbells (16–20 kg) are taken.',
        weightFactor: 0.45,
      },
    ],
    video: {
      youtubeId: 'qEwKCR5JCog',
      title: "How To: Dumbbell Shoulder Press",
      channel: "ScottHermanFitness",
      url: "https://www.youtube.com/watch?v=qEwKCR5JCog",
      keyTakeaway: "Press in a 30° forward scapular plane rather than flaring elbows flat at 90°, stopping dumbbells just shy of clanking overhead.",
    },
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
    hasDemoVideo: true,
    posture: 'cable-fly',
    setup: {
      pulleyLevel: 'BH Dual Columns set evenly to Mid Level 08 (shoulder/chest height)',
      attachment: 'Pair of Single D-Handles clipped to left & right pulleys',
      notes: 'Step 1–2 paces forward into a staggered split stance for continuous stretch tension.',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Take a solid staggered stance centered between the cable towers, lean torso forward ~10°, lock your chest proud, and hold a slight fixed 15° bend in both elbows.',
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
    video: {
      youtubeId: 'JUDTGZh4rhg',
      title: "STOP F*cking Up Cable Flys (PROPER FORM!)",
      channel: "ATHLEAN-X™",
      url: "https://www.youtube.com/watch?v=JUDTGZh4rhg",
      keyTakeaway: "Keep a fixed ~15° elbow bend and focus on bringing your elbows/biceps together across your mid-sternum without letting shoulders roll forward.",
    },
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
    hasDemoVideo: true,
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
          'Allow the rope to rise smoothly under 2-second control until forearms break just past 90° (hands near mid-chest) while keeping elbows completely stationary.',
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
      'Keep wrists neutral — do not curl wrists downward at lockout.',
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
    video: {
      youtubeId: '2-LAMcpzODU',
      title: "How To: Tricep Pushdown (Life Fitness Cable)",
      channel: "ScottHermanFitness",
      url: "https://www.youtube.com/watch?v=2-LAMcpzODU",
      keyTakeaway: "Pin upper arms rigidly beside ribs; push down and gently flare the rope at bottom lockout without leaning torso weight over the rope.",
    },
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
    hasDemoVideo: true,
    posture: 'lateral-raise',
    setup: {
      attachment: 'Aspire 1–10 kg Tower (1 kg micro-jumps!) or Gymost 12 kg pair',
      notes: 'Use the Aspire vertical tower for exact 1 kg progression (e.g., 6 → 7 → 8 → 9 kg).',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Stand tall with feet hip-width, slight 10° forward hip hinge, dumbbells resting slightly in front of thighs, and a soft fixed bend in your elbows.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Lower the dumbbells slowly over 2–3 seconds against gravity, stopping just before hands touch your legs to maintain continuous side-delt tension.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Sweep arms out and slightly forward (20–30° scapular plane) by thinking "push walls away" until elbows reach shoulder height; pause briefly without shrugging.',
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
    video: {
      youtubeId: '3VcKaXpzqRo',
      title: "How To: Dumbbell Side Lateral Raise",
      channel: "ScottHermanFitness",
      url: "https://www.youtube.com/watch?v=3VcKaXpzqRo",
      keyTakeaway: "Lead outward in the scapular plane (~25° forward) pushing dumbbells toward the side walls rather than shrugging traps upward.",
    },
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
    hasDemoVideo: true,
    setup: {
      seatHeight: 'Seat lowered 1–2 notches from Flat so handles track across upper pecs',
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
          'Control the handles back toward upper chest height over 2–3 seconds until elbows reach just behind torso line without resting the stack.',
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
    video: {
      youtubeId: 'uahrofh7X1c',
      title: "How to Incline Machine Press Correctly",
      channel: "TylerPath",
      url: "https://www.youtube.com/watch?v=uahrofh7X1c",
      keyTakeaway: "Lock yellow cam pin in Position 2, lower until elbows sit just behind torso line, and keep glutes anchored flat on the seat.",
    },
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
    hasDemoVideo: true,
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
    video: {
      youtubeId: 'GcY6TZxfS0k',
      title: "How To Use The Shoulder Press Machine",
      channel: "PureGym",
      url: "https://www.youtube.com/watch?v=GcY6TZxfS0k",
      keyTakeaway: "Set seat so handles start at ear/chin level and use the neutral-grip handles if shoulders feel tight overhead.",
    },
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
    hasDemoVideo: true,
    posture: 'flat-press',
    setup: {
      benchAngle: '0° Flat Bench centered beneath BH Smith guide rail',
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
          'Unlatch the bar and lower under a strict 3-second tempo to touch the chest lightly with elbows tucked ~45°.',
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
    video: {
      youtubeId: '4Y2ZdHCOXok',
      title: "How to PROPERLY Bench Press for Growth (5 Easy Steps)",
      channel: "Jeremy Ethier",
      url: "https://www.youtube.com/watch?v=4Y2ZdHCOXok",
      keyTakeaway: "Keep forearms vertical under the fixed vertical rail so the bar touches the lower-to-mid sternum cleanly without rolling shoulders.",
    },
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
    hasDemoVideo: true,
    setup: {
      benchAngle: '30° Low Incline on Adjustable Bench',
      attachment: 'Matched Gymost Dumbbells (logged weight = per hand)',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Kick dumbbells up from thighs as you lie back onto the 30° bench; lock shoulder blades down and back, feet planted solid, bells angled slightly inward at ~30°.',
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
    commonMistakes: ['Flaring elbows out 90° and dropping bells too wide.', 'Using too steep a 45°+ angle.'],
    safetyCues: ['Bring knees up to meet the dumbbells as you sit up after your final rep.'],
    alternatives: [
      { exerciseId: 'smith-incline-bench-press', reason: 'Guided heavy incline press when 16–25 kg DBs are occupied.', weightFactor: 2.5 },
      { exerciseId: 'life-fitness-incline-press', reason: 'Quick selectorized incline press on Optima.', weightFactor: 2.1 },
      { exerciseId: 'cable-low-to-high-fly', reason: 'Upper-chest constant-tension cable alternative.', weightFactor: 0.6 },
    ],
    video: {
      youtubeId: '0f6-uCUKqgA',
      title: "Incline Dumbbell Press BETTER | Targeting The Muscle Series",
      channel: "Renaissance Periodization",
      url: "https://www.youtube.com/watch?v=0f6-uCUKqgA",
      keyTakeaway: "Tuck elbows slightly (~45°), sink deep into a controlled 3-second chest stretch at 30°, and drive bells smoothly inward overhead.",
    },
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
    hasDemoVideo: true,
    setup: {
      benchAngle: '0° Flat Adjustable Bench',
      attachment: 'Gymost Dumbbells (12–30 kg pairs, logged per hand)',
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
          'Lower slowly over 3 seconds with elbows tucked ~45°, sinking slightly below chest level for an active pectoral stretch.',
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
    safetyCues: ['When training near 25–30 kg pairs, keep control on the sit-up dismount rather than dropping bells sideways.'],
    alternatives: [
      { exerciseId: 'life-fitness-chest-press', reason: 'Selectorized press when benches or heavy DBs are occupied.', weightFactor: 2.2 },
      { exerciseId: 'smith-flat-bench-press', reason: 'Guided flat barbell press with 5 kg loading steps.', weightFactor: 2.6 },
      { exerciseId: 'cable-chest-press', reason: 'Standing dual-cable press with zero shoulder torque.', weightFactor: 0.7 },
    ],
    video: {
      youtubeId: 'QsYre__-aro',
      title: "STOP Doing Dumbbell Press Like This (5 Mistakes Slowing Your Chest Gains)",
      channel: "Jeremy Ethier",
      url: "https://www.youtube.com/watch?v=QsYre__-aro",
      keyTakeaway: "Retract shoulder blades before lowering, keep elbows tucked ~45° to avoid shoulder impingement, and keep wrists stacked straight.",
    },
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
    hasDemoVideo: true,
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
          'Bend elbows at ~45° and allow handles to glide back beside your outer chest for a crisp stretch without letting shoulders roll forward.',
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
    safetyCues: ['Step back cleanly after finishing so weight stacks don’t slam.'],
    alternatives: [
      { exerciseId: 'life-fitness-chest-press', reason: 'Seated stability for heavier chest loading.', weightFactor: 3.0 },
      { exerciseId: 'db-flat-bench-press', reason: 'Classic flat dumbbell press.', weightFactor: 1.4 },
    ],
    video: {
      youtubeId: 'sh92B-_2O48',
      title: "How To Do A Cable Chest Press",
      channel: "PureGym",
      url: "https://www.youtube.com/watch?v=sh92B-_2O48",
      keyTakeaway: "Take a staggered athletic stance, position cables right beneath forearms, and finish with a converging squeeze in front of your sternum.",
    },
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
    hasDemoVideo: true,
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
    video: {
      youtubeId: '-EIhKMDSjBY',
      title: "The Best Way To Isolate The Chest For Growth (Upper Chest Focus)",
      channel: "Jeff Nippard",
      url: "https://www.youtube.com/watch?v=-EIhKMDSjBY",
      keyTakeaway: "Scoop upward from hip level along the natural angle of upper clavicular chest fibers until wrists meet near chin height.",
    },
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
    hasDemoVideo: true,
    setup: {
      benchAngle: '30° Incline Bench',
      attachment: 'Aspire 6–10 kg or Gymost 12–14 kg Dumbbells (per hand)',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Lie on a 30° bench with bells held above upper chest, palms facing each other, shoulder blades pinched back, and a soft 20° elbow bend.',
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
    video: {
      youtubeId: '6rr5p1jCZC4',
      title: "Stop Doing Chest Flys - I'm Begging You!!",
      channel: "ATHLEAN-X™",
      url: "https://www.youtube.com/watch?v=6rr5p1jCZC4",
      keyTakeaway: "Focus purely on widening your elbow arc on the descent with fixed slight bend, and stop ~15 cm apart at the top so tension stays on pecs.",
    },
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
    hasDemoVideo: true,
    setup: {
      pulleyLevel: 'BH Single Column Level 13–14 (wrist/mid-thigh height for peak stretch tension)',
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
          'Control the arm smoothly back across the front of your hip over 2–3 seconds without letting the stack rest.',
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
      { exerciseId: 'db-lateral-raise', reason: 'Bilateral free-weight swap using Aspire 1–10 kg tower.', weightFactor: 1.3 },
    ],
    video: {
      youtubeId: 'f_OGBg2KxgY',
      title: "Stop Messing Up Lateral Raises (Easy Fix)",
      channel: "Jeff Nippard",
      url: "https://www.youtube.com/watch?v=f_OGBg2KxgY",
      keyTakeaway: "Set the pulley at wrist/mid-thigh height so peak resistance aligns with the stretched bottom-to-mid range of the side delt.",
    },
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
    hasDemoVideo: true,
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
          'Control the bar upward until forearms reach ~110° flexion without letting elbows flare or lift forward.',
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
    video: {
      youtubeId: '7R88yqmcGrw',
      title: "Which Triceps Pushdown is Best for Your Triceps (IT MATTERS!!)",
      channel: "ATHLEAN-X™",
      url: "https://www.youtube.com/watch?v=7R88yqmcGrw",
      keyTakeaway: "Keep wrists neutral and upper arms frozen vertically against ribs; stop upward travel just past 90° elbow flexion.",
    },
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
    hasDemoVideo: true,
    setup: {
      pulleyLevel: 'BH Column set to Mid-Low Level 11 (hip height)',
      attachment: 'Double-Ended Triceps Rope',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Face away from the column in a staggered lunge stance, bring rope handles overhead behind your head, brace abs tight, and point elbows forward-upward at ~45°.',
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
    safetyCues: ['Step smoothly back to the stack to release the rope — never let it yank overhead.'],
    alternatives: [
      { exerciseId: 'cable-triceps-rope-pushdown', reason: 'Elbow-friendly high-pulley pushdown.', weightFactor: 1.15 },
      { exerciseId: 'db-lying-skullcrusher', reason: 'Free-weight long-head triceps builder on flat bench.', weightFactor: 0.7 },
    ],
    video: {
      youtubeId: '1u18yJELsh0',
      title: "Cable Overhead Triceps Extension",
      channel: "Renaissance Periodization",
      url: "https://www.youtube.com/watch?v=1u18yJELsh0",
      keyTakeaway: "Keep elbows pointed forward-upward at ~45° and stretch deeply behind your neck to bias the long head of the triceps.",
    },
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
    hasDemoVideo: true,
    setup: {
      benchAngle: '0° Flat Bench',
      attachment: 'Aspire 6–10 kg or Gymost 12 kg Dumbbells (per hand)',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Lie flat with dumbbells pressed overhead using a neutral grip (palms facing each other), then angle upper arms ~15° back behind vertical so tension stays on triceps.',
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
    commonMistakes: ['Pointing upper arms straight vertical (90°), killing tension at lockout.', 'Flaring elbows wide.'],
    safetyCues: ['Lower bells beside your ears rather than directly over your forehead.'],
    alternatives: [
      { exerciseId: 'cable-overhead-rope-extension', reason: 'Constant cable tension for triceps long head.', weightFactor: 1.5 },
      { exerciseId: 'cable-triceps-rope-pushdown', reason: 'Fast setup triceps isolation on BH High Pulley.', weightFactor: 1.8 },
    ],
    video: {
      youtubeId: 'VP9Qp72zZ_c',
      title: "How to Do SKULLCRUSHERS with Dumbbells for BIG Triceps (ADVANCED)",
      channel: "Mind Pump TV",
      url: "https://www.youtube.com/watch?v=VP9Qp72zZ_c",
      keyTakeaway: "Angle upper arms ~15° back behind vertical throughout the set so triceps tension stays high even at top lockout.",
    },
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
    hasDemoVideo: true,
    setup: {
      pulleyLevel: 'Lock BH Dip Bar Attachments at chest height on rack uprights (IMG_9876)',
      attachment: 'Pair of Rack-Mounted Dip Handles (log 0 kg for bodyweight or added DB kg)',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Mount dip handles firmly, press to straight arms with shoulders depressed away from ears, cross ankles behind you, and lean torso forward ~20°.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Lower under strict 3-second control until shoulders reach elbow level (90° bend), keeping elbows angled slightly outward for chest emphasis.',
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
    video: {
      youtubeId: 'yN6Q1UI_xkE',
      title: "How To Do Dips For A Bigger Chest and Shoulders (Fix Mistakes!)",
      channel: "Jeff Nippard",
      url: "https://www.youtube.com/watch?v=yN6Q1UI_xkE",
      keyTakeaway: "Lean torso forward ~20° with shoulders pushed down away from ears; stop around 90° elbow flexion to protect the front shoulder capsule.",
    },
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
    hasDemoVideo: true,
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
          'Lower the sleeve cleanly back to the front of your shoulder with elbow tucked ~45°.',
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
    video: {
      youtubeId: 'gH7PDepHNck',
      title: "This Landmine Press Tutorial Is GOLD!🤩",
      channel: "Squat University",
      url: "https://www.youtube.com/watch?v=gH7PDepHNck",
      keyTakeaway: "Squeeze glute of the kneeling leg and brace abs flat while finishing the angled press with an upward shoulder reach.",
    },
  },

  // =========================================================================
  // PULL — LATS, UPPER BACK, REAR DELTS & BICEPS (RIVERSAILS)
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
    hasDemoVideo: true,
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
          'Lock knees tightly beneath the thigh pad, take an overhand grip slightly wider than shoulders, lift your chest proudly, and lean back ~10–15°.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Allow the bar to glide upward under 2–3 second control until arms fully lengthen and lats stretch overhead without letting the stack clank.',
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
    video: {
      youtubeId: 'hnSqbBk15tw',
      title: "Stop Messing Up Your Lat Pulldowns",
      channel: "Jeff Nippard",
      url: "https://www.youtube.com/watch?v=hnSqbBk15tw",
      keyTakeaway: "Initiate every rep by depressing your shoulder blades before bending elbows, driving elbows smoothly down toward your front pockets.",
    },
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
    hasDemoVideo: true,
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
          'Control the handle forward over 2–3 seconds letting shoulder blades wrap smoothly around your ribcage without rounding your lower back.',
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
      { exerciseId: 'db-chest-supported-row', reason: 'Zero lower-back fatigue horizontal row using 30° bench + dumbbells.', weightFactor: 0.35 },
      { exerciseId: 'cable-single-arm-row', reason: 'Unilateral horizontal pull on BH Mid-Pulley (Level 09).', weightFactor: 0.35 },
      { exerciseId: 'smith-inverted-row', reason: 'Bodyweight horizontal pull on BH Smith bar.', weightFactor: 0 },
    ],
    video: {
      youtubeId: 'GZbfZ033f74',
      title: "How To: Seated Low Row (LF Cable)",
      channel: "ScottHermanFitness",
      url: "https://www.youtube.com/watch?v=GZbfZ033f74",
      keyTakeaway: "Let lats round slightly forward under full control for a deep mid-back stretch, then drive elbows back without rocking torso.",
    },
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
    hasDemoVideo: true,
    setup: {
      benchAngle: '30° Incline Adjustable Bench (chest lying prone against backrest)',
      attachment: 'Matched Gymost Dumbbells (12–25 kg, logged per hand)',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Lie chest-down on the 30° incline bench with chin just clearing the top edge, toes planted firmly on floor, and dumbbells hanging straight down at arm’s length.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Lower dumbbells slowly over 2–3 seconds letting shoulder blades protract gently into a full upper-back stretch.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Row elbows back and slightly wide toward your hips (or 45° for rhomboids/traps), squeezing shoulder blades together for 1 full second while keeping chest glued to the pad.',
      },
      {
        phase: 'Breathe & Reset',
        instruction: 'Exhale through the pull, inhale smoothly during the stretch without bouncing chest off the bench.',
      },
    ],
    commonMistakes: ['Lifting chest off the pad to jerk heavier dumbbells up.', 'Curling wrists instead of pulling elbows back.'],
    safetyCues: ['Eliminates spinal shear — ideal after heavy squats or RDLs.'],
    alternatives: [
      { exerciseId: 'life-fitness-seated-row', reason: 'Selectorized seated row on Optima.', weightFactor: 2.8 },
      { exerciseId: 'db-one-arm-row', reason: 'Heavy unilateral bench-supported row using 20–30 kg DBs.', weightFactor: 1.25 },
      { exerciseId: 'cable-single-arm-row', reason: 'Constant-tension cable row on BH Functional Trainer.', weightFactor: 1.0 },
    ],
    video: {
      youtubeId: 'tZUYS7X50so',
      title: "Incline Dumbbell Row",
      channel: "Renaissance Periodization",
      url: "https://www.youtube.com/watch?v=tZUYS7X50so",
      keyTakeaway: "Keep chest glued to the 30° bench pad and pull dumbbells back in an arc toward hips rather than vertical toward armpits.",
    },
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
    hasDemoVideo: true,
    setup: {
      benchAngle: '0° Flat Bench (hand & knee supported, or tripod stance with hand on incline bench)',
      attachment: 'Gymost Heavy Dumbbell (16–30 kg)',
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
    video: {
      youtubeId: 'DMo3HJoawrU',
      title: "Single Arm Supported Dumbbell Row",
      channel: "Renaissance Periodization",
      url: "https://www.youtube.com/watch?v=DMo3HJoawrU",
      keyTakeaway: "Pull dumbbell toward your hip pocket (\"mowing the lawn\" backward arc) instead of shrugging it straight up toward your chest.",
    },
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
    hasDemoVideo: true,
    posture: 'face-pull',
    setup: {
      pulleyLevel: 'BH Column set to Upper-Chest / Forehead Height (Level 03–04)',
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
    safetyCues: ['Essential shoulder-health balancer for all pressing days — prioritize crisp rear-delt & rotator cuff squeeze.'],
    alternatives: [
      { exerciseId: 'db-rear-delt-fly', reason: 'Chest-supported bench rear delt isolation when cables are busy.', weightFactor: 0.5 },
    ],
    video: {
      youtubeId: 'ljgqer1ZpXg',
      title: "STOP F*cking Up Face Pulls (PROPER FORM!)",
      channel: "ATHLEAN-X™",
      url: "https://www.youtube.com/watch?v=ljgqer1ZpXg",
      keyTakeaway: "Grip thumbs pointing toward your face/back and pull high toward forehead while externally rotating knuckles back (double-biceps finish).",
    },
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
    hasDemoVideo: true,
    setup: {
      pulleyLevel: 'BH High Pulley Level 01',
      attachment: 'Short Straight Bar or Triceps Rope',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Stand two steps back, hinge hips back ~25–30° with flat spine, keep arms long with a tiny soft elbow lock, and feel lats stretch overhead.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Raise the bar smoothly overhead over 2–3 seconds until hands reach head height without letting ribs flare upward.',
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
    video: {
      youtubeId: 'G9uNaXGTJ4w',
      title: "Straight Arm Pulldown",
      channel: "Renaissance Periodization",
      url: "https://www.youtube.com/watch?v=G9uNaXGTJ4w",
      keyTakeaway: "Hinge ~25° at hips and sweep nearly straight arms down in an arc solely through shoulder extension, stopping at front thighs.",
    },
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
    hasDemoVideo: true,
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
          'Extend arms smoothly upward over 2–3 seconds without letting hips drop back onto heels.',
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
    video: {
      youtubeId: 'VIJPZ8m0EDM',
      title: "How To Do Kneeling Lat Pulldowns",
      channel: "PureGym",
      url: "https://www.youtube.com/watch?v=VIJPZ8m0EDM",
      keyTakeaway: "Kneel tall with square pelvis so gravity resists shoulder swing and elbows drive cleanly down alongside your torso.",
    },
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
    hasDemoVideo: true,
    setup: {
      pulleyLevel: 'BH Single Column Level 09–10 (lower-chest / rib height)',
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
    video: {
      youtubeId: 'Qn_mHGObb8E',
      title: "Which leg should be in front on a single arm cable row?",
      channel: "TylerPath",
      url: "https://www.youtube.com/watch?v=Qn_mHGObb8E",
      keyTakeaway: "Step back with the cable-side leg, allow full scapular protraction on the stretch, and row tight to your hip with zero torso twist.",
    },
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
    hasDemoVideo: true,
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
    video: {
      youtubeId: 'Hdc7Mw6BIEE',
      title: "The Best Way To Do Pull Ups For A Wide Back (Optimal Training Technique)",
      channel: "Jeff Nippard",
      url: "https://www.youtube.com/watch?v=Hdc7Mw6BIEE",
      keyTakeaway: "Start every rep from a dead hang, depress shoulder blades first, and pull upper sternum toward the bar without kipping knees.",
    },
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
    hasDemoVideo: true,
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
        instruction: 'Lower smoothly over 2–3 seconds to straight arms while keeping hips elevated.',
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
    video: {
      youtubeId: 'XZV9IwluPjw',
      title: "How To: Smith Machine- Inverted Row",
      channel: "ScottHermanFitness",
      url: "https://www.youtube.com/watch?v=XZV9IwluPjw",
      keyTakeaway: "Hold a rigid straight body plank from heels to head; pull chest up to meet the bar while squeezing shoulder blades together.",
    },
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
    hasDemoVideo: true,
    setup: {
      benchAngle: '30° Incline Bench (lying chest-down)',
      attachment: 'Aspire Light Dumbbells (3–8 kg per hand)',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Lie face-down on the 30° bench with chest supported, arms hanging straight down, palms facing slightly back, and soft bend in elbows.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Lower bells smoothly over 2 seconds without letting momentum swing them underneath the bench.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Sweep arms wide at a 45–60° angle away from your torso (not straight back) until elbows align with shoulders; hold 1 second on rear delts.',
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
    video: {
      youtubeId: 'dKluhLck1Zs',
      title: "The ONLY 2 Exercises You Need for Rear Delts (NO, SERIOUSLY!)",
      channel: "ATHLEAN-X™",
      url: "https://www.youtube.com/watch?v=dKluhLck1Zs",
      keyTakeaway: "Sweep light dumbbells wide outward toward the walls (subtle thumbs-down or neutral grip) rather than pinching upper traps.",
    },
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
    hasDemoVideo: true,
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
      { exerciseId: 'db-incline-biceps-curl', reason: 'Long-head stretch-mediated hypertrophy on 45° incline bench.', weightFactor: 0.6 },
      { exerciseId: 'db-hammer-curl', reason: 'Neutral-grip biceps & brachialis builder with dumbbells.', weightFactor: 0.7 },
      { exerciseId: 'cable-rope-hammer-curl', reason: 'Swap to Triceps Rope on same low pulley for brachialis focus.', weightFactor: 0.9 },
    ],
    video: {
      youtubeId: 'jjnJHhzZUUM',
      title: "STOP Doing Bicep Curls Like This (5 Mistakes Slowing Your Gains)",
      channel: "Jeremy Ethier",
      url: "https://www.youtube.com/watch?v=jjnJHhzZUUM",
      keyTakeaway: "Keep elbows stationary beside or slightly ahead of torso, supinate wrists cleanly, and lower under a full 3-second eccentric.",
    },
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
    hasDemoVideo: true,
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
        instruction: 'Lower smoothly over 2–3 seconds to full elbow extension while keeping tension on the cable.',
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
    safetyCues: ['Zero wrist strain — great alternative when straight-bar curls irritate forearms.'],
    alternatives: [
      { exerciseId: 'db-hammer-curl', reason: 'Free-weight neutral hammer curl.', weightFactor: 0.8 },
      { exerciseId: 'cable-biceps-curl', reason: 'Supinated cable bar curl.', weightFactor: 1.1 },
    ],
    video: {
      youtubeId: '1Quc_tOv97I',
      title: "How To: Rope Hammer Curl",
      channel: "ScottHermanFitness",
      url: "https://www.youtube.com/watch?v=1Quc_tOv97I",
      keyTakeaway: "Maintain a thumbs-up neutral grip with elbows glued at ribs to bias the brachialis and brachioradialis.",
    },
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
    hasDemoVideo: true,
    posture: 'biceps-curl',
    setup: {
      benchAngle: '45° Incline Adjustable Bench',
      attachment: 'Aspire 6–10 kg or Gymost 12 kg Dumbbells (per hand)',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Lie back fully against the 45° incline pad with shoulders pinned down and arms hanging straight vertical behind your torso.',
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
    safetyCues: ['Choose 20% lighter dumbbells than standing curls — strict form yields huge stimulus.'],
    alternatives: [
      { exerciseId: 'cable-biceps-curl', reason: 'Constant tension from low pulley.', weightFactor: 1.6 },
      { exerciseId: 'db-hammer-curl', reason: 'Standing neutral biceps & brachialis curl.', weightFactor: 1.2 },
    ],
    video: {
      youtubeId: 'DCe8f6vMe9A',
      title: "Stop Screwing Up Incline Dumbbell Curls (PROPER FORM!)",
      channel: "ATHLEAN-X™",
      url: "https://www.youtube.com/watch?v=DCe8f6vMe9A",
      keyTakeaway: "Set bench at 45°–60° and let upper arms hang perpendicular behind your torso for maximum stretched-position biceps tension.",
    },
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
    hasDemoVideo: true,
    setup: {
      attachment: 'Aspire 7–10 kg or Gymost 12–16 kg Dumbbells (per hand)',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Stand tall with feet hip-width, dumbbells at your sides with thumbs pointing straight forward, abs braced, and elbows pinned to ribs.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction: 'Lower both dumbbells smoothly over 2–3 seconds to full arm length without swinging.',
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
    video: {
      youtubeId: '8XLxfXROrTo',
      title: "HOW TO: Dumbbell Hammer Curl (BICEPS PEAK BUILDER!) || PERFECT FORM",
      channel: "ScottHermanFitness",
      url: "https://www.youtube.com/watch?v=8XLxfXROrTo",
      keyTakeaway: "Keep shoulders down and wrists neutral throughout the arc; avoid rocking lower back forward on top reps.",
    },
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
    hasDemoVideo: true,
    posture: 'squat',
    setup: {
      pulleyLevel: 'Bar resting at upper-chest height; orange safety catches set just below parallel squat depth',
      attachment: 'BH Smith Bar (15 kg) + Rubber Olympic Plates',
      notes: 'Place feet 15–20 cm slightly FORWARD of the bar path to keep torso upright and load quads cleanly.',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Rest the bar snugly across your upper traps (not neck), step feet shoulder-width and ~15 cm slightly ahead of the rail with toes angled 15° out, and brace a 360° belly breath.',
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
      { exerciseId: 'db-goblet-squat', reason: 'Upright quad squat using a single heavy 20–30 kg dumbbell.', weightFactor: 0.45 },
      { exerciseId: 'db-bulgarian-split-squat', reason: 'Brutal unilateral quad & glute builder needing only light dumbbells + bench.', weightFactor: 0.25 },
      { exerciseId: 'life-fitness-leg-extension', reason: 'Pure quad isolation if Smith is occupied.', weightFactor: 0.85 },
    ],
    video: {
      youtubeId: 'fEuYM-miK5U',
      title: "9 Smith Machine Squat Mistakes and How to Fix Them",
      channel: "Renaissance Periodization",
      url: "https://www.youtube.com/watch?v=fEuYM-miK5U",
      keyTakeaway: "Place feet ~10–15 cm ahead of the bar rail so torso stays upright and knees & hips descend comfortably to full parallel depth.",
    },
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
    hasDemoVideo: true,
    posture: 'hinge-rdl',
    setup: {
      pulleyLevel: 'Start bar at mid-thigh hook height; orange safety stops at mid-shin level',
      attachment: 'BH Smith Bar (15 kg) + Rubber Olympic Plates',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Stand tall with feet hip-width just behind the bar path, grip shoulder-width, pull lats tightly back ("squeeze oranges in armpits"), and unlock knees softly (~15°).',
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
    safetyCues: ['Stop lowering the instant your hips stop moving backward — that is your exact hamstring limit.'],
    alternatives: [
      { exerciseId: 'db-rdl', reason: 'Free-weight dumbbell RDL using 16–30 kg pairs when Smith is busy.', weightFactor: 0.36 },
      { exerciseId: 'life-fitness-leg-curl', reason: 'Seated hamstring isolation with zero spinal loading.', weightFactor: 0.75 },
    ],
    video: {
      youtubeId: '_oyxCn2iSjU',
      title: "HOW TO DO ROMANIAN DEADLIFTS (RDLs): Build Beefy Hamstrings With Perfect Technique",
      channel: "Jeff Nippard",
      url: "https://www.youtube.com/watch?v=_oyxCn2iSjU",
      keyTakeaway: "Push hips straight back as far as possible until hamstrings stop lengthening (~mid-shin), then snap hips forward with glutes.",
    },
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
    hasDemoVideo: true,
    setup: {
      benchAngle: '0° Flat Adjustable Bench positioned ~75 cm behind Smith bar rail',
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
    video: {
      youtubeId: 'hiLF_pF3EJM',
      title: "Stop F*cking Up Bulgarian Split Squats (PROPER FORM!)",
      channel: "ATHLEAN-X™",
      url: "https://www.youtube.com/watch?v=hiLF_pF3EJM",
      keyTakeaway: "Focus 85%+ weight on the lead leg (back foot resting lightly for balance) and drop back knee straight down toward the floor.",
    },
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
    hasDemoVideo: true,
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
          'Lower the roller slowly over 2–3 seconds into deep knee flexion without letting the stack slam down.',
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
    video: {
      youtubeId: '4ZDm5EbiFI8',
      title: "How To Do A Leg Extension",
      channel: "PureGym",
      url: "https://www.youtube.com/watch?v=4ZDm5EbiFI8",
      keyTakeaway: "Align knees directly with the machine pivot axis, pull hips into the seat via side handles, and pause 1 second at full lockout.",
    },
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
    hasDemoVideo: true,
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
    safetyCues: ['Seated leg curls train hamstrings at long muscle lengths — clinically superior for hamstring growth.'],
    alternatives: [
      { exerciseId: 'db-rdl', reason: 'Hip-hinge hamstring builder using dumbbells.', weightFactor: 0.45 },
      { exerciseId: 'smith-rdl', reason: 'Heavy Smith hip hinge.', weightFactor: 1.3 },
      { exerciseId: 'stability-ball-leg-curl', reason: 'Bodyweight posterior chain curl on Riversails stability ball.', weightFactor: 0 },
    ],
    video: {
      youtubeId: 'jobEeklwrrs',
      title: "9 Leg Curl Mistakes and How to Fix Them",
      channel: "Renaissance Periodization",
      url: "https://www.youtube.com/watch?v=jobEeklwrrs",
      keyTakeaway: "Lock the thigh roller tightly over quads so hips never lift; pause cleanly at peak knee flexion and control the 3-second return.",
    },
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
    hasDemoVideo: true,
    setup: {
      attachment: 'Single Heavy Gymost Dumbbell (16–30 kg) cupped vertically under top bell',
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
    video: {
      youtubeId: 'CkFzgR55gho',
      title: "How to Perform Dumbbell Goblet Squat",
      channel: "Physique Development",
      url: "https://www.youtube.com/watch?v=CkFzgR55gho",
      keyTakeaway: "Pin the vertical dumbbell tight to upper chest, brace ribcage down, and track elbows directly inside knees at the bottom.",
    },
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
    hasDemoVideo: true,
    setup: {
      attachment: 'Matched Gymost Dumbbells (14–30 kg per hand)',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Hold dumbbells smoothly along the front/outer edge of thighs, retract shoulder blades slightly, unlock knees ~15°, and brace your midsection.',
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
    video: {
      youtubeId: 'FQKfr1YDhEk',
      title: "How To: Dumbbell Romanian Deadlift",
      channel: "ScottHermanFitness",
      url: "https://www.youtube.com/watch?v=FQKfr1YDhEk",
      keyTakeaway: "Shave dumbbells closely along your thighs and shins with a soft fixed ~15° knee bend and flat locked lumbar spine.",
    },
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
    hasDemoVideo: true,
    setup: {
      benchAngle: '0° Flat Adjustable Bench behind you (top of rear foot resting on pad)',
      attachment: 'Matched Dumbbells (8–20 kg per hand) or single contralateral DB',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Take ~2.5 foot-lengths forward from the flat bench, hook rear shoelaces softly on pad, hold dumbbells at your sides, and hinge torso forward ~10° for glutes (or stay tall for quads).',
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
    commonMistakes: ['Narrow tightrope stance causing constant wobbling — keep feet hip-width apart laterally.'],
    safetyCues: ['You can hold a single dumbbell in the opposite hand and lightly steady your free hand on the rack if balancing is tough.'],
    alternatives: [
      { exerciseId: 'smith-bulgarian-split-squat', reason: 'Zero balance limitation on BH Smith rails.', weightFactor: 2.6 },
      { exerciseId: 'db-walking-lunge', reason: 'Continuous stride lunge alternative.', weightFactor: 0.9 },
    ],
    video: {
      youtubeId: 'hiLF_pF3EJM',
      title: "Stop F*cking Up Bulgarian Split Squats (PROPER FORM!)",
      channel: "ATHLEAN-X™",
      url: "https://www.youtube.com/watch?v=hiLF_pF3EJM",
      keyTakeaway: "Lean torso forward ~15° over the front foot for deeper glute stretch or keep upright for more quad focus.",
    },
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
    hasDemoVideo: true,
    setup: {
      attachment: 'Matched Dumbbells (10–20 kg per hand)',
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
    video: {
      youtubeId: '3XDriUn0udo',
      title: "The ONLY Way You Should Be Doing Lunges! (Build GREAT Legs)",
      channel: "Mind Pump TV",
      url: "https://www.youtube.com/watch?v=3XDriUn0udo",
      keyTakeaway: "Take shoulder-width lateral stride spacing (like standing on train tracks, not a tightrope) for balanced knee tracking.",
    },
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
    safetyCues: ['The 2-second stretched pause transforms calf hypertrophy — resist rushing reps.'],
    alternatives: [
      { exerciseId: 'db-single-leg-calf-raise', reason: 'Unilateral deficit calf raise using one dumbbell & plate.', weightFactor: 0.25 },
    ],
    video: {
      youtubeId: '-qsRtp_PbVM',
      title: "How To FORCE YOUR CALVES To Grow With Smarter Training Methods",
      channel: "Jeff Nippard",
      url: "https://www.youtube.com/watch?v=-qsRtp_PbVM",
      keyTakeaway: "Pause 1–2 full seconds in the deep stretched bottom below the plate block (zero bouncing!) before driving high onto big toes.",
    },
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
      attachment: 'Single Dumbbell (10–25 kg) in same-side hand; free hand braced lightly on rack/wall',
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
    video: {
      youtubeId: 'esdQSIxteQg',
      title: "Do This EVERY Day for Bigger Calves! (ONE MOVE)",
      channel: "ATHLEAN-X™",
      url: "https://www.youtube.com/watch?v=esdQSIxteQg",
      keyTakeaway: "Hold the bottom stretch 1–2 full seconds below the step edge to kill Achilles bounce, keeping the working knee near-straight.",
    },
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
    hasDemoVideo: true,
    setup: {
      pulleyLevel: 'BH Single Column Level 16 (lowest notch)',
      attachment: 'Black Ankle Strap (verified hanging on far-right hook of BH rear rack, IMG_9876)',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Strap cuff snugly above ankle, face the cable column holding the upright with both hands, hinge torso forward ~25°, and brace abs tight.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction: 'Allow working leg to glide smoothly forward until foot passes just beside your stance leg.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction:
          'Drive your heel backward and slightly outward (~15°) by firing your glute; pause 1 second at full hip extension without arching your lower back.',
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
    video: {
      youtubeId: 'SqO-VUEak2M',
      title: "How To Do Cable Kickbacks",
      channel: "PureGym",
      url: "https://www.youtube.com/watch?v=SqO-VUEak2M",
      keyTakeaway: "Extend purely from the hip (~30°–40° sweep back) while locking lower back completely still to isolate the glute.",
    },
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
    video: {
      youtubeId: 'tvzoG7Ua05Y',
      title: "Palloff Press",
      channel: "Life FitnessTraining",
      url: "https://www.youtube.com/watch?v=tvzoG7Ua05Y",
      keyTakeaway: "Press handles straight out from sternum height in a half-squat stance and resist side pull for a strict 2-second hold.",
    },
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
    hasDemoVideo: true,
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
    safetyCues: ['Hips stay completely frozen in space — only the spine flexes and extends.'],
    alternatives: [
      { exerciseId: 'cable-pallof-press', reason: 'Spine-neutral anti-rotation core work.', weightFactor: 0.5 },
      { exerciseId: 'stability-ball-pike', reason: 'Bodyweight stability ball ab burner.', weightFactor: 0 },
    ],
    video: {
      youtubeId: '3qjoXDTuyOE',
      title: "Cable Crunch - Abs / Core Exercise - Bodybuilding.com",
      channel: "Bodybuilding.com",
      url: "https://www.youtube.com/watch?v=3qjoXDTuyOE",
      keyTakeaway: "Lock hips fixed over knees and intentionally round your upper & lower spine downward (\"ribs to pelvis\") rather than bowing at hips.",
    },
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
    hasDemoVideo: true,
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
    video: {
      youtubeId: 'BQsUYSGfJq4',
      title: "Stability Ball Pike with Knee Tuck | Exercise Guide",
      channel: "Bodybuilding.com",
      url: "https://www.youtube.com/watch?v=BQsUYSGfJq4",
      keyTakeaway: "Stay stacked directly over palms, keep legs rigid, and lift hips upward from lower abs without sagging back on the return.",
    },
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
    hasDemoVideo: true,
    setup: {
      attachment: 'Stability Ball + Floor Yoga Mat (IMG_6024 & IMG_9876)',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Lie supine on a yoga mat with calves/heels resting atop the stability ball, arms out at 45° for balance, and bridge hips up into a straight shoulder-to-heel line.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction: 'Extend legs smoothly back out over 2–3 seconds while keeping glutes lifted high off the mat.',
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
    video: {
      youtubeId: 'WNB90xXLEOg',
      title: "Build Your Hamstrings with the Stability Ball Leg Curl",
      channel: "Mind Pump TV",
      url: "https://www.youtube.com/watch?v=WNB90xXLEOg",
      keyTakeaway: "Keep hips continuously bridged high while digging heels into the ball so glutes & hamstrings work simultaneously.",
    },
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
    tempo: 'Steady 10–12% incline',
    startingWeightKg: 10,
    isCardio: true,
    posture: 'cardio-stride',
    hasGeneratedImages: true,
    hasDemoVideo: true,
    setup: {
      notes: 'Any of the 5x Gymost Commercial Treadmills facing the pool (IMG_6023). Log Incline % in kg field & Minutes in reps.',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Set incline to 10–12% and walking speed to 4.8–5.5 km/h; stand completely tall with arms swinging naturally — do NOT hang on the front handrails.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction: 'Land cleanly midfoot on every stride with rhythmic cadence and relaxed shoulders.',
      },
      {
        phase: 'Concentric (Drive)',
        instruction: 'Push off firmly through heel and glutes to hold heart rate steadily in Zone 2 (125–142 bpm).',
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
    video: {
      youtubeId: '9ccVxEvWtpA',
      title: "How to properly walk on incline on a treadmill",
      channel: "VIVEHealthandFitness",
      url: "https://www.youtube.com/watch?v=9ccVxEvWtpA",
      keyTakeaway: "Walk tall hands-free at 10–12% incline; holding front rails slashes incline calorie burn and glute engagement drastically.",
    },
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
    tempo: 'Steady Level 6–9',
    startingWeightKg: 7,
    isCardio: true,
    posture: 'cardio-stride',
    hasGeneratedImages: true,
    hasDemoVideo: true,
    setup: {
      notes: 'Gymost LED Stair Climber beside the Upright Bike (IMG_6026). Log Level in kg field & Minutes in reps.',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Step onto the revolving stairs, start at Level 5–8, keep chest proud with only fingertip touch on rails for balance.',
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
    video: {
      youtubeId: '6mYp_BNYD5Y',
      title: "The ONLY CORRECT way to use the stair master",
      channel: "TylerPath",
      url: "https://www.youtube.com/watch?v=6mYp_BNYD5Y",
      keyTakeaway: "Plant your full foot flat on each step and avoid draping elbows across the console so glutes & quads do 100% of the work.",
    },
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
    tempo: 'Legs → Hips → Arms',
    startingWeightKg: 6,
    isCardio: true,
    posture: 'seated-row',
    hasGeneratedImages: true,
    hasDemoVideo: true,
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
          'Recover cleanly in reverse order: extend Arms first → hinge Hips forward → bend Knees to glide back smoothly.',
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
    video: {
      youtubeId: '4zWu1yuJ0_g',
      title: "Correct Rowing Machine Technique, Improve Your Rowing  | Concept2",
      channel: "concept2usa",
      url: "https://www.youtube.com/watch?v=4zWu1yuJ0_g",
      keyTakeaway: "Sequence the drive strictly Legs -> Hips -> Arms (~60% leg push), then recover Arms -> Hips -> Knees cleanly.",
    },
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
    hasDemoVideo: true,
    setup: {
      attachment: 'BH Rack Landmine Pivot + T-Bar V-Handle (stored behind rack in IMG_9876) + 10 kg plates for max ROM',
      notes: 'Use 10 kg plates instead of 20 kg plates so the bar reaches higher toward your chest.',
    },
    steps: [
      {
        phase: 'Setup & Brace',
        instruction:
          'Straddle the loaded landmine sleeve with feet slightly wider than hip-width, hinge torso to ~45° with flat spine, lock lats, and grip the neutral V-handle.',
      },
      {
        phase: 'Eccentric (Lower)',
        instruction:
          'Lower the weight under 2–3 second control until arms straighten fully and shoulder blades wrap forward without rounding the lower back.',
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
    video: {
      youtubeId: 'j3Igk5nyZE4',
      title: "How To: T-Bar Row",
      channel: "ScottHermanFitness",
      url: "https://www.youtube.com/watch?v=j3Igk5nyZE4",
      keyTakeaway: "Load 10 kg plates instead of 20 kg plates for deeper range of motion; keep a flat 45° hinge and pull handle to lower sternum.",
    },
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
    tempo: 'Steady Level 8–12',
    startingWeightKg: 8,
    isCardio: true,
    posture: 'cardio-stride',
    hasGeneratedImages: true,
    hasDemoVideo: true,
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
        instruction: 'Push and pull rhythmically with upper-body levers while driving through glutes and quads at 60–70 RPM.',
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
    video: {
      youtubeId: 'E15Q3Z9J-Zg',
      title: "Elliptical Workout Tips & Tricks | Fitness How To",
      channel: "PS Fit ",
      url: "https://www.youtube.com/watch?v=E15Q3Z9J-Zg",
      keyTakeaway: "Drive evenly through whole foot (avoid bouncing on toes) and maintain upright neutral spine holding active handles.",
    },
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
    tempo: '80–90 RPM Zone 2',
    startingWeightKg: 8,
    isCardio: true,
    posture: 'cardio-stride',
    hasGeneratedImages: true,
    hasDemoVideo: true,
    setup: {
      seatHeight: 'Set seat so knee retains a slight 15° soft bend at the bottom of the pedal stroke',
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
        instruction: 'Hold steady 80–90 RPM cadence at moderate resistance to flush leg-day lactate and boost blood flow.',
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
    video: {
      youtubeId: 'jhPqTyejY_0',
      title: "How to Correctly & Effectively Use Your Exercise Bike",
      channel: "Sunny Health & Fitness",
      url: "https://www.youtube.com/watch?v=jhPqTyejY_0",
      keyTakeaway: "Set seat height so the knee retains a slight 15° bend at bottom pedal stroke without hip rocking side-to-side.",
    },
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
    tempo: 'Hold 30–45s per stretch',
    startingWeightKg: 0,
    isBodyweight: true,
    isCardio: true,
    posture: 'seated-row',
    hasGeneratedImages: true,
    hasDemoVideo: true,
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
          'Hold each gentle stretch position for 30–45 seconds at 6/10 stretch tension without forcing or bouncing into pain.',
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
    video: {
      youtubeId: 'q3-TkIdXs6Y',
      title: "Planet Fitness Stretching Cage (5 STRETCHES USING THE TRUE STRETCH CAGE!)",
      channel: "KevTheTrainer",
      url: "https://www.youtube.com/watch?v=q3-TkIdXs6Y",
      keyTakeaway: "Move gently into mild tension (never sharp pain) holding each stretch position calmly for 20–30 seconds per side.",
    },
  },

  // =========================================================================
  // EXTERNAL / FULL GYM MODE EXERCISES
  // =========================================================================
  // =========================================================================
  // ABDOMINAL WHEEL, STABILITY BALL & BENCH/FREE-WEIGHT EXPANSION (RIVERSAILS)
  // =========================================================================
  {
    "id": "ab-wheel-rollout",
    "slug": "ab-wheel-rollout",
    "name": "Kneeling Abdominal Wheel Rollout",
    "stationId": "dumbbells-benches",
    "scope": "riversails",
    "splitTags": [
      "push",
      "pull",
      "legs",
      "upper",
      "lower",
      "full_body"
    ],
    "movementPattern": "Anti-Extension Core Rollout",
    "primaryMuscles": [
      "core"
    ],
    "secondaryMuscles": [
      "lats",
      "front_delts"
    ],
    "difficulty": "Intermediate",
    "defaultSets": 3,
    "repRange": [
      8,
      15
    ],
    "defaultRestSeconds": 60,
    "tempo": "3-1-1-0",
    "startingWeightKg": 0,
    "isBodyweight": true,
    "posture": "core-cable",
    "hasGeneratedImages": true,
    "hasDemoVideo": true,
    "setup": {
      "attachment": "Condo Gym Abdominal Wheel (Ab Roller) + Thick Floor Mat under knees",
      "notes": "If full floor rollouts feel heavy on lower back, face a wall 60–80 cm away as a physical range limiter."
    },
    "steps": [
      {
        "phase": "Setup & Brace",
        "instruction": "Kneel on a mat gripping both wheel handles directly beneath shoulders, squeeze glutes hard, and tuck your tailbone under (posterior pelvic tilt) into a hollow brace."
      },
      {
        "phase": "Eccentric (Lower)",
        "instruction": "Brace abs rigid and slowly roll the wheel forward over 3 seconds, letting hips and shoulders travel forward together — stop BEFORE your lower back ever arches."
      },
      {
        "phase": "Concentric (Drive)",
        "instruction": "Keep arms straight and pull back by actively crunching ribcage toward pelvis while keeping your hollow brace rather than sitting hips backward."
      },
      {
        "phase": "Breathe & Reset",
        "instruction": "Inhale lightly before rolling out, hiss air out crisply on the return crunch, and re-tuck your pelvis between every rep."
      }
    ],
    "commonMistakes": [
      "Letting the lumbar spine arch and hips sag downward at full reach (puts painful shear on lower back).",
      "Bending arms or sitting hips back first before shoulders move."
    ],
    "safetyCues": [
      "Only roll out as far as you can preserve a slight rib-down hollow brace — shorten range rather than sagging."
    ],
    "alternatives": [
      {
        "exerciseId": "stability-ball-stir-the-pot",
        "reason": "Lower-impact anti-extension stability ball alternative.",
        "weightFactor": 0
      },
      {
        "exerciseId": "cable-kneeling-crunch",
        "reason": "Loaded spinal flexion crunch if floor/wheel area is busy.",
        "weightFactor": 0
      }
    ],
    video: {
      youtubeId: 'A3uK5TPzHq8',
      title: "Never Do Ab Wheel Rollouts Like This!",
      channel: "ATHLEAN-X™",
      url: "https://www.youtube.com/watch?v=A3uK5TPzHq8",
      keyTakeaway: "Start in a strong posterior pelvic tilt (\"tuck tailbone & squeeze glutes\"); stop immediately before your lower back ever begins to sag.",
    },
  },
  {
    "id": "ab-wheel-oblique-rollout",
    "slug": "ab-wheel-oblique-rollout",
    "name": "Kneeling Oblique Ab Wheel Rollout",
    "stationId": "dumbbells-benches",
    "scope": "riversails",
    "splitTags": [
      "legs",
      "lower",
      "full_body"
    ],
    "movementPattern": "Diagonal Anti-Extension Core",
    "primaryMuscles": [
      "core"
    ],
    "secondaryMuscles": [
      "lats",
      "front_delts"
    ],
    "difficulty": "Intermediate",
    "defaultSets": 3,
    "repRange": [
      8,
      12
    ],
    "defaultRestSeconds": 60,
    "tempo": "3-1-1-0",
    "startingWeightKg": 0,
    "isBodyweight": true,
    "posture": "core-cable",
    "hasGeneratedImages": true,
    "hasDemoVideo": true,
    "setup": {
      "attachment": "Abdominal Wheel (Ab Roller) + Yoga Mat",
      "notes": "Alternating ~30° left and ~30° right rollouts hit obliques and serratus without twisting the lumbar spine."
    },
    "steps": [
      {
        "phase": "Setup & Brace",
        "instruction": "Kneel in tight posterior pelvic tilt with glutes squeezed, wheel directly under chest, and lock your hips facing straight ahead."
      },
      {
        "phase": "Eccentric (Lower)",
        "instruction": "Roll the wheel smoothly forward along a 30° diagonal line toward the left (or right) over 3 seconds while resisting torso twist."
      },
      {
        "phase": "Concentric (Drive)",
        "instruction": "Pull smoothly back to center along the exact same 30° track by firing obliques and abs hard, then switch sides each rep."
      },
      {
        "phase": "Breathe & Reset",
        "instruction": "Exhale through the return to center, inhale cleanly, and re-lock hips square before rolling the opposite diagonal."
      }
    ],
    "commonMistakes": [
      "Rolling too wide at 60°–90°, which strains the shoulder joint instead of loading obliques.",
      "Losing glute squeeze and arching the lower back."
    ],
    "safetyCues": [
      "Use a shallower ~50% reach than straight rollouts until diagonal control feels rock-solid."
    ],
    "alternatives": [
      {
        "exerciseId": "ab-wheel-rollout",
        "reason": "Straight-ahead kneeling ab wheel progression.",
        "weightFactor": 0
      },
      {
        "exerciseId": "cable-pallof-press",
        "reason": "Standing cable anti-rotation oblique builder.",
        "weightFactor": 0
      }
    ],
    video: {
      youtubeId: '5CqQa-u4cq0',
      title: "How to Properly Use an Ab Wheel to Build Your Obliques (Ab Roller Video 1 of 3)",
      channel: "Mind Pump TV",
      url: "https://www.youtube.com/watch?v=5CqQa-u4cq0",
      keyTakeaway: "Maintain locked posterior pelvic tilt while angling ~30° left/right on alternating rollouts to overload obliques safely.",
    },
  },
  {
    "id": "stability-ball-crunch",
    "slug": "stability-ball-crunch",
    "name": "Stability Ball Spinal-Flexion Crunch",
    "stationId": "dumbbells-benches",
    "scope": "riversails",
    "splitTags": [
      "push",
      "legs",
      "lower",
      "full_body"
    ],
    "movementPattern": "Weighted / Extended Spinal Flexion",
    "primaryMuscles": [
      "core"
    ],
    "secondaryMuscles": [],
    "difficulty": "Beginner",
    "defaultSets": 3,
    "repRange": [
      12,
      20
    ],
    "defaultRestSeconds": 45,
    "tempo": "2-0-1-1",
    "startingWeightKg": 0,
    "isBodyweight": true,
    "posture": "core-cable",
    "hasGeneratedImages": true,
    "hasDemoVideo": true,
    "setup": {
      "attachment": "65 cm Purple or 75 cm Bronze Stability Ball (optional light 2.5–5 kg plate or DB at chest)",
      "notes": "Curling over the ball allows deeper thoracic extension (~15°) at the bottom than flat floor crunches."
    },
    "steps": [
      {
        "phase": "Setup & Brace",
        "instruction": "Sit on the ball and walk feet forward until the ball supports your lower-to-mid back, feet planted wide for balance, fingertips lightly behind ears."
      },
      {
        "phase": "Eccentric (Lower)",
        "instruction": "Drape your upper back smoothly backward over the ball curve for a deep abdominal stretch while keeping neck neutral."
      },
      {
        "phase": "Concentric (Drive)",
        "instruction": "Curl your lower ribcage forward toward your pelvis over 1 second (lifting upper torso ~30°–40°) and squeeze abs hard at top for 1 full second."
      },
      {
        "phase": "Breathe & Reset",
        "instruction": "Exhale forcefully at the peak crunch to flatten the stomach wall; inhale deeply into the stretched drape."
      }
    ],
    "commonMistakes": [
      "Pulling forward on the back of your head/neck with your hands.",
      "Rolling hips up and down on the ball instead of flexing the spine cleanly over one stationary pivot."
    ],
    "safetyCues": [
      "Keep eyes focused diagonally upward on the ceiling so cervical spine stays neutral."
    ],
    "alternatives": [
      {
        "exerciseId": "cable-kneeling-crunch",
        "reason": "Heavy cable-loaded ab flexion.",
        "weightFactor": 0
      },
      {
        "exerciseId": "bench-decline-reverse-crunch",
        "reason": "Lower-ab pelvic curl on decline bench.",
        "weightFactor": 0
      }
    ],
    video: {
      youtubeId: 'Imui46JTe7s',
      title: "How To: Ball Crunch",
      channel: "ScottHermanFitness",
      url: "https://www.youtube.com/watch?v=Imui46JTe7s",
      keyTakeaway: "Position lower back over the peak of the ball to pre-stretch abs, then curl ribcage smoothly toward pelvis rather than pulling on neck.",
    },
  },
  {
    "id": "stability-ball-stir-the-pot",
    "slug": "stability-ball-stir-the-pot",
    "name": "Stability Ball Stir-the-Pot Plank",
    "stationId": "dumbbells-benches",
    "scope": "riversails",
    "splitTags": [
      "pull",
      "legs",
      "lower",
      "full_body"
    ],
    "movementPattern": "Dynamic Anti-Extension & Anti-Rotation",
    "primaryMuscles": [
      "core"
    ],
    "secondaryMuscles": [
      "front_delts",
      "glutes"
    ],
    "difficulty": "Intermediate",
    "defaultSets": 3,
    "repRange": [
      10,
      16
    ],
    "defaultRestSeconds": 60,
    "tempo": "Slow Controlled Circles",
    "startingWeightKg": 0,
    "isBodyweight": true,
    "posture": "core-cable",
    "hasGeneratedImages": true,
    "hasDemoVideo": true,
    "setup": {
      "attachment": "65 cm or 75 cm Stability Ball + Rubber Gym Floor",
      "notes": "Log total controlled circles (half clockwise, half counter-clockwise) in the reps field."
    },
    "steps": [
      {
        "phase": "Setup & Brace",
        "instruction": "Clasp hands together with forearms centered on top of the stability ball, step feet back slightly wider than shoulder width into a rigid straight plank."
      },
      {
        "phase": "Eccentric (Lower)",
        "instruction": "Brace glutes and abs at 8/10 tension while slowly circling your forearms forward and out without letting hips sway or dip."
      },
      {
        "phase": "Concentric (Drive)",
        "instruction": "Complete smooth 10–15 cm circles (5–8 clockwise, then 5–8 counter-clockwise) keeping shoulders packed and torso frozen like concrete."
      },
      {
        "phase": "Breathe & Reset",
        "instruction": "Breathe smoothly behind a tight abdominal brace (\"shield breath\") — never hold breath to dizziness."
      }
    ],
    "commonMistakes": [
      "Making huge fast circles where hips flop and lower back arches.",
      "Placing feet together too narrowly, making balance unstable instead of loading core stiffness."
    ],
    "safetyCues": [
      "Widen your foot stance to make the drill easier or narrow feet for an advanced challenge."
    ],
    "alternatives": [
      {
        "exerciseId": "ab-wheel-rollout",
        "reason": "Linear anti-extension rollout using the abdominal wheel.",
        "weightFactor": 0
      },
      {
        "exerciseId": "stability-ball-pike",
        "reason": "Dynamic stability ball lower-ab tuck/pike.",
        "weightFactor": 0
      }
    ],
    video: {
      youtubeId: '2_e4I-brfqs',
      title: "The 3 Best Core Exercises [Do These Every Day]",
      channel: "Squat University",
      url: "https://www.youtube.com/watch?v=2_e4I-brfqs",
      keyTakeaway: "Set forearms on the ball in a rigid plank with squeezed glutes; trace small slow circles keeping torso and pelvis completely frozen.",
    },
  },
  {
    "id": "stability-ball-back-extension",
    "slug": "stability-ball-back-extension",
    "name": "Stability Ball Prone Back Extension",
    "stationId": "dumbbells-benches",
    "scope": "riversails",
    "splitTags": [
      "pull",
      "legs",
      "lower"
    ],
    "movementPattern": "Spinal & Hip Extension",
    "primaryMuscles": [
      "hamstrings",
      "glutes"
    ],
    "secondaryMuscles": [
      "upper_back",
      "core"
    ],
    "difficulty": "Beginner",
    "defaultSets": 3,
    "repRange": [
      12,
      18
    ],
    "defaultRestSeconds": 60,
    "tempo": "2-1-1-1",
    "startingWeightKg": 0,
    "isBodyweight": true,
    "posture": "hinge-rdl",
    "hasGeneratedImages": true,
    "hasDemoVideo": true,
    "setup": {
      "attachment": "65 cm or 75 cm Stability Ball placed with feet braced cleanly against gym baseboard/wall"
    },
    "steps": [
      {
        "phase": "Setup & Brace",
        "instruction": "Anchor soles of your shoes firmly against a wall baseboard, drape lower stomach and hips smoothly over the ball with hands lightly behind head or crossed over chest."
      },
      {
        "phase": "Eccentric (Lower)",
        "instruction": "Fold torso cleanly forward over the curve of the ball under 2-second control to stretch erectors and glutes."
      },
      {
        "phase": "Concentric (Drive)",
        "instruction": "Squeeze glutes and pull shoulder blades slightly back to lift torso smoothly up until head, spine, and legs form a straight line; pause 1 second."
      },
      {
        "phase": "Breathe & Reset",
        "instruction": "Exhale gently at the top straight-line squeeze, inhale cleanly as you drape forward."
      }
    ],
    "commonMistakes": [
      "Hyperextending violently past straight alignment (\"banana back\"), compressing lumbar discs.",
      "Placing feet on slippery rubber without wall anchor."
    ],
    "safetyCues": [
      "Stop torso rise right at neutral straight-line posture — squeeze glutes first on every rep."
    ],
    "alternatives": [
      {
        "exerciseId": "stability-ball-leg-curl",
        "reason": "Supine stability ball hamstring bridge curl.",
        "weightFactor": 0
      },
      {
        "exerciseId": "db-rdl",
        "reason": "Weighted posterior chain hinge.",
        "weightFactor": 0
      }
    ],
    video: {
      youtubeId: 'IWRM3eC2GT0',
      title: "6 Swiss Ball Back Extension",
      channel: "ridgelinefitness",
      url: "https://www.youtube.com/watch?v=IWRM3eC2GT0",
      keyTakeaway: "Anchor feet against the wall or floor, drape hips over the ball, and lift torso strictly to straight-line alignment without hyperextending.",
    },
  },
  {
    "id": "stability-ball-wall-squat",
    "slug": "stability-ball-wall-squat",
    "name": "Stability Ball Wall Squat",
    "posture": "squat",
    "stationId": "dumbbells-benches",
    "scope": "riversails",
    "splitTags": [
      "legs",
      "lower",
      "full_body"
    ],
    "movementPattern": "Supported Knee-Dominant Squat",
    "primaryMuscles": [
      "quads",
      "glutes"
    ],
    "secondaryMuscles": [
      "core"
    ],
    "difficulty": "Beginner",
    "defaultSets": 3,
    "repRange": [
      12,
      16
    ],
    "defaultRestSeconds": 60,
    "tempo": "3-1-1-0",
    "startingWeightKg": 0,
    "isPerHand": true,
    "hasGeneratedImages": true,
    "hasDemoVideo": true,
    "setup": {
      "attachment": "65 cm or 75 cm Stability Ball pinned against smooth gym wall + optional light Dumbbells (0–10 kg/hand)"
    },
    "steps": [
      {
        "phase": "Setup & Brace",
        "instruction": "Pin the ball behind your mid/lower back against a smooth wall, walk feet forward ~30–40 cm shoulder-width apart, and brace chest tall."
      },
      {
        "phase": "Eccentric (Lower)",
        "instruction": "Roll smoothly down the wall over 3 seconds until thighs sit parallel to the floor and shins remain vertical (~90° knees)."
      },
      {
        "phase": "Concentric (Drive)",
        "instruction": "Pause cleanly 1 second at parallel depth without relaxing tension, then drive upward through full feet back to standing."
      },
      {
        "phase": "Breathe & Reset",
        "instruction": "Inhale into brace during the descent, exhale crisply on the stand."
      }
    ],
    "commonMistakes": [
      "Placing feet too close to the wall so heels lift off the floor at depth.",
      "Bouncing rapidly out of the bottom pause."
    ],
    "safetyCues": [
      "Ideal knee-friendly quad burnout finisher or active-recovery lower squat; hold dumbbells at sides to progress."
    ],
    "alternatives": [
      {
        "exerciseId": "db-goblet-squat",
        "reason": "Free-standing quad-focused dumbbell squat.",
        "weightFactor": 1.5
      },
      {
        "exerciseId": "life-fitness-leg-extension",
        "reason": "Machine quad isolation.",
        "weightFactor": 3
      }
    ],
    video: {
      youtubeId: 'dxWQgMpEFjs',
      title: "Stability Ball:  Wall Squat",
      channel: "K-State Extension",
      url: "https://www.youtube.com/watch?v=dxWQgMpEFjs",
      keyTakeaway: "Pin ball between mid-back and smooth gym wall with feet stepped forward; lower smoothly until thighs reach parallel.",
    },
  },
  {
    "id": "db-arnold-press",
    "slug": "db-arnold-press",
    "name": "Seated Dumbbell Arnold Press",
    "stationId": "dumbbells-benches",
    "scope": "riversails",
    "splitTags": [
      "push",
      "upper"
    ],
    "movementPattern": "Rotational Vertical Press",
    "primaryMuscles": [
      "front_delts",
      "side_delts"
    ],
    "secondaryMuscles": [
      "triceps",
      "upper_chest"
    ],
    "difficulty": "Intermediate",
    "defaultSets": 3,
    "repRange": [
      8,
      12
    ],
    "defaultRestSeconds": 90,
    "tempo": "2-0-1-0",
    "startingWeightKg": 10,
    "isPerHand": true,
    "posture": "overhead-press",
    "hasGeneratedImages": true,
    "hasDemoVideo": true,
    "setup": {
      "benchAngle": "80° High Incline (upright support notch on Adjustable Bench)",
      "attachment": "Matched Aspire or Gymost Dumbbells (logged weight = per hand)"
    },
    "steps": [
      {
        "phase": "Setup & Brace",
        "instruction": "Sit tall against the upright backrest holding dumbbells in front of upper chest with palms facing toward your chin and elbows tucked forward."
      },
      {
        "phase": "Eccentric (Lower)",
        "instruction": "Reverse the smooth arc under 2-second control, rotating wrists inward back to palms-facing position right at collarbone height."
      },
      {
        "phase": "Concentric (Drive)",
        "instruction": "Open elbows outward as you press smoothly overhead, rotating palms cleanly forward so thumbs face inward at near-lockout without shrugging."
      },
      {
        "phase": "Breathe & Reset",
        "instruction": "Exhale through the top press rotation, inhale smoothly as dumbbells return in front of chest."
      }
    ],
    "commonMistakes": [
      "Clanking dumbbells at the bottom or top, losing deltoid tension.",
      "Rushing the wrist rotation instead of moving shoulders smoothly through external rotation."
    ],
    "safetyCues": [
      "Choose ~20% lighter dumbbells than standard seated shoulder press to keep rotator cuffs silky."
    ],
    "alternatives": [
      {
        "exerciseId": "db-seated-shoulder-press",
        "reason": "Heavier scapular-plane dumbbell press.",
        "weightFactor": 1.2
      },
      {
        "exerciseId": "life-fitness-shoulder-press",
        "reason": "Guided selectorized overhead press.",
        "weightFactor": 2.5
      }
    ],
    video: {
      youtubeId: 'ris9tKqMwgU',
      title: "Stop F*cking Up The Arnold Press (PROPER FORM!)",
      channel: "ATHLEAN-X™",
      url: "https://www.youtube.com/watch?v=ris9tKqMwgU",
      keyTakeaway: "Start palms facing your chest with elbows forward, then rotate cleanly overhead to pronated grip in a fluid shoulder-friendly arc.",
    },
  },
  {
    "id": "db-chest-pullover",
    "slug": "db-chest-pullover",
    "name": "Flat Bench Dumbbell Pullover",
    "stationId": "dumbbells-benches",
    "scope": "riversails",
    "splitTags": [
      "push",
      "pull",
      "upper"
    ],
    "movementPattern": "Overhead Shoulder Extension",
    "primaryMuscles": [
      "chest",
      "lats"
    ],
    "secondaryMuscles": [
      "triceps",
      "core"
    ],
    "difficulty": "Intermediate",
    "defaultSets": 3,
    "repRange": [
      10,
      15
    ],
    "defaultRestSeconds": 75,
    "tempo": "3-1-1-0",
    "startingWeightKg": 16,
    "posture": "flat-press",
    "hasGeneratedImages": true,
    "hasDemoVideo": true,
    "setup": {
      "benchAngle": "0° Flat Adjustable Bench (lying lengthwise or upper-back across bench)",
      "attachment": "Single Gymost Dumbbell (14–25 kg) cupped with both palms beneath inner top bell plate"
    },
    "steps": [
      {
        "phase": "Setup & Brace",
        "instruction": "Lie firmly along a flat bench with feet planted wide, press one dumbbell vertically above upper chest with both palms flat under the top plates and a fixed 15° elbow bend."
      },
      {
        "phase": "Eccentric (Lower)",
        "instruction": "Keep ribcage braced lightly down and lower the dumbbell slowly in a wide overhead arc behind your head over 3 seconds for a deep lat and lower-pec stretch."
      },
      {
        "phase": "Concentric (Drive)",
        "instruction": "Pull strongly downward from lats and lower pecs along the exact same arc, stopping right over upper chest/chin level where peak tension still holds."
      },
      {
        "phase": "Breathe & Reset",
        "instruction": "Inhale steadily into the deep overhead stretch, exhale crisply on the pull back over your chest."
      }
    ],
    "commonMistakes": [
      "Pulling the dumbbell past chin height over stomach where vertical gravity tension vanishes.",
      "Turning the pullover into an elbow-bending skullcrusher."
    ],
    "safetyCues": [
      "Test grip on both inner plates tightly over chest before lowering backward behind your head."
    ],
    "alternatives": [
      {
        "exerciseId": "cable-straight-arm-pulldown",
        "reason": "Standing constant-tension cable pullover.",
        "weightFactor": 1
      },
      {
        "exerciseId": "cable-mid-chest-fly",
        "reason": "Horizontal chest adduction isolation.",
        "weightFactor": 0.7
      }
    ],
    video: {
      youtubeId: '5YStMv6m2g8',
      title: "Dumbbell Pullover: Chest or Back Exercise?",
      channel: "Muscle & Strength",
      url: "https://www.youtube.com/watch?v=5YStMv6m2g8",
      keyTakeaway: "Lie lengthwise or across bench with hips slightly dropped, keeping a slight fixed elbow bend to stretch pecs & lats deeply behind your head.",
    },
  },
  {
    "id": "db-supinating-curl",
    "slug": "db-supinating-curl",
    "name": "Standing Supinating Dumbbell Biceps Curl",
    "stationId": "dumbbells-benches",
    "scope": "riversails",
    "splitTags": [
      "pull",
      "upper",
      "full_body"
    ],
    "movementPattern": "Elbow Flexion + Supination",
    "primaryMuscles": [
      "biceps"
    ],
    "secondaryMuscles": [
      "forearms"
    ],
    "difficulty": "Beginner",
    "defaultSets": 3,
    "repRange": [
      8,
      12
    ],
    "defaultRestSeconds": 60,
    "tempo": "2-0-1-1",
    "startingWeightKg": 10,
    "isPerHand": true,
    "posture": "biceps-curl",
    "hasGeneratedImages": true,
    "hasDemoVideo": true,
    "setup": {
      "attachment": "Matched Aspire (6–10 kg) or Gymost (12–16 kg) Dumbbells (logged weight = per hand)"
    },
    "steps": [
      {
        "phase": "Setup & Brace",
        "instruction": "Stand tall with feet hip-width, abs braced, holding dumbbells alongside outer thighs with palms neutral facing inward."
      },
      {
        "phase": "Eccentric (Lower)",
        "instruction": "Lower dumbbells over 2–3 full seconds back down to thighs, rotating smoothly back to neutral at the bottom."
      },
      {
        "phase": "Concentric (Drive)",
        "instruction": "Curl upward while twisting your pinkies outward and up (strong supination) until forearms reach upper biceps squeeze; keep elbows pinned near sides."
      },
      {
        "phase": "Breathe & Reset",
        "instruction": "Exhale at peak supinated contraction, inhale cleanly during the controlled descent."
      }
    ],
    "commonMistakes": [
      "Rocking hips and lower back to swing heavy dumbbells upward.",
      "Skipping active pinky supination at mid-curl."
    ],
    "safetyCues": [
      "Perform seated on a 85° upright bench to eliminate any lower-back body English cleanly."
    ],
    "alternatives": [
      {
        "exerciseId": "db-incline-biceps-curl",
        "reason": "45° incline curl for stretched long-head biceps bias.",
        "weightFactor": 0.85
      },
      {
        "exerciseId": "cable-biceps-curl",
        "reason": "Constant-tension cable curl.",
        "weightFactor": 1.5
      }
    ],
    video: {
      youtubeId: 'yTWO2th-RIY',
      title: "Stop Doing Dumbbell Bicep Curls Like This!",
      channel: "ATHLEAN-X™",
      url: "https://www.youtube.com/watch?v=yTWO2th-RIY",
      keyTakeaway: "Start with neutral palms and twist pinkies strongly upward past 90° elbow flexion to maximize biceps supination torque.",
    },
  },
  {
    "id": "db-concentration-curl",
    "slug": "db-concentration-curl",
    "name": "Seated Bench Dumbbell Concentration Curl",
    "stationId": "dumbbells-benches",
    "scope": "riversails",
    "splitTags": [
      "pull",
      "upper"
    ],
    "movementPattern": "Strict Unilateral Elbow Flexion",
    "primaryMuscles": [
      "biceps"
    ],
    "secondaryMuscles": [
      "forearms"
    ],
    "difficulty": "Beginner",
    "defaultSets": 3,
    "repRange": [
      10,
      15
    ],
    "defaultRestSeconds": 45,
    "tempo": "2-0-1-1",
    "startingWeightKg": 9,
    "isPerHand": true,
    "posture": "biceps-curl",
    "hasGeneratedImages": true,
    "hasDemoVideo": true,
    "setup": {
      "benchAngle": "0° Flat Adjustable Bench edge",
      "attachment": "Single Aspire 7–10 kg or Gymost 12 kg Dumbbell"
    },
    "steps": [
      {
        "phase": "Setup & Brace",
        "instruction": "Sit on the end of a flat bench with legs wide, hinge slightly forward, and press the back of your working upper arm solidly into your inner thigh."
      },
      {
        "phase": "Eccentric (Lower)",
        "instruction": "Lower the dumbbell smoothly straight down over 2–3 seconds to full biceps stretch while your upper arm stays glued to your inner leg."
      },
      {
        "phase": "Concentric (Drive)",
        "instruction": "Curl upward toward your shoulder while twisting your pinky up at the top; hold a hard 1-second biceps peak contraction."
      },
      {
        "phase": "Breathe & Reset",
        "instruction": "Exhale through the peak curl, inhale slowly down; complete all reps on weak arm first before switching."
      }
    ],
    "commonMistakes": [
      "Pulling torso upright with the back to heave heavier weight.",
      "Letting elbow slide off the inner thigh."
    ],
    "safetyCues": [
      "Zero momentum allowed — great high-focus finisher when cables are occupied."
    ],
    "alternatives": [
      {
        "exerciseId": "db-incline-biceps-curl",
        "reason": "Bilateral stretched biceps curl on incline bench.",
        "weightFactor": 1
      },
      {
        "exerciseId": "cable-biceps-curl",
        "reason": "Standing low-pulley cable curl.",
        "weightFactor": 1.6
      }
    ],
    video: {
      youtubeId: 'Jvj2wV0vOYU',
      title: "How To: Dumbbell Concentration Curl",
      channel: "ScottHermanFitness",
      url: "https://www.youtube.com/watch?v=Jvj2wV0vOYU",
      keyTakeaway: "Brace back of working triceps firmly inside your thigh so zero body momentum assists the peak biceps contraction.",
    },
  },
  {
    "id": "db-overhead-triceps-extension",
    "slug": "db-overhead-triceps-extension",
    "name": "Seated Bench Dumbbell Overhead Triceps Extension",
    "stationId": "dumbbells-benches",
    "scope": "riversails",
    "splitTags": [
      "push",
      "upper"
    ],
    "movementPattern": "Overhead Elbow Extension",
    "primaryMuscles": [
      "triceps"
    ],
    "secondaryMuscles": [
      "core"
    ],
    "difficulty": "Beginner",
    "defaultSets": 3,
    "repRange": [
      10,
      15
    ],
    "defaultRestSeconds": 60,
    "tempo": "3-1-1-0",
    "startingWeightKg": 14,
    "posture": "triceps-overhead",
    "hasGeneratedImages": true,
    "hasDemoVideo": true,
    "setup": {
      "benchAngle": "80° Upright Adjustable Bench backrest (short pad supports mid-back without blocking dumbbell behind head)",
      "attachment": "Single Gymost Dumbbell (12–25 kg) cupped with overlapping thumbs/palms under top plate"
    },
    "steps": [
      {
        "phase": "Setup & Brace",
        "instruction": "Sit tall against the upright pad, brace ribcage down, cup a single dumbbell underneath its top hex/round head, and press it overhead with elbows pointed forward-upward."
      },
      {
        "phase": "Eccentric (Lower)",
        "instruction": "Hinge strictly at the elbows over 3 seconds, lowering the dumbbell cleanly behind your neck until forearms touch biceps for maximum long-head stretch."
      },
      {
        "phase": "Concentric (Drive)",
        "instruction": "Press smoothly straight up through your palms to near-lockout without letting elbows flare wide out to the sides."
      },
      {
        "phase": "Breathe & Reset",
        "instruction": "Inhale into the deep stretch behind neck, exhale crisply through top extension."
      }
    ],
    "commonMistakes": [
      "Flaring elbows out 90° and arching lower back violently.",
      "Setting seat backrest too high so the dumbbell hits the top of the bench pad."
    ],
    "safetyCues": [
      "Use the silver/brown bench on its upright notch so the headrest clears your forearms behind neck."
    ],
    "alternatives": [
      {
        "exerciseId": "cable-overhead-rope-extension",
        "reason": "Smooth constant cable tension behind neck.",
        "weightFactor": 0.9
      },
      {
        "exerciseId": "db-lying-skullcrusher",
        "reason": "Horizontal bench two-dumbbell triceps extension.",
        "weightFactor": 0.6
      }
    ],
    video: {
      youtubeId: 'YbX7Wd8jQ-Q',
      title: "How To: Dumbbell Seated Overhead Tricep Extension",
      channel: "ScottHermanFitness",
      url: "https://www.youtube.com/watch?v=YbX7Wd8jQ-Q",
      keyTakeaway: "Keep elbows pointed forward-upward (not flared wide) while lowering the cupped dumbbell deeply behind your neck for maximum long-head stretch.",
    },
  },
  {
    "id": "db-step-up",
    "slug": "db-step-up",
    "name": "Dumbbell Bench Step-Up",
    "stationId": "dumbbells-benches",
    "scope": "riversails",
    "splitTags": [
      "legs",
      "lower",
      "full_body"
    ],
    "movementPattern": "Unilateral Vertical Step",
    "primaryMuscles": [
      "quads",
      "glutes"
    ],
    "secondaryMuscles": [
      "hamstrings",
      "core"
    ],
    "difficulty": "Intermediate",
    "defaultSets": 3,
    "repRange": [
      8,
      12
    ],
    "defaultRestSeconds": 75,
    "tempo": "3-0-1-0",
    "startingWeightKg": 10,
    "isPerHand": true,
    "posture": "split-squat",
    "hasGeneratedImages": true,
    "hasDemoVideo": true,
    "setup": {
      "benchAngle": "0° Flat Heavy Bench locked steadily against rubber floor (clear space in front)",
      "attachment": "Matched Aspire or Gymost Dumbbells at sides (logged weight = per hand)"
    },
    "steps": [
      {
        "phase": "Setup & Brace",
        "instruction": "Plant one entire working foot flat near the center of the flat bench, lean torso slightly forward ~15° over lead knee, and hold dumbbells steadily at sides."
      },
      {
        "phase": "Eccentric (Lower)",
        "instruction": "Lower yourself back toward the floor over 3 full seconds completely under lead-leg control — tap floor gently rather than crashing down."
      },
      {
        "phase": "Concentric (Drive)",
        "instruction": "Drive strictly through the mid-foot & heel of the top leg to stand smoothly upright on the bench without pushing off the trailing toes."
      },
      {
        "phase": "Breathe & Reset",
        "instruction": "Exhale through the upward stand, inhale slowly during the 3-second lowering; complete all reps on one leg before switching."
      }
    ],
    "commonMistakes": [
      "Pushing explosively off the back foot calf on the floor instead of pulling through the lead quad/glute.",
      "Plopping down rapidly on the eccentric descent."
    ],
    "safetyCues": [
      "Verify the adjustable bench locking pins are completely engaged so the pad stays rigid underfoot."
    ],
    "alternatives": [
      {
        "exerciseId": "db-bulgarian-split-squat",
        "reason": "Stationary rear-foot elevated split squat.",
        "weightFactor": 1
      },
      {
        "exerciseId": "db-walking-lunge",
        "reason": "Floor alternating dumbbell lunge.",
        "weightFactor": 1
      }
    ],
    video: {
      youtubeId: '7AtIjR-QqVA',
      title: "Dumbbell Step Ups - Leg Exercise - Bodybuilding.com",
      channel: "Bodybuilding.com",
      url: "https://www.youtube.com/watch?v=7AtIjR-QqVA",
      keyTakeaway: "Drive almost exclusively through the heel of your elevated foot and control the slow 3-second lowering without pushing off the back toes.",
    },
  },
  {
    "id": "db-hip-thrust",
    "slug": "db-hip-thrust",
    "name": "Bench Dumbbell Hip Thrust",
    "stationId": "dumbbells-benches",
    "scope": "riversails",
    "splitTags": [
      "legs",
      "lower",
      "full_body"
    ],
    "movementPattern": "Loaded Horizontal Hip Extension",
    "primaryMuscles": [
      "glutes"
    ],
    "secondaryMuscles": [
      "hamstrings",
      "core"
    ],
    "difficulty": "Beginner",
    "defaultSets": 3,
    "repRange": [
      10,
      15
    ],
    "defaultRestSeconds": 90,
    "tempo": "2-1-1-1",
    "startingWeightKg": 20,
    "posture": "hinge-rdl",
    "hasGeneratedImages": true,
    "hasDemoVideo": true,
    "setup": {
      "benchAngle": "0° Flat Heavy Bench anchored securely against wall or Smith base",
      "attachment": "Heavy Gymost 20–30 kg Dumbbell balanced across hip crease (place folded floor mat over thighs for comfort)"
    },
    "steps": [
      {
        "phase": "Setup & Brace",
        "instruction": "Place lower shoulder blades across the bench edge, position feet hip-width so shins stand vertical (90° knees) at the top, keep chin gently tucked forward, and rest dumbbell across hip crease."
      },
      {
        "phase": "Eccentric (Lower)",
        "instruction": "Pivot cleanly around the bench edge to lower hips under 2-second control while keeping ribs down and torso stiff (hinging as one rigid plank)."
      },
      {
        "phase": "Concentric (Drive)",
        "instruction": "Drive forcefully through heels, tilting pelvis slightly back into a full flat bridge squeeze — hold glutes locked tight for 1 full second."
      },
      {
        "phase": "Breathe & Reset",
        "instruction": "Exhale crisply into the 1-second top glute squeeze; inhale smoothly during the drop."
      }
    ],
    "commonMistakes": [
      "Flaring ribs and hyperextending the lower back at top instead of posterior pelvic tuck.",
      "Placing feet too close (quads dominate) or too far (hamstrings cramp)."
    ],
    "safetyCues": [
      "Brace the adjustable bench flush against the rack/wall so it can never slide backward mid-set."
    ],
    "alternatives": [
      {
        "exerciseId": "cable-glute-kickback",
        "reason": "Unilateral cable glute isolation.",
        "weightFactor": 0.4
      },
      {
        "exerciseId": "db-rdl",
        "reason": "Standing loaded posterior-chain hip hinge.",
        "weightFactor": 0.8
      }
    ],
    video: {
      youtubeId: '29OfN4ztW_g',
      title: "Dumbbell Hip Thrust (FULL TUTORIAL) - Glute Exercises for Beginners",
      channel: "Mike Dewar | J2FIT Strength & Conditioning",
      url: "https://www.youtube.com/watch?v=29OfN4ztW_g",
      keyTakeaway: "Anchor lower shoulder blades just over the bench edge, keep chin tucked gently forward, and lock out glutes hard with vertical shins at top.",
    },
  },
  {
    "id": "bench-decline-reverse-crunch",
    "slug": "bench-decline-reverse-crunch",
    "name": "Decline Bench Reverse Crunch",
    "stationId": "dumbbells-benches",
    "scope": "riversails",
    "splitTags": [
      "legs",
      "lower",
      "pull"
    ],
    "movementPattern": "Lower-Ab Pelvic Flexion",
    "primaryMuscles": [
      "core"
    ],
    "secondaryMuscles": [],
    "difficulty": "Intermediate",
    "defaultSets": 3,
    "repRange": [
      10,
      18
    ],
    "defaultRestSeconds": 60,
    "tempo": "2-0-1-1",
    "startingWeightKg": 0,
    "isBodyweight": true,
    "posture": "core-cable",
    "hasGeneratedImages": true,
    "hasDemoVideo": true,
    "setup": {
      "benchAngle": "Black Adjustable Bench set on light -15° Decline or 0° Flat (grip behind head at top roller pad)",
      "attachment": "Black Decline/Adjustable Bench with Leg Rollers (hands hold top roller bars securely)"
    },
    "steps": [
      {
        "phase": "Setup & Brace",
        "instruction": "Lie face-up with head near the elevated leg-roller end, grip the top roller pad or bench frame firmly overhead, and bend knees slightly with legs raised."
      },
      {
        "phase": "Eccentric (Lower)",
        "instruction": "Unroll your lower spine smoothly back onto the bench vertebra-by-vertebra over 2–3 seconds, stopping with legs hovering ~45° before lumbar arches."
      },
      {
        "phase": "Concentric (Drive)",
        "instruction": "Curl knees toward your forehead AND intentionally peel your tailbone/hips up off the pad toward your ribs — hold 1 second squeeze in lower abs."
      },
      {
        "phase": "Breathe & Reset",
        "instruction": "Exhale forcefully as hips peel off the pad, inhale calmly during the controlled unroll."
      }
    ],
    "commonMistakes": [
      "Keeping hips glued to the bench and swinging legs up and down (trains hip flexors, not abs).",
      "Dropping legs all the way down violently and arching lower back."
    ],
    "safetyCues": [
      "Start on the flat 0° setting before angling into the steeper -15° decline."
    ],
    "alternatives": [
      {
        "exerciseId": "stability-ball-pike",
        "reason": "Stability ball lower-ab pike.",
        "weightFactor": 0
      },
      {
        "exerciseId": "stability-ball-crunch",
        "reason": "Full-range thoracic crunch over stability ball.",
        "weightFactor": 0
      }
    ],
    video: {
      youtubeId: 'fhrkw1aaP8k',
      title: "Lower Ab Exercise Mistakes (REVERSE CRUNCH!)",
      channel: "ATHLEAN-X™",
      url: "https://www.youtube.com/watch?v=fhrkw1aaP8k",
      keyTakeaway: "Grip behind head at the top pad and curl knees AND lower spine/pelvis up off the bench instead of merely swinging legs up and down.",
    },
  },
  {
    "id": "db-shrug",
    "slug": "db-shrug",
    "name": "Chest-Supported Incline Dumbbell Shrug",
    "stationId": "dumbbells-benches",
    "scope": "riversails",
    "splitTags": [
      "pull",
      "upper"
    ],
    "movementPattern": "Scapular Elevation / Upper Back",
    "primaryMuscles": [
      "traps",
      "upper_back"
    ],
    "secondaryMuscles": [
      "forearms"
    ],
    "difficulty": "Beginner",
    "defaultSets": 3,
    "repRange": [
      12,
      18
    ],
    "defaultRestSeconds": 60,
    "tempo": "2-1-1-1",
    "startingWeightKg": 18,
    "isPerHand": true,
    "posture": "seated-row",
    "hasGeneratedImages": true,
    "hasDemoVideo": true,
    "setup": {
      "benchAngle": "30° Low Incline Bench (chest-supported prone stance)",
      "attachment": "Heavy Gymost Dumbbells (16–30 kg per hand)"
    },
    "steps": [
      {
        "phase": "Setup & Brace",
        "instruction": "Lie chest-down on a 30° incline bench with toes braced firmly on the floor and heavy dumbbells hanging straight downward beside the pad."
      },
      {
        "phase": "Eccentric (Lower)",
        "instruction": "Allow traps and shoulder blades to glide all the way down and forward over 2 seconds into a deep upper-trap stretch."
      },
      {
        "phase": "Concentric (Drive)",
        "instruction": "Shrug shoulders upward and slightly back toward your ears along the inclined bench angle (not rolling in circles); hold 1 full second at peak squeeze."
      },
      {
        "phase": "Breathe & Reset",
        "instruction": "Exhale through the top 1-second trap squeeze, inhale into the deep stretched hang."
      }
    ],
    "commonMistakes": [
      "Rolling shoulders in big circles (adds rotator-cuff grinding with zero extra trap growth).",
      "Bending elbows into mini curls."
    ],
    "safetyCues": [
      "Using the 30° incline pad aligns perfectly with upper & middle trap fiber orientation without cervical strain."
    ],
    "alternatives": [
      {
        "exerciseId": "db-chest-supported-row",
        "reason": "Full horizontal incline bench row.",
        "weightFactor": 0.9
      },
      {
        "exerciseId": "landmine-tbar-row",
        "reason": "Heavy mid-back and trap compound row.",
        "weightFactor": 1.4
      }
    ],
    video: {
      youtubeId: 'VXwCPj1U1a4',
      title: "Chest Supported Incline Shrug",
      channel: "Testosterone Nation",
      url: "https://www.youtube.com/watch?v=VXwCPj1U1a4",
      keyTakeaway: "Shrug slightly upward and back toward your ears along the fiber line of upper traps while leaning 30° chest-supported on the bench.",
    },
  },
  {
    "id": "db-front-raise",
    "slug": "db-front-raise",
    "name": "Seated Incline Dumbbell Y-Front Raise",
    "stationId": "dumbbells-benches",
    "scope": "riversails",
    "splitTags": [
      "push",
      "upper"
    ],
    "movementPattern": "Shoulder Flexion / Upper Chest",
    "primaryMuscles": [
      "front_delts"
    ],
    "secondaryMuscles": [
      "upper_chest",
      "side_delts"
    ],
    "difficulty": "Beginner",
    "defaultSets": 3,
    "repRange": [
      12,
      15
    ],
    "defaultRestSeconds": 45,
    "tempo": "2-0-1-1",
    "startingWeightKg": 6,
    "isPerHand": true,
    "posture": "lateral-raise",
    "hasGeneratedImages": true,
    "hasDemoVideo": true,
    "setup": {
      "benchAngle": "75°–80° High Incline Bench (back anchored against pad to prevent body swing)",
      "attachment": "Aspire 4–8 kg Dumbbells (logged weight = per hand)"
    },
    "steps": [
      {
        "phase": "Setup & Brace",
        "instruction": "Sit tall anchored against the high incline pad holding light dumbbells beside hips with palms neutral or slightly pronated and soft elbow bend."
      },
      {
        "phase": "Eccentric (Lower)",
        "instruction": "Lower dumbbells smoothly over 2–3 seconds back beside hips without bouncing or letting tension vanish."
      },
      {
        "phase": "Concentric (Drive)",
        "instruction": "Raise arms forward and slightly outward (~25° Y-angle) until dumbbells reach eye height without shrugging your upper traps."
      },
      {
        "phase": "Breathe & Reset",
        "instruction": "Exhale smoothly at top shoulder height, inhale during the slow descent."
      }
    ],
    "commonMistakes": [
      "Swinging heavy weight up using lower-back arch momentum.",
      "Turning palms downward sharply at top (impingement risk)."
    ],
    "safetyCues": [
      "Use modest weight from the 1–10 kg Aspire tower — front delts already get heavy pressing stimulus."
    ],
    "alternatives": [
      {
        "exerciseId": "db-lateral-raise",
        "reason": "Side-delt isolation from the Aspire tower.",
        "weightFactor": 1
      },
      {
        "exerciseId": "db-arnold-press",
        "reason": "Compound front & side delt bench press.",
        "weightFactor": 1.6
      }
    ],
    video: {
      youtubeId: '-t7fuZ0KhDA',
      title: "How To: Dumbbell Front Raise",
      channel: "ScottHermanFitness",
      url: "https://www.youtube.com/watch?v=-t7fuZ0KhDA",
      keyTakeaway: "Raise dumbbells smoothly in a slight Y-angle with thumbs slightly up and zero lower-back sway, stopping at eye/shoulder height.",
    },
  },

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
          'Wedge bar securely across upper traps, grip narrow enough to lock upper back tight, unrack cleanly with 2 small steps back, and take a 360° diaphragmatic brace.',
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
    video: {
      youtubeId: 'bEv6CCg2BC8',
      title: "How To Get A Huge Squat With Perfect Technique (Fix Mistakes)",
      channel: "Jeff Nippard",
      url: "https://www.youtube.com/watch?v=bEv6CCg2BC8",
      keyTakeaway: "Brace 360° core breath before descending, track knees over toes, and sink hip crease cleanly below top of knees.",
    },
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
      benchAngle: '0° Competition Flat Bench in Power Rack with safety pins',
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
    video: {
      youtubeId: 'vcBig73ojpE',
      title: "How To Get A Huge Bench Press with Perfect Technique",
      channel: "Jeff Nippard",
      url: "https://www.youtube.com/watch?v=vcBig73ojpE",
      keyTakeaway: "Retract & depress shoulder blades into the pad, use slight leg drive, and lower barbell with a J-curve touch on lower chest.",
    },
  },
  {
    id: 'ext-45-leg-press',
    slug: 'ext-45-leg-press',
    name: '45° Plate-Loaded Leg Press',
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
          'Press smoothly upward through full foot to ~95% extension — NEVER snap knees into hard hyperextension.',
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
    video: {
      youtubeId: 'B6rGDcfyPto',
      title: "How To Leg Press For Best Quad Growth | Targeting The Muscle Series",
      channel: "Renaissance Periodization",
      url: "https://www.youtube.com/watch?v=B6rGDcfyPto",
      keyTakeaway: "Set feet low/mid on sled without letting lower back or tailbone peel off the pad at bottom depth.",
    },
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
    safetyCues: ['Never snap into straight-arm bottom under heavy load — control the final 15 degrees carefully.'],
    alternatives: [
      { exerciseId: 'cable-biceps-curl', reason: 'Riversails low-pulley strict curl.', weightFactor: 0.7 },
      { exerciseId: 'db-incline-biceps-curl', reason: 'Stretch-biased biceps curl.', weightFactor: 0.4 },
    ],
    video: {
      youtubeId: 'sxA__DoLsgo',
      title: "EZ Bar Preacher Curl",
      channel: "Renaissance Periodization",
      url: "https://www.youtube.com/watch?v=sxA__DoLsgo",
      keyTakeaway: "Anchor armpits high over the pad edge and control the bottom 15° smoothly without snapping elbows into hyperextension.",
    },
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
      attachment: '16–24 kg Kettlebell placed 30 cm ahead of feet for hike start',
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
    video: {
      youtubeId: '2gXtvqLa_T8',
      title: "Correctly Perform Kettlebell Swings!",
      channel: "Squat University",
      url: "https://www.youtube.com/watch?v=2gXtvqLa_T8",
      keyTakeaway: "Make it a crisp hip hinge, not a squat — hike high between thighs and snap hips upright so the bell floats at chest height.",
    },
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
        instruction: 'Extend lever arms slowly forward over 2–3 seconds to maximize lat & mid-back stretch.',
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
    video: {
      youtubeId: 'p8xv01t5mtk',
      title: "How to do Chest Supported Hammer Strength Row for the Lats",
      channel: "TylerPath",
      url: "https://www.youtube.com/watch?v=p8xv01t5mtk",
      keyTakeaway: "Keep lower sternum braced flat against the chest pad while driving elbows cleanly down toward hips.",
    },
  },
];

export const EXERCISE_MAP: Record<string, Exercise> = EXERCISES.reduce((acc, ex) => {
  acc[ex.id] = ex;
  return acc;
}, {} as Record<string, Exercise>);

export function getAvailableExercises(externalGymMode: boolean): Exercise[] {
  return EXERCISES.filter((ex) => externalGymMode || ex.scope === 'riversails');
}
