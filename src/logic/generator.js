// The core AdaptFit idea: build a workout that FITS the time the user has,
// and keep it fitting while they train (see trimPlan / estimateRemaining).
import { EXERCISES, WARMUP, COOLDOWN, FOCUS_PATTERNS } from '../data/exercises';

const EQUIP_ORDER = { none: 0, dumbbells: 1, gym: 2 };

// Seconds one working set takes (excluding rest).
export function setWorkSeconds(ex) {
  if (ex.type === 'time') return ex.reps + 10; // hold + setup
  return Math.max(25, ex.reps * 3 + 10); // ~3s per rep + setup
}

export function restSeconds(profile, minutes) {
  if (minutes <= 10) return profile.mode === 'active50' ? 30 : 15; // circuit style
  if (profile.mode === 'active50') return 75;
  if (profile.goal === 'strength') return 120;
  return 60;
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function candidatesFor(pattern, profile, usedIds) {
  const maxEquip = EQUIP_ORDER[profile.equipment || 'none'];
  return EXERCISES.filter(
    (e) =>
      e.pattern === pattern &&
      EQUIP_ORDER[e.equipment] <= maxEquip &&
      (profile.mode !== 'active50' || e.lowImpact) &&
      !usedIds.has(e.id)
  );
}

// Prefer equipment-appropriate moves (gym users get gym lifts first, etc.)
function pickBest(list, profile) {
  if (!list.length) return null;
  const target = EQUIP_ORDER[profile.equipment || 'none'];
  const sorted = shuffle(list).sort(
    (a, b) => Math.abs(EQUIP_ORDER[a.equipment] - target) - Math.abs(EQUIP_ORDER[b.equipment] - target)
  );
  return sorted[0];
}

function makeSets(ex, count) {
  return Array.from({ length: count }, () => ({
    reps: String(ex.reps),
    weight: '',
    done: false,
  }));
}

function pickTimed(list, seconds) {
  const out = [];
  let t = 0;
  for (const m of list) {
    if (t + m.seconds > seconds + 15) break;
    out.push({ ...m, done: false });
    t += m.seconds;
  }
  return out;
}

/**
 * Build a plan.
 * @param {number} minutes total time available
 * @param {'full'|'upper'|'lower'|'cardio'} focus
 * @param {object} profile { mode: 'standard'|'active50', equipment, goal }
 */
export function generateWorkout(minutes, focus, profile) {
  const senior = profile.mode === 'active50';

  // 1) Warm-up & cool-down budget. 50+ ALWAYS gets both.
  let warmMin = senior ? Math.max(3, Math.round(minutes * 0.15)) : minutes >= 20 ? Math.round(minutes * 0.1) : 1;
  let coolMin = senior ? Math.max(2, Math.round(minutes * 0.1)) : minutes >= 30 ? 3 : 0;
  warmMin = Math.min(warmMin, 6);
  coolMin = Math.min(coolMin, 5);
  if (minutes <= 10) {
    // Very short sessions: keep warm-up/cool-down tiny so there's still real work.
    warmMin = senior ? 2 : 1;
    coolMin = senior ? 1 : 0;
  }

  const mainSeconds = Math.max(90, (minutes - warmMin - coolMin) * 60);
  const rest = restSeconds(profile, minutes);

  // 2) Sets per exercise scale with time.
  let setsPer = minutes <= 10 ? 2 : minutes <= 25 ? 2 : minutes <= 45 ? 3 : 4;
  if (senior) setsPer = Math.min(setsPer, 3);

  // 3) Fill exercises by pattern rotation until the time budget is used.
  let patterns = [...FOCUS_PATTERNS[focus]];
  if (senior && !patterns.includes('balance')) patterns.push('balance');
  if (!senior) patterns = patterns.filter((p) => p !== 'balance' || focus === 'lower');

  const used = new Set();
  const exercises = [];
  let used_s = 0;
  let i = 0;
  let guard = 0;
  while (guard++ < 40) {
    const pattern = patterns[i % patterns.length];
    i++;
    const ex = pickBest(candidatesFor(pattern, profile, used), profile);
    if (!ex) {
      if (i > patterns.length * 3) break;
      continue;
    }
    const cost = setsPer * (setWorkSeconds(ex) + rest);
    if (used_s + cost > mainSeconds) {
      // Try squeezing in with fewer sets, otherwise stop.
      const fewer = Math.floor((mainSeconds - used_s) / (setWorkSeconds(ex) + rest));
      if (fewer >= 1 && exercises.length < 2) {
        used.add(ex.id);
        exercises.push({ ...ex, uid: `${ex.id}_${exercises.length}`, sets: makeSets(ex, fewer) });
        used_s += fewer * (setWorkSeconds(ex) + rest);
      }
      break;
    }
    used.add(ex.id);
    exercises.push({ ...ex, uid: `${ex.id}_${exercises.length}`, sets: makeSets(ex, setsPer) });
    used_s += cost;
    if (exercises.length >= 10) break;
  }

  // 4) Leftover time? Add extra sets round-robin (max 5 per exercise) until full.
  const maxSets = senior ? 4 : 5;
  let added = true;
  while (added) {
    added = false;
    for (const ex of exercises) {
      const cost = setWorkSeconds(ex) + rest;
      if (ex.sets.length < maxSets && used_s + cost <= mainSeconds) {
        ex.sets.push(makeSets(ex, 1)[0]);
        used_s += cost;
        added = true;
      }
    }
  }

  return {
    id: String(Date.now()),
    createdAt: Date.now(),
    minutes,
    focus,
    mode: profile.mode,
    rest,
    circuit: minutes <= 10,
    warmup: pickTimed(shuffle(WARMUP), warmMin * 60),
    cooldown: pickTimed(COOLDOWN, coolMin * 60),
    exercises,
  };
}

// Estimated seconds needed to finish everything not yet done.
export function estimateRemaining(plan) {
  let s = 0;
  for (const m of plan.warmup) if (!m.done) s += m.seconds;
  for (const ex of plan.exercises) {
    for (const set of ex.sets) if (!set.done) s += setWorkSeconds(ex) + plan.rest;
  }
  for (const m of plan.cooldown) if (!m.done) s += m.seconds;
  return s;
}

/**
 * Running behind? Trim the plan so it fits `secondsLeft`.
 * Order of cuts (keeps the workout safe & balanced):
 *   1. drop extra unfinished sets (keep at least 1 per exercise)
 *   2. drop whole unstarted exercises from the end
 *   3. shorten cool-down (never removed fully for 50+)
 * Warm-up is never cut once started.
 */
export function trimPlan(plan, secondsLeft) {
  const p = JSON.parse(JSON.stringify(plan));
  const fits = () => estimateRemaining(p) <= secondsLeft;
  const removed = { sets: 0, exercises: 0 };

  // 1) remove last unfinished set from exercises (from the end), keep >=1 set
  let changed = true;
  while (!fits() && changed) {
    changed = false;
    for (let i = p.exercises.length - 1; i >= 0 && !fits(); i--) {
      const ex = p.exercises[i];
      const undone = ex.sets.filter((s) => !s.done).length;
      if (undone > 0 && ex.sets.length > 1) {
        const idx = ex.sets.map((s) => s.done).lastIndexOf(false);
        ex.sets.splice(idx, 1);
        removed.sets++;
        changed = true;
      }
    }
  }

  // 2) remove unstarted exercises from the end (keep at least one exercise)
  for (let i = p.exercises.length - 1; i >= 1 && !fits(); i--) {
    if (p.exercises[i].sets.every((s) => !s.done)) {
      p.exercises.splice(i, 1);
      removed.exercises++;
    }
  }

  // 3) shorten cool-down
  const minCool = p.mode === 'active50' ? 1 : 0;
  while (!fits() && p.cooldown.filter((m) => !m.done).length > minCool) {
    p.cooldown.pop();
  }

  return { plan: p, removed };
}

// Swap an exercise for another with the same movement pattern.
export function swapExercise(plan, uid, profile) {
  const p = JSON.parse(JSON.stringify(plan));
  const idx = p.exercises.findIndex((e) => e.uid === uid);
  if (idx < 0) return plan;
  const current = p.exercises[idx];
  const used = new Set(p.exercises.map((e) => e.id));
  const options = candidatesFor(current.pattern, profile, used);
  if (!options.length) return plan;
  const next = options[Math.floor(Math.random() * options.length)];
  p.exercises[idx] = {
    ...next,
    uid: `${next.id}_${Date.now()}`,
    sets: current.sets.map((s) => ({ reps: String(next.reps), weight: '', done: false })),
  };
  return p;
}
