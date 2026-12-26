import type { StationId } from '../types/gym';

export interface StationManualRow {
  col1: string;
  col2: string;
  col3?: string;
}

export interface StationManualSection {
  title: string;
  columns: [string, string] | [string, string, string];
  rows: StationManualRow[];
}

export interface StationManual {
  stationId: StationId;
  title: string;
  brandReference: string;
  placardWarning?: string;
  loadingTip: string;
  setupChecklist: string[];
  safetyRules: string[];
  tables?: StationManualSection[];
  sources: Array<{ label: string; url: string }>;
}

export const STATION_MANUALS: StationManual[] = [
  {
    stationId: 'life-fitness-multipress',
    title: 'Life Fitness Optima Multi-Press (OSMP)',
    brandReference: 'Life Fitness Optima Series Dual Multi-Press',
    placardWarning:
      'Console placard check: The online Life Fitness OSMP manual labels Position 1 = vertical Shoulder Press, Position 2 = Incline Press, and Position 3 = Flat Chest Press. Always verify the visual sticker on your condo unit cam arm.',
    loadingTip:
      'Stack jumps ~6.8 kg (15 lb) per plate — use double progression (add 2–3 controlled reps before stepping down one plate).',
    setupChecklist: [
      'Pull yellow spring-pin on right cam arm and lock firmly into Flat, Incline (~35°), or Overhead.',
      'Flat Chest Press: align handles horizontally with mid-chest/mid-sternum; elbows slightly below shoulders.',
      'Incline Press: align handles with upper-to-mid chest; keep shoulder blades pinned back.',
      'Shoulder Press: lower seat so handles start near ears/top of shoulders; back pressed firmly to pad.',
      'Plant feet flat on floor and brace abs before pressing.',
    ],
    safetyRules: [
      'Press to ~95% extension — do not snap elbows straight into hard lockout.',
      'Control the return without letting the weight stack touch down mid-set.',
      'Avoid setting seat too low on Flat/Incline Press (causes shoulder shrugging toward the neck).',
    ],
    tables: [
      {
        title: '3-Angle Setup Summary',
        columns: ['Mode', 'Handle Alignment', 'Target'],
        rows: [
          { col1: 'Flat Press', col2: 'Mid-chest / sternum', col3: 'Mid pecs, front delts, triceps' },
          { col1: 'Incline (~35°)', col2: 'Upper-to-mid chest', col3: 'Upper pecs (clavicular), front delts' },
          { col1: 'Shoulder Press', col2: 'Ears / top of shoulders', col3: 'Deltoids, triceps' },
        ],
      },
    ],
    sources: [
      {
        label: 'Life Fitness OSMP Manual',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHeJuaWv32fV3yxXKDuOylJbrHRAm7_CtZKFV-caQ2nTktnDyB6NYRNQUpuiS6pZAwMWF83Th1XXhRDxBPNqmvunriGhXSdaMEEQuqwVaYBjBa5IoRCAu54v7ez7U6dXiNoUVAr80Z9Yx1tea-GTNnEd3TWONgKgnFoyxYZ1pVhBXy1t56Qj70TzXPuMjwC5abP5CCjkf7tGfiyh8hJ29ojh2rPb4wejcKBJNEmTntHq1UJMQ==',
      },
    ],
  },
  {
    stationId: 'life-fitness-lat-row',
    title: 'Life Fitness Optima Lat Pulldown / Seated Row (OSLR)',
    brandReference: 'Life Fitness Optima Series Dual Lat & Low Row',
    loadingTip:
      'Stack moves in ~6.8 kg (15 lb) steps. Build crisp 1-second peak squeezes and slow 3-second returns before increasing pin weight.',
    setupChecklist: [
      'Lat Pulldown: lock thigh roller pad snugly over quads so hips cannot lift off seat.',
      'Stand slightly to grip the wide curved bar, then sit smoothly into position.',
      'Ideal grip width (manual): hands as wide as possible while elbows still track close to torso at bottom.',
      'Seated Row: feet braced firmly on front plates, knees slightly bent, hips far enough back for full arm stretch.',
      'Optional unilateral work: clip a single D-handle from the BH rear rack.',
    ],
    safetyRules: [
      'Lat Pulldown: lean back only ~5–10° — never swing 30–45° or pull behind the neck.',
      'Seated Row: maintain neutral upright spine; avoid rounding lower back during reach.',
      'Return smoothly without letting weight plates slam onto the stack.',
    ],
    tables: [
      {
        title: 'Pull Modes & Cues',
        columns: ['Mode', 'Pull Target', 'Peak Cue'],
        rows: [
          { col1: 'Wide Lat Pulldown', col2: 'Upper chest', col3: 'Drive elbows down to back pockets' },
          { col1: 'Seated Low Row', col2: 'Lower ribs / abdomen', col3: 'Squeeze shoulder blades 1s' },
          { col1: 'Single-Arm Cable', col2: 'Lower rib / hip', col3: 'Keep torso square, fix L/R balance' },
        ],
      },
    ],
    sources: [
      {
        label: 'Life Fitness OSLR Manual',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGiXYhwrqf1Cu8plmkkoyOEo0AGKLuLruz0YwFfl-SFmqJ76QSC7CnG1W2dwXPORtmj7xaMVdSTPkjPBv5kvbDRUtXhr7dsBVCO3x7AB4xgkbDXcEdoHpetLSvs7t0IWUBO3SIyhFUYXt6Xjf9bu9SjtUMjNouO3pikkKY3RJqaE8NJlJTsWu-Sb9o_6UU4_GqxLHZJo1q8JDFSaEZWQ==',
      },
    ],
  },
  {
    stationId: 'life-fitness-leg-ext-curl',
    title: 'Life Fitness Optima Leg Extension / Seated Curl (OSLEC)',
    brandReference: 'Life Fitness Optima Series Dual Leg Machine',
    loadingTip:
      'Use single-leg mode at ~45% of your bilateral pin weight to address left/right strength gaps between stack jumps.',
    setupChecklist: [
      'CRITICAL: Align your knee joint directly with the side pivot axle marker (silver rotation axis).',
      'Leg Extension: back pad upright, knees flush at seat edge, roller on lower shin just above ankle.',
      'Seated Leg Curl: raise front cam arm, roller snugly behind Achilles above heels, lock thigh hold-down pad tightly over quads.',
      'Grip side handles firmly to anchor hips down throughout every rep.',
    ],
    safetyRules: [
      'Never place the extension roller on top of feet/toes or high up on calves.',
      'Extend to ~95% — do not snap knees into hard hyperextension.',
      'Control the full stretched return on Seated Leg Curl for maximum hamstring stimulus.',
    ],
    tables: [
      {
        title: 'Pad & Pivot Alignment',
        columns: ['Mode', 'Roller Position', 'Hold-Down'],
        rows: [
          { col1: 'Leg Extension', col2: 'Lower shin above ankle', col3: 'Grip side seat handles' },
          { col1: 'Seated Leg Curl', col2: 'Behind Achilles above heel', col3: 'Thigh roller locked tight over quads' },
        ],
      },
    ],
    sources: [
      {
        label: 'Life Fitness OSLEC Manual',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHSGFR2O7jEGPQzsq7LRYQy5hZjEOdpMh2q3sQjt4Kj_X7ykWsPPk7DUpr9wLQ4m2PI4KGZ3P-wpr9Ugp73-UtG3p0uACyZr9890sWzzx-vRSEeRNSGwCf6wcMiNnHKHrjBvTCzMxOesJtm__YVN2wx3RI-H7YBsitikUGpteYyjTeQiDjpiWjK2ZWduc8b94Uyg2Afotixxkn5aJSzlk1ki24_P1lvhANoIA0VVSEnWGXTm1g=',
      },
    ],
  },
  {
    stationId: 'bh-smith-machine',
    title: 'BH Fitness Commercial Smith Machine',
    brandReference: 'BH Fitness All-in-One Smith & Power Station',
    loadingTip:
      'Logged weight = TOTAL load (15 kg empty guided bar + plates on BOTH sides). Plate pairs yield 5 kg total steps.',
    setupChecklist: [
      'Always set the orange safety catches 1 notch below your lowest working rep depth.',
      'Center the adjustable bench spine squarely underneath the vertical rail before pressing.',
      'Load Olympic plates evenly on both sides (2.5, 5, 10, 20 kg pairs).',
      'For Hip Thrust, place bench perpendicular and pad across hip creases; for Calf Raises, place two 20 kg plates flat under rail.',
    ],
    safetyRules: [
      'Wrist-Lockout Rule: rotate wrists completely forward to seat both hooks before stepping away.',
      'For Inverted Rows, verify BOTH bar hooks are fully locked into matching slots before pulling.',
      'On solo heavy sets, stop 1–2 reps shy of technical failure.',
    ],
    tables: [
      {
        title: 'Key Smith Setups',
        columns: ['Exercise', 'Setup & Foot Position', 'Top Cue'],
        rows: [
          { col1: 'Flat / 30° Incline Press', col2: 'Eyes/upper chest under bar', col3: 'Elbows ~45°; 3s controlled lower' },
          { col1: 'Quad-Biased Squat', col2: 'Feet slightly ahead of rail', col3: 'Orange stops set below parallel' },
          { col1: 'Bulgarian Split Squat', col2: 'Bench behind rail; laces flat', col3: 'Upright = quads; lean = glutes' },
          { col1: 'Romanian Deadlift', col2: 'Bar mid-thigh (plate deficit opt.)', col3: 'Soft knees frozen; slide bar on legs' },
          { col1: 'Hip Thrust', col2: 'Upper back on bench; shins vertical', col3: 'Chin tucked, ribs down, drive heels' },
          { col1: 'Deficit Calf Raise', col2: 'Balls of feet on flat 20 kg plates', col3: 'Pause 1–2s at bottom, zero bounce' },
          { col1: 'Inverted Row', col2: 'Bar locked waist/chest height', col3: 'Rigid plank body, chest to bar' },
        ],
      },
    ],
    sources: [
      {
        label: 'BH Fitness Setup & Safety',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHzz-IQiRRnPrYb8qke8hwJdf6P0VcG5vf7_CqPBaWUIJL5UOUk4VrLIc8M8N0xbT9Y8P66-arO_mnwHTrIDxd-Y9jlgDg8-kXRujopyiAmPlMjWa0WoPbEGqecBLVwPcX2RuCJnJARWnuF08PJX_H9RXCcmbx2zIpdreVaGjbOgWyENkVakP1h1-G8SYw=',
      },
      {
        label: 'REP Fitness Smith RDL',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGJ3a2E0492stq1L9ZwcPZ92YGC1qdxyRtAh0Qg3QqrLtW68udQEbeseybqmG5QurOFPgBNZR4T2FoJ3dEahgTHlADV6o5Uh7GJwtb9XSRwVieiTeih-oh_hLsPh6FrYG3wNsE1bbd49-Ekrod8za-LrgdARsjYeM8cu7cUKQ==',
      },
      {
        label: 'SmartWorkout Hip Thrust',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHMnIO0WRNzOxBfSaPWWLddTRPP9xRUwttzZ-H8QjAJY_UZSQxgdMo6HlNRoPmR8Lu8iZzTelAWURQYXjrMfWhf87k68CHLOvQyqUvlP-fgOY0YLpq1c8p7DBrCanX4rZwLrH8_FKzeSJB3aGEagsKOWhBP-qOUsQk3D865jjUkLllzkA==',
      },
    ],
  },
  {
    stationId: 'bh-dual-cable',
    title: 'BH 16-Position Dual-Cable Functional Trainer',
    brandReference: 'BH Fitness Dual Adjustable Pulley (01 Top → 16 Bottom)',
    loadingTip:
      'Dual 2:1 pulley ratio: every 5 kg pin step feels like ~2.5 kg effective resistance per handle.',
    setupChecklist: [
      'Match left and right stainless column numbers (01 top to 16 bottom) for symmetrical tension.',
      'Confirm both pop-pins click fully into numbered slots before pulling.',
      'Inspect carabiner spring gates closed on D-handles, rope, V-bar, lat bar, or ankle strap.',
      'Re-rack attachments onto the rear panel of the BH station when finished.',
    ],
    safetyRules: [
      'Keep fingers, towels, and loose straps clear of pulleys and sliding carriages.',
      'Adopt a staggered stance for presses, flyes, and overhead rope extensions for stability.',
      'Stop cable lateral raises and kickbacks before swinging the torso or arching the lower back.',
    ],
    tables: [
      {
        title: 'Pulley Height & Attachment Matrix (ACE / ExRx)',
        columns: ['Exercise', 'Pulley Level', 'Attachment & Cue'],
        rows: [
          { col1: 'Triceps Rope / V-Bar Pushdown', col2: 'High (01–03)', col3: 'Elbows pinned to ribs; neutral wrists' },
          { col1: 'Overhead Rope Extension', col2: 'Mid-High (03–06)', col3: 'Face away, staggered stance, long stretch' },
          { col1: 'Straight-Arm Lat Pulldown', col2: 'High (01–03)', col3: 'Lat bar/rope; soft elbows, arc to thighs' },
          { col1: 'Half-Kneeling Cable Pulldown', col2: 'High (01–03)', col3: 'Dual D-handles; tall torso, elbows to waist' },
          { col1: 'Cable Rope Face Pull', col2: 'Eye/Head (03–05)', col3: 'Pull toward ears, thumbs back' },
          { col1: 'Kneeling Rope Ab Crunch', col2: 'High (01–03)', col3: 'Freeze hips; curl ribcage to pelvis' },
          { col1: 'Mid-Chest Fly / Cable Press', col2: 'Mid (07–09)', col3: 'Dual D-handles; "hug a tree" arc' },
          { col1: 'High-to-Low / Low-to-High Fly', col2: '01–03 / 14–16', col3: 'Lower pecs (down) / upper pecs (up)' },
          { col1: 'Single-Arm Row / Pallof Press', col2: 'Mid (07–09)', col3: 'Single D-handle; resist torso twist' },
          { col1: 'Woodchopper', col2: 'High or Low', col3: 'Rotate from hips & thoracic spine' },
          { col1: 'Low-Pulley / Hammer Curl', col2: 'Low (14–16)', col3: 'Bar/D-handles or Rope; steady elbows' },
          { col1: 'Single-Arm Lateral Raise', col2: 'Low (14–16)', col3: 'Side-on; lead softly with elbow' },
          { col1: 'Ankle-Strap Glute Kickback', col2: 'Low (14–16)', col3: 'Kick diagonally back; no low-back arch' },
        ],
      },
    ],
    sources: [
      {
        label: 'Prime Strength Cable Guide',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGflQuOjxJaLzOB3Guj2BstuL_yb0GBo2HcC9TgD6Fzqx9lMfidzsCtbJ4QVdslJtJ96Z1ggdebbv6FA94LjPTE0xhvRyjQ9vtiOJJ_Zl0b2MHj66A37VN_rSP_3BdG_4q722FMp8nY8RnGah4lJWZt2nK-kuJRHrBtEGRJQsLZreFxYWo_nWBT5XzWf2dMaUiAU-MqlDfI02SnZWPfYYcQtzNlyDIyeQAZ',
      },
      {
        label: 'Fringe Sport Pulley Setup',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGL2JRhwzonA6QpcWIYrNKRAabCt9e5sPjEOCRvggVVC25omCpnMZFn8_C8ssshvhu3-DeTc77NnBW8eMEht6deni-XW3PNSx4vOOYYRegtRbeEmpItF4k-lvw82depaVf9JV0HQJhHMd2DqvDCOWx9NOQlUma6raLNmwDL9VU=',
      },
      {
        label: 'REP Pallof Press',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHkJHhGohsJXu2p0H-F9Ld6PkWLAeiYpLWTIjvVyhkJPqXqz8uczOmGrodEMJV8KJNLgBiYg9Pa2rN79cAyF4JMdTY2pdRDepz7zY9R6ePozQKem22i_FgIqGIxy2mjXMbInAUdOcg85Q==',
      },
    ],
  },
  {
    stationId: 'bh-rack-bodyweight',
    title: 'BH Pull-Up Bar, Dip Handles & Landmine',
    brandReference: 'Integrated Multi-Grip Pull-Up, Dip & Landmine Attachments',
    loadingTip:
      'Log 0 kg for bodyweight (or added dumbbell kg held between feet). For Landmine, log plate load on the working sleeve.',
    setupChecklist: [
      'Dip Bars: lock both pins into matching upright slots and test with a firm downward jolt before mounting.',
      'Pull-Ups: master the Scapular Hang first (straight-armed depression pulling shoulders away from ears).',
      'Landmine Press: use contralateral kneeling stance (press right arm = left knee down on pad).',
      'Landmine T-Bar Row: slide V-handle behind loaded sleeve, collar tight, hinge to ~45° flat-back torso.',
    ],
    safetyRules: [
      'Always wrap thumbs securely around pull-up bars (no thumbless grip).',
      'Never shrug shoulders up into ears on dips; bend elbows ~45° back instead of flaring wide.',
      'On Landmine Press, squeeze rear glute and keep ribs down to avoid lumbar hyperextension.',
    ],
    tables: [
      {
        title: 'Key Coaching Cues',
        columns: ['Exercise', 'Setup', 'Key Cue'],
        rows: [
          { col1: 'Pull-Ups / Chin-Ups', col2: 'Hollow body, ankles crossed', col3: 'Pull chest to bar; 2–3s lower' },
          { col1: 'Parallel Bar Dips', col2: 'Forward lean (chest) / upright (tri)', col3: 'Elbows ~45° back, neck long' },
          { col1: 'Half-Kneeling Press', col2: 'Opposite knee down on pad', col3: '"Ribs down" + reach at lockout' },
          { col1: 'Landmine T-Bar Row', col2: '~45° hip hinge, V-handle', col3: 'Retract blades; elbows to pockets' },
        ],
      },
    ],
    sources: [
      {
        label: 'Physiopedia Pull-Up',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGn24unlVUzNAMezMqRN0JcyoMbn3xJ5zkOJSW5jMsMf4L6kCOK6KQlATmc11BtgkwhfM3tyPQiLv56WMhbsf1pGyfLyLLO6LU-Rg1DoLbAo-eMgn5r_HU467NqNNkEdmXdq64=',
      },
      {
        label: 'Landmine Press Guide',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQELYA9SGeO8Fufg6Mlv-qViCC9p-QkFfqWcyhRfFUAKI73FbQsvVT0Eg8KIWjZ-M_cHiG7UrRr4WF7_lW-Ljy6LBDT7JolmA2bL2hPfIkyyxZ0-qjQ_SUa2sPaAUklc3tBpvtfgBRA6Yb3kn2cn35SRp3lnOt_3vSpnsuSTOZSg_R0Mg==',
      },
      {
        label: 'Horton T-Bar Row',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFA0sEsQne1qFd5T3uHzYvjTOAkND-tjLrZqJNbPr8KvdRxYTt3-oJWGduEqtcpn_z9Qcb5dwRqO-U_-J_SPz7HUsVx-PlC3vLW-aGT-1YW6x9tAhq_ZscDBUejWvlrYz-wPiASRjZ8ixhPQg62nWSrld1oNfvlHQHPwjtOsgi0WFiUGQ==',
      },
    ],
  },
  {
    stationId: 'dumbbells-benches',
    title: 'Dumbbells, Adjustable Benches, Balls & Ab Wheel',
    brandReference: 'Aspire 1–10 kg + Gymost to 30 kg + 2x Benches + 65/75 cm Balls + Ab Roller',
    loadingTip:
      'Log dumbbell weight PER HAND. Note the 20 → 25 → 30 kg jump: push to 12–15 reps or add a 3s eccentric before jumping up.',
    setupChecklist: [
      'Use 30° incline as your sweet spot for upper-chest pressing and chest-supported rows.',
      'Check bench angle pop-pin fully seated before kicking heavy dumbbells back.',
      'Use a yoga mat under knees for Ab Wheel rollouts and face a wall (60–80 cm) for safe beginner stops.',
      'Choose 65 cm or 75 cm Swiss ball so knees sit near 90° when seated upright.',
    ],
    safetyRules: [
      'McGill Spine Rule: short ROM with ZERO low-back sag beats long ROM with spinal arch on Ab Wheel & ball planks.',
      'On Bulgarian Split Squats and Step-Ups, keep front knee tracking smoothly over mid-foot/toes.',
      'Keep rear laces flat and avoid over-arching the lower back on Bench DB Hip Thrusts.',
    ],
    tables: [
      {
        title: 'Adjustable Bench Angle Guide',
        columns: ['Angle', 'Best Movements', 'Focus'],
        rows: [
          { col1: 'Decline (-15°)', col2: 'Reverse Crunch (black bench)', col3: 'Lower abs, pelvic curl' },
          { col1: 'Flat (0°)', col2: 'DB Press, Pullover, Skullcrusher, Hip Thrust', col3: 'Mid chest, lats, glutes' },
          { col1: 'Low Incline (30°)', col2: 'Incline DB Press/Fly, Chest-Supported Row/Shrug', col3: 'Upper pecs & mid-back' },
          { col1: 'Mid Incline (45°)', col2: 'Incline DB Curl, Y-Front Raise', col3: 'Long-head biceps stretch' },
          { col1: 'Upright (75–85°)', col2: 'Shoulder/Arnold Press, Overhead Tri, Conc. Curl', col3: 'Delts & strict arm isolation' },
        ],
      },
      {
        title: 'Ab Wheel & Stability Ball Progression (McGill / ACE)',
        columns: ['Movement', 'Progression', 'Core Cue'],
        rows: [
          { col1: 'Ab Wheel Rollout', col2: 'Wall-stop → Half → Full kneeling', col3: 'Tuck tailbone; hips travel with torso' },
          { col1: 'Oblique Rollout', col2: '~50% depth alternating ±30°', col3: 'Locked posterior pelvic tilt' },
          { col1: 'Stir-the-Pot Plank', col2: 'Knees → Wide feet → Feet together', col3: 'Circle elbows, not hips' },
          { col1: 'Ball Plank-to-Pike', col2: 'Knee Tuck → Straight-Leg Pike', col3: 'Stack hips over shoulders' },
          { col1: 'Ball Hamstring Curl', col2: 'Bridge hold → 2-leg → 1-leg', col3: 'Hips stay high; pull with heels' },
        ],
      },
    ],
    sources: [
      {
        label: 'Garage Gym Reviews Bench Row',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHbBjRCO76fDOr5keJy7Xan5VfREpgJPRRA--H2_LLQzF8EgapttEhQLVMDSizYVWlEeQiJI6p3V8pUS3onOq7eSsEoLcs19jaY2fly8hhqZy4O-teIiimoW-Qh4BXTa47ufRr7RDCPlTM=',
      },
      {
        label: 'ACE Core & Ball Training',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEU9KdMcXGsammMIeOfYP0wajRNG7fs8l_Aq8aTx9TheLxYcEks-pnh9Rs0ju5uagdNrDTQwCN3B_S9GQ8osgO-glPPvT0eompjd1PmqX73gI1IETkcyxMlBUvrmz2dzoJEkOiC9ShJ6EiXWagsu_NeZfVERWFCtooH2hf9PLtp1MwooZTy8k8qDnKLrwvQGEj7LTv7Yw==',
      },
      {
        label: 'Rehab Hero Ball Curl',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGZPBGN-oKo3QVzsv9I4nAIrr4_Qa1RNEzOQo41sgqbfG-tv09aI3IUT1yilbRxDSGyokWaaL-GGz_bbDTe7UUwW5_Ql9DP2H3_7Fhq8Xpg35l8yvNlbW2faB9M5S_E-wcHPwMJrKKeTbae',
      },
    ],
  },
  {
    stationId: 'cardio-mobility',
    title: 'Cardio Zone & Impulse IT7004 Stretch Trainer',
    brandReference: '5x Treadmills, Stepmill, HSR Ultra Rower, Bikes, Ellipticals & IT7004',
    loadingTip:
      'Log duration (minutes) and incline/level separately from strength tonnage. Zone 2 = 60–70% max HR ("Talk Test").',
    setupChecklist: [
      'Upright Bike: saddle ≈ hip bone; heel at 6 o’clock gives near-straight leg → ball of foot gives 20–35° bend.',
      'Recumbent Bike: lumbar back glued to pad; farthest pedal keeps 15–30° knee bend (never locked).',
      'HSR Ultra Rower: release floor pin to lower rail gently; set moderate damper feel (3–5 equivalent).',
      'Impulse IT7004: set adjustable supports comfortably before committing bodyweight to a stretch.',
    ],
    safetyRules: [
      'Treadmill & Stepmill: DO NOT hang or lean on rails/console — upright posture + light finger touch only.',
      'Elliptical: push through full foot keeping heels down to prevent toe numbness.',
      'IT7004 Stretch: ease in smoothly (never bounce/jerk), breathe slowly, hold 15–30s per zone.',
    ],
    tables: [
      {
        title: 'Cardio Zone 2 & Technique Guide',
        columns: ['Machine', 'Target Protocol', 'Key Posture Cue'],
        rows: [
          { col1: 'Gymost Treadmill', col2: '5–12% incline, 4.8–6.4 km/h', col3: 'Tall spine, arms free, no rail hang' },
          { col1: 'Gymost Stepmill', col2: 'Level 6–10 steady climb', col3: 'Full steps, hands off console' },
          { col1: 'HSR Ultra Rower', col2: '18–22 SPM (2:1 recovery:drive)', col3: 'Drive: Legs → Back → Arms; Return: reverse' },
          { col1: 'Upright / Recumbent Bike', col2: '20–35° / 15–30° knee bend', col3: 'Neutral spine, zero hip rock' },
          { col1: 'Elliptical', col2: 'Steady stride or reverse', col3: 'Heels planted, upright torso' },
        ],
      },
      {
        title: 'Impulse IT7004 Official 8-Zone Sequence',
        columns: ['Order', 'Target Area'],
        rows: [
          { col1: '1–4', col2: 'Lower Back · Hamstrings · Gluteal / Hips · Hips / Legs / Back' },
          { col1: '5–8', col2: 'Inner Thighs / Groin · Upper Back · Shoulders · Quadriceps' },
        ],
      },
    ],
    sources: [
      {
        label: 'Concept2 Stroke Guide',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGP98Tg5X8OzPciGNCeFaxbtMtYSUx1_xfAsqVPSGECWts-Pw3XR2e908LdNaRiLpVE5buZMnU8m5-dySpxt1DTuZ19vSE1gLhhRgt3MH17xxSxnhLrF_RYv5UbsLbLd91O_4TXhI8kVA==',
      },
      {
        label: 'HSS Bike Setup Guide',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFFL3G-BTEe71SQBm26lUi-lOquyXtsbsVbFq7Zgi0Q2H_JxmfCWD_q-hVKmPVKDBR-rP6IwIENs6TYtdxbMGo-G4inFAmq5swjZWIb07yrowsqK9vzjb-YwkNHNg02CVIqB-dlHjAaJkHrrJbo2kFrd8aexStpSlaP',
      },
      {
        label: 'Impulse IT7004 Manual',
        url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEA-RIJOSIieHvCFOpnn0ipx4EMI5i-NrtJNvbaBM1o2GIdV35FVyEx1GYjWcuFxho0Ji0i5Mb7tNawYTF1XQqSFcctXuvKo7djesiZsZFPfOsGZqMknavyWiF0e8H0m8E_Kbil2KMH9cEsKFZp61fgsEG0QQ==',
      },
    ],
  },
];

export const STATION_MANUAL_MAP: Partial<Record<StationId, StationManual>> =
  STATION_MANUALS.reduce(
    (acc, manual) => {
      acc[manual.stationId] = manual;
      return acc;
    },
    {} as Partial<Record<StationId, StationManual>>
  );
