import type { EquipmentStation, GymScope, StationId } from '../types/gym';

/**
 * Exact equipment inventory audited from the 24 Riversails Condominium Gym photos
 * (IMG_6023 through IMG_9964) plus toggleable External / Full Gym stations.
 */

// Life Fitness Optima Dual Series stack visible in IMG_9914:
// 15 lb increments from 15 to 195 lbs -> rounded to practical 0.5 kg steps
export const LIFE_FITNESS_STACK_KG = [
  7, 13.5, 20.5, 27, 34, 41, 47.5, 54.5, 61, 68, 75, 81.5, 88.5,
];

// BH Fitness Dual-Cable Functional Trainer stack (IMG_6032, IMG_9915):
// 2:1 pulley ratio feel, ~2.5 kg effective felt steps per side up to 45 kg effective (90 kg stack)
export const BH_CABLE_EFFECTIVE_KG = [
  2.5, 5, 7.5, 10, 12.5, 15, 17.5, 20, 22.5, 25, 27.5, 30, 32.5, 35, 37.5, 40, 45, 50,
];

// BH Fitness Smith Machine bar (~15 kg guided bar) + Olympic plates on horns (2.5, 5, 10, 20 kg pairs)
// Total load increments by 5 kg (2.5 kg per side)
export const BH_SMITH_TOTAL_KG = [
  15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100, 105, 110, 115, 120, 130, 140,
];

// Aspire Vertical Tower (1–10 kg in 1 kg steps, IMG_6030) + Gymost 3-Tier Rack (up to 25 kg + 30 kg Aspire pair on floor, IMG_6033)
export const RIVERSAILS_DUMBBELL_KG = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 20, 25, 30,
];

// External commercial gym expanded ranges
export const EXTERNAL_BARBELL_KG = [
  20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100, 105, 110, 115, 120, 125, 130, 140, 150, 160, 180,
];

export const EXTERNAL_LEG_PRESS_KG = [
  40, 60, 80, 100, 120, 140, 160, 180, 200, 220, 240, 260, 280, 300,
];

export const EXTERNAL_KETTLEBELL_KG = [8, 12, 16, 20, 24, 28, 32];

export const EQUIPMENT_INVENTORY: EquipmentStation[] = [
  {
    id: 'life-fitness-multipress',
    name: 'Life Fitness Optima Multi-Press',
    shortName: 'Life Fitness Press',
    brandModel: 'Life Fitness Optima Series Dual Multi-Press',
    scope: 'riversails',
    category: 'machine',
    verifiedFromPhotos: ['IMG_6031', 'IMG_6034', 'IMG_9914'],
    description:
      'Selectorized 3-angle pressing station with yellow cam-pin arm adjustment switching smoothly between Flat Chest Press, Incline Press, and Overhead Shoulder Press.',
    availableWeightsKg: LIFE_FITNESS_STACK_KG,
    weightUnitNote: '15–195 lb stack in 15 lb (~6.8 kg) increments',
    minIncrementKg: 6.5,
    configurations: [
      'Position 1 (Flat Chest Press): Backrest upright, press handles at mid-chest level',
      'Position 2 (Incline Press): Cam arm angled ~35° upward, backrest slightly reclined',
      'Position 3 (Shoulder Press): Cam arm overhead, seat lowered so handles align with ears',
    ],
    setupTips: [
      'Pull the yellow spring-pin on the right cam arm to lock Flat (1), Incline (2), or Shoulder (3).',
      'Adjust seat height so handles align horizontally with mid-sternum on Flat Chest Press.',
      'Stack jumps are ~6.8 kg — use double progression (add 2–3 reps before jumping a plate).',
    ],
  },
  {
    id: 'life-fitness-lat-row',
    name: 'Life Fitness Optima Lat Pulldown / Seated Row',
    shortName: 'Life Fitness Lat/Row',
    brandModel: 'Life Fitness Optima Series Dual Lat Pulldown & Low Row',
    scope: 'riversails',
    category: 'machine',
    verifiedFromPhotos: ['IMG_6031', 'IMG_6034', 'IMG_6036', 'IMG_6501'],
    description:
      'Dual-pulley back station featuring an overhead lat pulldown arm with wide curved bar + thigh roller pad, and a low seated row pulley with braced footplates.',
    availableWeightsKg: LIFE_FITNESS_STACK_KG,
    weightUnitNote: '15–195 lb stack in 15 lb (~6.8 kg) increments',
    minIncrementKg: 6.5,
    attachments: ['Wide Curved Lat Bar (fixed high)', 'Close/Mid Neutral Row Handle (low)', 'Swapable with BH Rack V-Handle'],
    configurations: [
      'High Pulley Lat Pulldown: Wide overhand, shoulder-width neutral, or underhand chin-grip',
      'Low Pulley Seated Row: Chest tall, feet braced on front plates, horizontal pull to lower ribs',
      'Single-Arm Cable Row / Pulldown: Clip a single D-handle from the BH rack for unilateral balance',
    ],
    setupTips: [
      'Lock thigh pads snugly over quads for heavy lat pulldowns to stop torso lift.',
      'For seated rows, slide hips back far enough that arms reach full stretch without stack resting.',
    ],
  },
  {
    id: 'life-fitness-leg-ext-curl',
    name: 'Life Fitness Optima Leg Extension / Seated Leg Curl',
    shortName: 'Life Fitness Legs',
    brandModel: 'Life Fitness Optima Series Dual Leg Extension & Seated Leg Curl',
    scope: 'riversails',
    category: 'machine',
    verifiedFromPhotos: ['IMG_6030', 'IMG_6034', 'IMG_6036', 'IMG_6500', 'IMG_6501'],
    description:
      'Dual quad/hamstring isolation machine with quick-pin range-of-motion cam, dual shin/ankle rollers, adjustable backrest, and thigh hold-down bar.',
    availableWeightsKg: LIFE_FITNESS_STACK_KG,
    weightUnitNote: '15–195 lb stack in 15 lb (~6.8 kg) increments',
    minIncrementKg: 6.5,
    configurations: [
      'Leg Extension Mode: Cam set forward-down, lower roller rests above ankles',
      'Seated Leg Curl Mode: Cam raised forward, upper thigh roller locks over quads, lower pad behind Achilles',
      'Single-Leg Iso Mode: Drop load to ~45% and execute unilateral reps to fix L/R imbalances',
    ],
    setupTips: [
      'Align knee joint axis directly with the silver pivot axle before starting.',
      'Use backrest adjustment pin so knees sit flush at the edge of the seat cushion.',
    ],
  },
  {
    id: 'bh-smith-machine',
    name: 'BH Fitness Smith Machine (All-in-One Rack)',
    shortName: 'BH Smith Machine',
    brandModel: 'BH Fitness Commercial All-in-One Smith & Power Station',
    scope: 'riversails',
    category: 'smith',
    verifiedFromPhotos: ['IMG_6032', 'IMG_6036', 'IMG_9876', 'IMG_9915'],
    description:
      'Guided vertical-rail Smith machine integrated into the BH Fitness functional trainer with 14+ hook positions, orange safety stops, and rubber Olympic plates (2.5, 5, 10, 20 kg pairs).',
    availableWeightsKg: BH_SMITH_TOTAL_KG,
    weightUnitNote: '15 kg empty guided bar + 2.5/5/10/20 kg plate pairs (5 kg total steps)',
    minIncrementKg: 5,
    baseResistanceKg: 15,
    attachments: ['Olympic Plate Pairs (2.5, 5, 10, 20 kg)', 'Orange Safety Catch Stops', 'Roll-In Adjustable Bench'],
    configurations: [
      'Flat / 30° Incline Bench Press (roll brown or black adjustable bench inside rack)',
      'Smith Back Squat & Bulgarian Split Squat (feet slightly forward of bar path)',
      'Smith Romanian Deadlift (RDL) & Hip Thrust (low hook start)',
      'Standing Calf Raise (stand on two 20 kg plates for deep deficit stretch)',
      'Inverted Bodyweight Row (lock bar at hip height, feet planted or elevated on bench)',
    ],
    setupTips: [
      'Always set the orange safety catches 1 notch below your lowest working rep depth.',
      'Center the bench spine directly beneath the bar rail before loading plates.',
      'Logged weight = Total Load (15 kg bar + plates on both sides).',
    ],
  },
  {
    id: 'bh-dual-cable',
    name: 'BH Fitness Dual-Cable Functional Trainer',
    shortName: 'BH Dual Cables',
    brandModel: 'BH Fitness 16-Position Dual Pulley Functional Trainer',
    scope: 'riversails',
    category: 'cable',
    verifiedFromPhotos: ['IMG_6032', 'IMG_9876', 'IMG_9877', 'IMG_9915'],
    description:
      'Twin independent weight stacks with numbered 01–16 stainless pulley uprights and a complete commercial attachment rack on the rear panel.',
    availableWeightsKg: BH_CABLE_EFFECTIVE_KG,
    weightUnitNote: 'Dual 2:1 stacks — ~2.5 kg effective steps per handle (5 kg pin steps)',
    minIncrementKg: 2.5,
    attachments: [
      'Pair of Single D-Handles',
      'Double-Ended Triceps Rope',
      'Angled V-Bar (Triceps Pushdown)',
      'Close-Grip Seated Row V-Handle',
      'Wide Angled Lat Pulldown Bar',
      'Short Straight / EZ Cable Bar',
      'Ankle Strap',
    ],
    configurations: [
      'High Pulley (Levels 01–03): Rope Pushdowns, V-Bar Pushdowns, Straight-Arm Pulldowns, High-to-Low Flyes, Face Pulls',
      'Mid Pulley (Levels 07–09): Mid-Chest Flyes, Cable Chest Press, Single-Arm Cable Row, Pallof Press, Woodchoppers',
      'Low Pulley (Levels 14–16): Cable Biceps Curls, Rope Hammer Curls, Cable Lateral Raises, Low-to-High Chest Flyes, Glute Kickbacks',
    ],
    setupTips: [
      'Match left and right stainless column numbers (01 top to 16 bottom) for symmetrical tension.',
      'All attachments hang on the rear panel of the BH rack (IMG_9876) — re-rack after sets.',
    ],
  },
  {
    id: 'bh-rack-bodyweight',
    name: 'BH Rack Pull-Up Bar, Dip Handles & Landmine',
    shortName: 'Pull-Up / Dip / Landmine',
    brandModel: 'BH Fitness Integrated Multi-Grip Pull-Up, Rack Dip & Landmine Attachments',
    scope: 'riversails',
    category: 'smith',
    verifiedFromPhotos: ['IMG_6032', 'IMG_9876', 'IMG_9915'],
    description:
      'Top multi-grip pull-up crossbeam plus detachable rack-mounted dip bars and floor landmine T-bar row attachment stored behind the BH Fitness station.',
    availableWeightsKg: [0, 2.5, 5, 7.5, 10, 12.5, 15, 20, 25, 30, 35, 40],
    weightUnitNote: 'Bodyweight (+ added load kg) or plate load on Landmine',
    minIncrementKg: 2.5,
    attachments: ['Multi-Grip Pull-Up Bar', 'Pair of Rack-Mounted Dip Bars', 'Landmine Pivot & T-Bar Handle'],
    configurations: [
      'Wide Pronated Pull-Ups, Neutral-Grip Pull-Ups & Underhand Chin-Ups',
      'Rack-Mounted Chest Dips (slight forward lean) & Triceps Dips (upright torso)',
      'Hanging Knee / Leg Raises for lower abs & hip flexors',
      'Landmine Half-Kneeling Press & T-Bar Landmine Row (anchored behind rack)',
    ],
    setupTips: [
      'Lock both dip bar pins securely into matching upright slots before putting bodyweight on them.',
      'For bodyweight movements, log 0 kg (or added dumbbell kg held between feet).',
    ],
  },
  {
    id: 'dumbbells-benches',
    name: 'Dumbbells (1–30 kg), Benches, Stability Balls & Ab Wheel',
    shortName: 'Dumbbells, Bench & Ball',
    brandModel: 'Aspire 1–10 kg Tower + Gymost 3-Tier Rack (to 30 kg) + 2x Adjustable Benches + Swiss Balls + Ab Wheel',
    scope: 'riversails',
    category: 'free_weights',
    verifiedFromPhotos: ['IMG_6024', 'IMG_6030', 'IMG_6033', 'IMG_6501', 'IMG_9876'],
    description:
      'Full rubber round dumbbell collection spanning 1–10 kg (1 kg jumps on vertical tower), 12–20 kg (2 kg jumps on 3-tier rack), and 25–30 kg heavy pairs, paired with two commercial adjustable benches, 2 stability balls, abdominal wheel (ab roller), and floor mats.',
    availableWeightsKg: RIVERSAILS_DUMBBELL_KG,
    weightUnitNote: '1–10 kg (1 kg steps), 12–20 kg (2 kg steps), 25 & 30 kg pairs — logged PER DUMBBELL',
    minIncrementKg: 1,
    attachments: [
      'Silver/Brown Flat-to-Incline Adjustable Bench (0° to 85°)',
      'Black Flat/Incline/Decline Bench with Leg Rollers (-15° to 85°)',
      '65 cm & 75 cm Stability / Swiss Balls',
      'Abdominal Wheel (Ab Roller) + Floor Yoga Mats',
      'Exercise Floor Mats & Foam Rollers',
    ],
    configurations: [
      'Flat Bench (0°): DB Bench Press, DB Pullover, DB Skullcrushers, One-Arm DB Row, DB Hip Thrust',
      'Incline / Decline Bench (-15° to 45°): Incline DB Press, Chest-Supported DB Row & Shrug, Incline DB Curls, Rear Delt Flyes, Decline Reverse Crunch',
      'High-Incline / Upright (75°–85°): Seated DB Shoulder Press, Arnold Press, Concentration Curl, Overhead Triceps Extension',
      'Stability Ball & Ab Wheel: Kneeling & Oblique Ab Wheel Rollouts, Stability Ball Crunch, Stir-the-Pot, Pike, Hamstring Curl, Wall Squat & Back Extension',
    ],
    setupTips: [
      'Notice the jump from 20 kg → 25 kg → 30 kg: push to 12–15 reps or add a 3-second eccentric before jumping up!',
      'Weight logged for dumbbell exercises is PER DUMBBELL (e.g., 18 kg = pair of 18 kg DBs).',
    ],
  },
  {
    id: 'cardio-mobility',
    name: 'Cardio Zone & Impulse Stretch Trainer',
    shortName: 'Cardio & Mobility',
    brandModel: '5x Gymost Treadmills, Gymost Stepmill, Ultra Rower, Bikes, Ellipticals & Impulse IT7004',
    scope: 'riversails',
    category: 'cardio',
    verifiedFromPhotos: ['IMG_6023', 'IMG_6024', 'IMG_6025', 'IMG_6026', 'IMG_6027', 'IMG_6028', 'IMG_6029', 'IMG_6035', 'IMG_6498', 'IMG_9962', 'IMG_9964'],
    description:
      'Complete glass-front cardio wing overlooking the pool: 5x Gymost incline treadmills, Gymost LED stepmill/stair climber, HSR Ultra foldable rower, upright & recumbent bikes, 2x ellipticals, and an Impulse IT7004 assisted stretch station.',
    availableWeightsKg: [0, 5, 10, 12, 15, 20, 25, 30],
    weightUnitNote: 'Log duration (mins) or Resistance/Incline Level',
    minIncrementKg: 1,
    configurations: [
      'Gymost Incline Treadmill: Zone 2 fat-burn (10–12% incline, 5.0–5.5 km/h) or HIIT sprints',
      'Gymost Stair Climber / Stepmill: Glute-biased steady climb (Level 6–10) without leaning on rails',
      'HSR Ultra Foldable Rower: Unfold track from vertical lock for 500m intervals or 10-min warm-up',
      'Impulse IT7004 Stretch Trainer: Seated hamstring, glute, hip-flexor, quad, and thoracic decompression',
    ],
    setupTips: [
      'For the Ultra Rower, release the floor pin to lower the silver rail gently before sitting.',
      'Spend 5 minutes on the Impulse IT7004 Stretch Trainer post-leg day to speed 72-hour recovery.',
    ],
  },

  // --- EXTERNAL / FULL GYM MODE STATIONS ---
  {
    id: 'ext-barbell-rack',
    name: 'Olympic Barbell & Power Squat Rack',
    shortName: 'Barbell Squat Rack',
    brandModel: 'External Gym — 20 kg Olympic Barbell + Full Power Rack',
    scope: 'external',
    category: 'external',
    verifiedFromPhotos: [],
    description:
      'Full commercial power rack with 20 kg Olympic barbell and 1.25–25 kg plates for unrestricted free-weight barbell squats, bench press, overhead press, and deadlifts.',
    availableWeightsKg: EXTERNAL_BARBELL_KG,
    weightUnitNote: '20 kg Olympic bar + 2.5 kg total increments',
    minIncrementKg: 2.5,
    baseResistanceKg: 20,
    configurations: [
      'Back Squat / Front Squat (safety pins set just below parallel)',
      'Flat / Incline Barbell Bench Press',
      'Conventional / Romanian Barbell Deadlift & Bent-Over Barbell Row',
    ],
    setupTips: ['Always use spring/lock collars and set safety spotter arms before heavy sets.'],
  },
  {
    id: 'ext-leg-press',
    name: '45° Plate-Loaded Leg Press / Hack Squat',
    shortName: '45° Leg Press',
    brandModel: 'External Gym — Commercial 45° Linear Leg Press',
    scope: 'external',
    category: 'external',
    verifiedFromPhotos: [],
    description:
      'Heavy bilateral and unilateral lower-body sled allowing high quad and glute loading without spinal fatigue.',
    availableWeightsKg: EXTERNAL_LEG_PRESS_KG,
    weightUnitNote: 'Sled + 20 kg plate increments',
    minIncrementKg: 10,
    configurations: [
      'Low/Mid Foot Placement: Quad-dominant deep knee flexion',
      'High/Wide Foot Placement: Glute & hamstring emphasis',
      'Leg Press Calf Raise: Balls of feet on bottom edge of sled',
    ],
    setupTips: ['Never lock out knees completely at top; keep lower back glued to pad at bottom.'],
  },
  {
    id: 'ext-ez-preacher',
    name: 'EZ-Curl Bar & Preacher Curl Bench',
    shortName: 'EZ-Bar & Preacher',
    brandModel: 'External Gym — Cambered EZ-Curl Bar + Preacher Pad',
    scope: 'external',
    category: 'external',
    verifiedFromPhotos: [],
    description:
      'Wrist-friendly cambered bar with preacher pad to lock out shoulder swing for strict biceps and skullcrusher isolation.',
    availableWeightsKg: [10, 12.5, 15, 17.5, 20, 22.5, 25, 27.5, 30, 35, 40, 45, 50],
    weightUnitNote: '10 kg EZ bar + 2.5 kg total increments',
    minIncrementKg: 2.5,
    configurations: [
      'EZ-Bar Preacher Curl (strict short-head & brachialis focus)',
      'EZ-Bar Lying Triceps Extension (Skullcrusher)',
      'Standing EZ-Bar Reverse Curl (brachioradialis & forearms)',
    ],
    setupTips: ['Keep armpits snug over top ridge of preacher pad; stop just shy of hyperextension at bottom.'],
  },
  {
    id: 'ext-kettlebells',
    name: 'Competition Kettlebell Rack (8–32 kg)',
    shortName: 'Kettlebells',
    brandModel: 'External Gym — Cast Iron / Competition Kettlebells',
    scope: 'external',
    category: 'external',
    verifiedFromPhotos: [],
    description:
      'Ballistic hip-hinge, conditioning, and unilateral stability training tools.',
    availableWeightsKg: EXTERNAL_KETTLEBELL_KG,
    weightUnitNote: '4 kg increments from 8 kg to 32 kg',
    minIncrementKg: 4,
    configurations: ['Two-Hand Kettlebell Swing', 'Kettlebell Goblet Squat', 'Turkish Get-Up / Overhead Carry'],
    setupTips: ['Snap hips crisply on swings — drive power from glutes, not shoulders.'],
  },
  {
    id: 'ext-plate-loaded',
    name: 'Plate-Loaded Iso-Lateral Machines',
    shortName: 'Iso-Lateral Machines',
    brandModel: 'External Gym — Hammer Strength Iso-Lateral Row / Chest / Standing Calf',
    scope: 'external',
    category: 'external',
    verifiedFromPhotos: [],
    description:
      'Independent converging/diverging plate-loaded levers for heavy hypertrophy without joint stress.',
    availableWeightsKg: [20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 140],
    weightUnitNote: 'Plate-loaded in 5–10 kg increments',
    minIncrementKg: 5,
    configurations: [
      'Iso-Lateral High / Low Plate-Loaded Row',
      'Iso-Lateral Converging Incline Chest Press',
      'Standing Machine Calf Raise',
    ],
    setupTips: ['Match plate load symmetrically on both lever arms; pause 1s at peak squeeze.'],
  },
];

export const STATION_MAP: Record<StationId, EquipmentStation> = EQUIPMENT_INVENTORY.reduce(
  (acc, station) => {
    acc[station.id] = station;
    return acc;
  },
  {} as Record<StationId, EquipmentStation>
);

export function getActiveStations(externalGymMode: boolean): EquipmentStation[] {
  return EQUIPMENT_INVENTORY.filter((s) => externalGymMode || s.scope === 'riversails');
}

export function getStationScopeLabel(scope: GymScope): string {
  return scope === 'riversails' ? 'Riversails Condo Gym' : 'External Full Gym';
}

/**
 * Rounds any computed weight (kg) to the closest REAL available weight on that exact machine/rack.
 */
export function roundToAvailableWeight(
  desiredKg: number,
  stationId: StationId,
  direction: 'nearest' | 'up' | 'down' = 'nearest'
): number {
  const station = STATION_MAP[stationId];
  if (!station || station.availableWeightsKg.length === 0) {
    return Math.max(0, Math.round(desiredKg * 2) / 2);
  }
  const weights = station.availableWeightsKg;
  if (desiredKg <= weights[0]) return weights[0];
  if (desiredKg >= weights[weights.length - 1]) return weights[weights.length - 1];

  if (direction === 'up') {
    const found = weights.find((w) => w >= desiredKg);
    return found ?? weights[weights.length - 1];
  }
  if (direction === 'down') {
    for (let i = weights.length - 1; i >= 0; i--) {
      if (weights[i] <= desiredKg) return weights[i];
    }
    return weights[0];
  }

  let best = weights[0];
  let bestDiff = Math.abs(desiredKg - best);
  for (const w of weights) {
    const diff = Math.abs(desiredKg - w);
    if (diff < bestDiff) {
      best = w;
      bestDiff = diff;
    }
  }
  return best;
}

/**
 * Steps weight up or down by exactly one real increment available on that equipment.
 */
export function stepAvailableWeight(currentKg: number, stationId: StationId, delta: 1 | -1): number {
  const station = STATION_MAP[stationId];
  if (!station || station.availableWeightsKg.length === 0) {
    return Math.max(0, Number((currentKg + delta * 2.5).toFixed(1)));
  }
  const weights = station.availableWeightsKg;
  let nearestIdx = 0;
  let bestDiff = Math.abs(currentKg - weights[0]);
  for (let i = 1; i < weights.length; i++) {
    const diff = Math.abs(currentKg - weights[i]);
    if (diff < bestDiff) {
      nearestIdx = i;
      bestDiff = diff;
    }
  }
  const nextIdx = Math.min(weights.length - 1, Math.max(0, nearestIdx + delta));
  return weights[nextIdx];
}
