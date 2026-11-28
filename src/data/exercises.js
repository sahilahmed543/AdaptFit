// Exercise library.
// pattern: squat | hinge | push | pull | core | lunge | balance | cardio | mobility
// equipment: none | dumbbells | gym   (none = can always be done at home)
// lowImpact: safe default for Active 50+ mode (no jumping, joint-friendly)
// type: 'reps' or 'time' (seconds). weighted: show a weight field.

export const EXERCISES = [
  // ---- SQUAT ----
  { id: 'chair_squat', name: 'Chair Sit-to-Stand', pattern: 'squat', equipment: 'none', lowImpact: true, type: 'reps', reps: 10, weighted: false, tip: 'Stand up from a sturdy chair without using your hands if you can.' },
  { id: 'bw_squat', name: 'Bodyweight Squat', pattern: 'squat', equipment: 'none', lowImpact: true, type: 'reps', reps: 15, weighted: false, tip: 'Hips back, chest up, knees track over toes.' },
  { id: 'jump_squat', name: 'Jump Squat', pattern: 'squat', equipment: 'none', lowImpact: false, type: 'reps', reps: 12, weighted: false, tip: 'Land softly.' },
  { id: 'goblet_squat', name: 'Goblet Squat', pattern: 'squat', equipment: 'dumbbells', lowImpact: true, type: 'reps', reps: 10, weighted: true, tip: 'Hold one dumbbell at your chest.' },
  { id: 'back_squat', name: 'Barbell Back Squat', pattern: 'squat', equipment: 'gym', lowImpact: false, type: 'reps', reps: 8, weighted: true, tip: 'Brace your core before each rep.' },
  { id: 'leg_press', name: 'Leg Press', pattern: 'squat', equipment: 'gym', lowImpact: true, type: 'reps', reps: 10, weighted: true, tip: 'Do not lock your knees at the top.' },

  // ---- HINGE ----
  { id: 'glute_bridge', name: 'Glute Bridge', pattern: 'hinge', equipment: 'none', lowImpact: true, type: 'reps', reps: 12, weighted: false, tip: 'Squeeze glutes at the top for 1 second.' },
  { id: 'good_morning', name: 'Bodyweight Good Morning', pattern: 'hinge', equipment: 'none', lowImpact: true, type: 'reps', reps: 12, weighted: false, tip: 'Soft knees, push hips back, flat back.' },
  { id: 'db_rdl', name: 'Dumbbell Romanian Deadlift', pattern: 'hinge', equipment: 'dumbbells', lowImpact: true, type: 'reps', reps: 10, weighted: true, tip: 'Slide the weights down your thighs.' },
  { id: 'deadlift', name: 'Barbell Deadlift', pattern: 'hinge', equipment: 'gym', lowImpact: false, type: 'reps', reps: 5, weighted: true, tip: 'Bar close to shins, neutral spine.' },

  // ---- PUSH ----
  { id: 'wall_pushup', name: 'Wall Push-up', pattern: 'push', equipment: 'none', lowImpact: true, type: 'reps', reps: 12, weighted: false, tip: 'Step further from the wall to make it harder.' },
  { id: 'incline_pushup', name: 'Incline Push-up (counter/table)', pattern: 'push', equipment: 'none', lowImpact: true, type: 'reps', reps: 10, weighted: false, tip: 'Hands on a sturdy surface.' },
  { id: 'pushup', name: 'Push-up', pattern: 'push', equipment: 'none', lowImpact: false, type: 'reps', reps: 12, weighted: false, tip: 'Body in one straight line.' },
  { id: 'db_press', name: 'Dumbbell Shoulder Press', pattern: 'push', equipment: 'dumbbells', lowImpact: true, type: 'reps', reps: 10, weighted: true, tip: 'Can be done seated for extra support.' },
  { id: 'bench_press', name: 'Bench Press', pattern: 'push', equipment: 'gym', lowImpact: false, type: 'reps', reps: 8, weighted: true, tip: 'Shoulder blades pinched together.' },

  // ---- PULL ----
  { id: 'towel_row', name: 'Door Towel Row', pattern: 'pull', equipment: 'none', lowImpact: true, type: 'reps', reps: 12, weighted: false, tip: 'Loop a towel around a sturdy door handle, lean back and pull.' },
  { id: 'prone_ytw', name: 'Prone Y-T-W Raises', pattern: 'pull', equipment: 'none', lowImpact: true, type: 'reps', reps: 8, weighted: false, tip: 'Lie face down, lift arms slowly in Y, T, W shapes.' },
  { id: 'db_row', name: 'One-Arm Dumbbell Row', pattern: 'pull', equipment: 'dumbbells', lowImpact: true, type: 'reps', reps: 10, weighted: true, tip: 'Support yourself on a chair or bench.' },
  { id: 'lat_pulldown', name: 'Lat Pulldown', pattern: 'pull', equipment: 'gym', lowImpact: true, type: 'reps', reps: 10, weighted: true, tip: 'Pull to upper chest.' },
  { id: 'pullup', name: 'Pull-up', pattern: 'pull', equipment: 'gym', lowImpact: false, type: 'reps', reps: 6, weighted: false, tip: 'Full hang at the bottom.' },

  // ---- LUNGE ----
  { id: 'supported_lunge', name: 'Supported Split Squat', pattern: 'lunge', equipment: 'none', lowImpact: true, type: 'reps', reps: 8, weighted: false, tip: 'Hold a chair for balance. Reps per leg.' },
  { id: 'step_up', name: 'Step-up (low step)', pattern: 'lunge', equipment: 'none', lowImpact: true, type: 'reps', reps: 8, weighted: false, tip: 'Use a stair with a handrail. Reps per leg.' },
  { id: 'reverse_lunge', name: 'Reverse Lunge', pattern: 'lunge', equipment: 'none', lowImpact: false, type: 'reps', reps: 10, weighted: false, tip: 'Reps per leg.' },
  { id: 'db_lunge', name: 'Dumbbell Walking Lunge', pattern: 'lunge', equipment: 'dumbbells', lowImpact: false, type: 'reps', reps: 10, weighted: true, tip: 'Reps per leg.' },

  // ---- CORE ----
  { id: 'dead_bug', name: 'Dead Bug', pattern: 'core', equipment: 'none', lowImpact: true, type: 'reps', reps: 10, weighted: false, tip: 'Lower back stays pressed into the floor.' },
  { id: 'seated_march', name: 'Seated Knee Lifts', pattern: 'core', equipment: 'none', lowImpact: true, type: 'reps', reps: 12, weighted: false, tip: 'Sit tall on the front of a chair.' },
  { id: 'plank', name: 'Plank', pattern: 'core', equipment: 'none', lowImpact: true, type: 'time', reps: 30, weighted: false, tip: 'Knees down is a fine option.' },
  { id: 'mountain_climber', name: 'Mountain Climbers', pattern: 'core', equipment: 'none', lowImpact: false, type: 'time', reps: 30, weighted: false, tip: 'Keep hips low.' },

  // ---- BALANCE (mainly for 50+) ----
  { id: 'single_leg_stand', name: 'Single-Leg Stand (chair nearby)', pattern: 'balance', equipment: 'none', lowImpact: true, type: 'time', reps: 20, weighted: false, tip: 'Seconds per leg. Fingertips on a chair if needed.' },
  { id: 'heel_toe_walk', name: 'Heel-to-Toe Walk', pattern: 'balance', equipment: 'none', lowImpact: true, type: 'reps', reps: 10, weighted: false, tip: 'Walk along a wall or counter for safety.' },
  { id: 'calf_raise', name: 'Supported Calf Raises', pattern: 'balance', equipment: 'none', lowImpact: true, type: 'reps', reps: 15, weighted: false, tip: 'Hold a counter, rise up slowly.' },

  // ---- CARDIO ----
  { id: 'march', name: 'Marching in Place', pattern: 'cardio', equipment: 'none', lowImpact: true, type: 'time', reps: 45, weighted: false, tip: 'Swing your arms, lift knees comfortably.' },
  { id: 'step_jack', name: 'Step Jacks (no jump)', pattern: 'cardio', equipment: 'none', lowImpact: true, type: 'time', reps: 40, weighted: false, tip: 'Step out side to side with arm raises.' },
  { id: 'jumping_jack', name: 'Jumping Jacks', pattern: 'cardio', equipment: 'none', lowImpact: false, type: 'time', reps: 40, weighted: false, tip: '' },
  { id: 'burpee', name: 'Burpees', pattern: 'cardio', equipment: 'none', lowImpact: false, type: 'reps', reps: 10, weighted: false, tip: '' },
];

// Warm-up / cool-down moves (time based, no logging needed beyond done).
export const WARMUP = [
  { id: 'wu_march', name: 'Easy March', seconds: 60 },
  { id: 'wu_arm_circles', name: 'Arm Circles', seconds: 45 },
  { id: 'wu_hip_circles', name: 'Hip Circles', seconds: 45 },
  { id: 'wu_shoulder_rolls', name: 'Shoulder Rolls', seconds: 30 },
  { id: 'wu_leg_swings', name: 'Leg Swings (hold support)', seconds: 45 },
];

export const COOLDOWN = [
  { id: 'cd_breath', name: 'Slow Breathing', seconds: 60 },
  { id: 'cd_hamstring', name: 'Seated Hamstring Stretch', seconds: 60 },
  { id: 'cd_chest', name: 'Doorway Chest Stretch', seconds: 45 },
  { id: 'cd_quad', name: 'Standing Quad Stretch (hold support)', seconds: 60 },
  { id: 'cd_neck', name: 'Gentle Neck Stretch', seconds: 30 },
];

export const FOCUS_PATTERNS = {
  full: ['squat', 'push', 'hinge', 'pull', 'lunge', 'core', 'balance', 'cardio'],
  upper: ['push', 'pull', 'push', 'pull', 'core'],
  lower: ['squat', 'hinge', 'lunge', 'balance', 'core'],
  cardio: ['cardio', 'squat', 'core', 'cardio', 'lunge', 'push'],
};

export const FOCUS_LABELS = {
  full: 'Full Body',
  upper: 'Upper Body',
  lower: 'Lower Body',
  cardio: 'Cardio & Core',
};
