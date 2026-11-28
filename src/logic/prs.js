// Personal record (PR) detection.
// Weighted lifts: heaviest weight, or best estimated 1-rep max (Epley formula).
// Bodyweight / timed moves: most reps (or longest hold) in one set.
// The first time someone does an exercise is NOT a PR (nothing to beat yet).

export const e1rm = (weight, reps) => (reps > 0 && weight > 0 ? weight * (1 + reps / 30) : 0);

// Best numbers so far for one exercise, from history plus other completed sets this session.
export function bestsFor(exId, history, plan, skip) {
  const b = { weight: 0, e1rm: 0, reps: 0, count: 0 };
  const take = (w, r) => {
    b.count++;
    b.weight = Math.max(b.weight, w);
    b.e1rm = Math.max(b.e1rm, e1rm(w, r));
    b.reps = Math.max(b.reps, r);
  };
  for (const w of history) {
    for (const ex of w.exercises) {
      if (ex.id === exId) ex.sets.forEach((s) => take(Number(s.weight) || 0, Number(s.reps) || 0));
    }
  }
  plan.exercises.forEach((ex, ei) => {
    if (ex.id !== exId) return;
    ex.sets.forEach((s, si) => {
      if (s.done && !(skip && skip.ei === ei && skip.si === si)) take(Number(s.weight) || 0, Number(s.reps) || 0);
    });
  });
  return b;
}

// Returns a PR description, or null.
export function checkPR(ex, set, bests) {
  if (bests.count === 0) return null;
  const w = Number(set.weight) || 0;
  const r = Number(set.reps) || 0;
  if (ex.weighted && w > 0) {
    if (w > bests.weight) return { kind: 'Heaviest weight', text: `${w} kg` };
    if (e1rm(w, r) > bests.e1rm + 0.01) return { kind: 'Best est. 1RM', text: `${Math.round(e1rm(w, r))} kg` };
    return null;
  }
  if (r > bests.reps) {
    return ex.type === 'time'
      ? { kind: 'Longest hold', text: `${r}s` }
      : { kind: 'Most reps', text: `${r} reps` };
  }
  return null;
}
