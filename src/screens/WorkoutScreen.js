import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ScrollView,
  Text,
  View,
  StyleSheet,
  TextInput,
  Pressable,
  Alert,
  Vibration,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { colors, makeScale } from '../theme';
import { Button, Card, fmtTime } from '../components/UI';
import { estimateRemaining, trimPlan, swapExercise } from '../logic/generator';
import { bestsFor, checkPR } from '../logic/prs';

export default function WorkoutScreen({ initialPlan, profile, history, onFinish, onCancel }) {
  const scale = makeScale(profile);
  const [plan, setPlan] = useState(initialPlan);
  const [startedAt] = useState(Date.now());
  const [now, setNow] = useState(Date.now());
  const [restEndsAt, setRestEndsAt] = useState(null);
  const [trims, setTrims] = useState(0);
  const restAlerted = useRef(false);
  const [prToast, setPrToast] = useState(null);
  const toastTimer = useRef(null);
  useEffect(() => () => clearTimeout(toastTimer.current), []);

  // 1-second clock
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  // Rest finished -> buzz once
  useEffect(() => {
    if (restEndsAt && now >= restEndsAt && !restAlerted.current) {
      restAlerted.current = true;
      Vibration.vibrate([0, 300, 150, 300]);
      setRestEndsAt(null);
    }
  }, [now, restEndsAt]);

  const elapsed = (now - startedAt) / 1000;
  const budget = plan.minutes * 60;
  const timeLeft = budget - elapsed;
  const needed = estimateRemaining(plan);
  const behindBy = needed - timeLeft; // >0 means we won't finish in time
  const restLeft = restEndsAt ? Math.max(0, (restEndsAt - now) / 1000) : 0;

  // "Previous" column like Hevy: last logged set for this exercise
  const previous = useMemo(() => {
    const map = {};
    for (const w of history) {
      for (const ex of w.exercises) {
        if (!map[ex.id] && ex.sets.length) map[ex.id] = ex.sets;
      }
    }
    return map;
  }, [history]);

  const allDone = useMemo(
    () =>
      plan.exercises.every((e) => e.sets.every((s) => s.done)) &&
      plan.warmup.every((m) => m.done) &&
      plan.cooldown.every((m) => m.done),
    [plan]
  );

  // ---- mutations ----
  const update = (fn) =>
    setPlan((prev) => {
      const p = JSON.parse(JSON.stringify(prev));
      fn(p);
      return p;
    });

  const toggleSet = (exIdx, setIdx) => {
    const ex = plan.exercises[exIdx];
    const set = ex.sets[setIdx];
    const wasDone = set.done;
    // PR check happens when a set is ticked
    const pr = wasDone ? null : checkPR(ex, set, bestsFor(ex.id, history, plan, { ei: exIdx, si: setIdx }));
    update((p) => {
      p.exercises[exIdx].sets[setIdx].done = !wasDone;
      p.exercises[exIdx].sets[setIdx].pr = pr;
    });
    if (pr) {
      Vibration.vibrate([0, 80, 60, 80, 60, 200]);
      setPrToast({ name: ex.name, ...pr });
      clearTimeout(toastTimer.current);
      toastTimer.current = setTimeout(() => setPrToast(null), 3500);
    }
    if (!wasDone) {
      restAlerted.current = false;
      setRestEndsAt(Date.now() + plan.rest * 1000);
    }
  };

  const editSet = (exIdx, setIdx, field, value) =>
    update((p) => {
      p.exercises[exIdx].sets[setIdx][field] = value.replace(/[^0-9.]/g, '');
    });

  const addSet = (exIdx) =>
    update((p) => {
      const ex = p.exercises[exIdx];
      const last = ex.sets[ex.sets.length - 1];
      ex.sets.push({ reps: last?.reps ?? String(ex.reps), weight: last?.weight ?? '', done: false });
    });

  const toggleTimed = (section, idx) =>
    update((p) => {
      p[section][idx].done = !p[section][idx].done;
    });

  const fitToTime = () => {
    const { plan: trimmed, removed } = trimPlan(plan, Math.max(60, timeLeft));
    setPlan(trimmed);
    setTrims((t) => t + 1);
    const parts = [];
    if (removed.sets) parts.push(`${removed.sets} set${removed.sets > 1 ? 's' : ''}`);
    if (removed.exercises) parts.push(`${removed.exercises} exercise${removed.exercises > 1 ? 's' : ''}`);
    Alert.alert('Adapted', parts.length ? `Removed ${parts.join(' and ')} so you finish on time.` : 'Shortened the cool-down.');
  };

  const finish = () => {
    const doIt = () => {
      const exercises = plan.exercises
        .map((ex) => ({
          id: ex.id,
          name: ex.name,
          type: ex.type,
          weighted: ex.weighted,
          sets: ex.sets
            .filter((s) => s.done)
            .map((s) => ({ reps: Number(s.reps) || 0, weight: Number(s.weight) || 0, pr: !!s.pr })),
        }))
        .filter((e) => e.sets.length);
      const prs = [];
      plan.exercises.forEach((ex) =>
        ex.sets.forEach((s) => s.done && s.pr && prs.push({ name: ex.name, kind: s.pr.kind, text: s.pr.text }))
      );
      const volume = exercises.reduce(
        (a, e) => a + e.sets.reduce((b, s) => b + (e.weighted ? s.reps * s.weight : 0), 0),
        0
      );
      onFinish({
        id: plan.id,
        finishedAt: Date.now(),
        durationSec: Math.round(elapsed),
        plannedMin: plan.minutes,
        focus: plan.focus,
        mode: plan.mode,
        exercises,
        setsDone: exercises.reduce((a, e) => a + e.sets.length, 0),
        volume,
        adaptations: trims,
        prs,
      });
    };
    if (!allDone) {
      Alert.alert('Finish workout?', 'Some sets are not ticked. Only completed sets will be saved.', [
        { text: 'Keep going', style: 'cancel' },
        { text: 'Finish', onPress: doIt },
      ]);
    } else doIt();
  };

  const cancel = () =>
    Alert.alert('Discard workout?', 'Nothing will be saved.', [
      { text: 'No', style: 'cancel' },
      { text: 'Discard', style: 'destructive', onPress: onCancel },
    ]);

  // ---- render ----
  const timeColor = timeLeft < 0 ? colors.bad : behindBy > 60 ? colors.warn : colors.good;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {/* Header: elapsed vs. time budget */}
      <View style={styles.header}>
        <Pressable onPress={cancel} hitSlop={12}>
          <Text style={{ color: colors.sub, fontSize: scale.f(15) }}>Cancel</Text>
        </Pressable>
        <View style={{ alignItems: 'center' }}>
          <Text style={{ color: colors.text, fontSize: scale.f(22), fontWeight: '800' }}>{fmtTime(elapsed)}</Text>
          <Text style={{ color: timeColor, fontSize: scale.f(12), fontWeight: '700' }}>
            {timeLeft >= 0 ? `${fmtTime(timeLeft)} left of ${plan.minutes}:00` : `${fmtTime(-timeLeft)} over`}
          </Text>
        </View>
        <Pressable onPress={finish} hitSlop={12}>
          <Text style={{ color: colors.good, fontSize: scale.f(15), fontWeight: '800' }}>Finish</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 140 }} keyboardShouldPersistTaps="handled">
        {/* Adaptive banner */}
        {behindBy > 60 && timeLeft > 0 && (
          <Card style={[styles.banner, { borderColor: colors.warn }]}>
            <Text style={{ color: colors.warn, fontWeight: '800', fontSize: scale.f(15) }}>
              Running ~{Math.ceil(behindBy / 60)} min behind
            </Text>
            <Text style={{ color: colors.sub, fontSize: scale.f(13), marginVertical: 6 }}>
              AdaptFit can trim the rest of your workout so you still finish on time.
            </Text>
            <Button title="Fit to my time" variant="primary" onPress={fitToTime} scale={scale} />
          </Card>
        )}

        {profile.mode === 'active50' && (
          <Text style={{ color: colors.sub, fontSize: scale.f(13), marginBottom: 12 }}>
            Keep a sturdy chair nearby. Stop if you feel pain, dizziness or chest discomfort.
          </Text>
        )}

        {plan.warmup.length > 0 && (
          <TimedList title="Warm-up" items={plan.warmup} onToggle={(i) => toggleTimed('warmup', i)} scale={scale} />
        )}

        {plan.exercises.map((ex, exIdx) => (
          <Card key={ex.uid} style={{ marginBottom: 14 }}>
            <View style={styles.exHead}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.accent, fontSize: scale.f(17), fontWeight: '800' }}>{ex.name}</Text>
                {!!ex.tip && <Text style={{ color: colors.sub, fontSize: scale.f(12), marginTop: 2 }}>{ex.tip}</Text>}
              </View>
              <Pressable
                onPress={() => setPlan((p) => swapExercise(p, ex.uid, profile))}
                disabled={ex.sets.some((s) => s.done)}
                hitSlop={8}
              >
                <Text style={{ color: ex.sets.some((s) => s.done) ? colors.border : colors.sub, fontSize: scale.f(13) }}>
                  Swap
                </Text>
              </Pressable>
            </View>

            <View style={styles.setRowHead}>
              <Text style={[styles.col, styles.colSet, { fontSize: scale.f(12) }]}>SET</Text>
              <Text style={[styles.col, styles.colPrev, { fontSize: scale.f(12) }]}>PREVIOUS</Text>
              {ex.weighted && <Text style={[styles.col, styles.colIn, { fontSize: scale.f(12) }]}>KG</Text>}
              <Text style={[styles.col, styles.colIn, { fontSize: scale.f(12) }]}>{ex.type === 'time' ? 'SEC' : 'REPS'}</Text>
              <Text style={[styles.col, styles.colCheck, { fontSize: scale.f(12) }]}>✓</Text>
            </View>

            {ex.sets.map((s, setIdx) => {
              const prev = previous[ex.id]?.[setIdx];
              const prevText = prev ? (ex.weighted ? `${prev.weight}kg × ${prev.reps}` : `${prev.reps}`) : '–';
              return (
                <View key={setIdx} style={[styles.setRow, s.done && { backgroundColor: colors.doneRow }]}>
                  <Text style={[styles.col, styles.colSet, { color: s.pr ? colors.gold : colors.text, fontSize: scale.f(15) }]}>
                    {s.pr ? '🏆' : setIdx + 1}
                  </Text>
                  <Text style={[styles.col, styles.colPrev, { fontSize: scale.f(13) }]}>{prevText}</Text>
                  {ex.weighted && (
                    <TextInput
                      value={s.weight}
                      onChangeText={(v) => editSet(exIdx, setIdx, 'weight', v)}
                      keyboardType="decimal-pad"
                      placeholder={prev ? String(prev.weight) : '0'}
                      placeholderTextColor={colors.sub}
                      style={[styles.input, styles.colIn, { fontSize: scale.f(15), minHeight: scale.touch - 8 }]}
                    />
                  )}
                  <TextInput
                    value={s.reps}
                    onChangeText={(v) => editSet(exIdx, setIdx, 'reps', v)}
                    keyboardType="number-pad"
                    style={[styles.input, styles.colIn, { fontSize: scale.f(15), minHeight: scale.touch - 8 }]}
                  />
                  <Pressable
                    onPress={() => toggleSet(exIdx, setIdx)}
                    style={[
                      styles.check,
                      styles.colCheck,
                      { minHeight: scale.touch - 8 },
                      s.done && { backgroundColor: colors.good, borderColor: colors.good },
                    ]}
                  >
                    <Text style={{ color: s.done ? colors.onAccent : colors.sub, fontWeight: '900', fontSize: scale.f(16) }}>✓</Text>
                  </Pressable>
                </View>
              );
            })}

            <Pressable onPress={() => addSet(exIdx)} style={styles.addSet}>
              <Text style={{ color: colors.sub, fontSize: scale.f(14), fontWeight: '700' }}>+ Add set</Text>
            </Pressable>
          </Card>
        ))}

        {plan.cooldown.length > 0 && (
          <TimedList title="Cool-down" items={plan.cooldown} onToggle={(i) => toggleTimed('cooldown', i)} scale={scale} />
        )}

        <Button title="Finish workout" variant="good" onPress={finish} scale={scale} style={{ marginTop: 8 }} />
      </ScrollView>

      {/* PR toast */}
      {prToast && (
        <Pressable onPress={() => setPrToast(null)} style={styles.prToast}>
          <Text style={{ fontSize: scale.f(26) }}>🏆</Text>
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.onAccent, fontWeight: '900', fontSize: scale.f(16) }}>NEW PR!</Text>
            <Text style={{ color: colors.onAccent, fontWeight: '700', fontSize: scale.f(13) }}>
              {prToast.name} · {prToast.kind}: {prToast.text}
            </Text>
          </View>
        </Pressable>
      )}

      {/* Rest timer bar */}
      {restEndsAt && (
        <View style={styles.restBar}>
          <Text style={{ color: colors.text, fontSize: scale.f(20), fontWeight: '800', flex: 1 }}>
            Rest {fmtTime(restLeft)}
          </Text>
          <Button title="-15" variant="ghost" scale={scale} style={styles.restBtn}
            onPress={() => setRestEndsAt((t) => Math.max(Date.now(), t - 15000))} />
          <Button title="+15" variant="ghost" scale={scale} style={styles.restBtn}
            onPress={() => setRestEndsAt((t) => t + 15000)} />
          <Button title="Skip" scale={scale} style={styles.restBtn} onPress={() => setRestEndsAt(null)} />
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

function TimedList({ title, items, onToggle, scale }) {
  return (
    <Card style={{ marginBottom: 14 }}>
      <Text style={{ color: colors.text, fontSize: scale.f(16), fontWeight: '800', marginBottom: 8 }}>{title}</Text>
      {items.map((m, i) => (
        <Pressable key={m.id} onPress={() => onToggle(i)} style={[styles.timedRow, { minHeight: scale.touch }]}>
          <View style={[styles.box, m.done && { backgroundColor: colors.good, borderColor: colors.good }]}>
            {m.done && <Text style={{ color: colors.onAccent, fontWeight: '900' }}>✓</Text>}
          </View>
          <Text style={{ color: m.done ? colors.sub : colors.text, fontSize: scale.f(15), flex: 1 }}>{m.name}</Text>
          <Text style={{ color: colors.sub, fontSize: scale.f(13) }}>{m.seconds}s</Text>
        </Pressable>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  banner: { marginBottom: 14, borderWidth: 1 },
  exHead: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10, gap: 10 },
  setRowHead: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 4, marginBottom: 4 },
  setRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4, paddingHorizontal: 4, borderRadius: 8, gap: 6 },
  col: { color: colors.sub, fontWeight: '700', textAlign: 'center' },
  colSet: { width: 32 },
  colPrev: { flex: 1.4 },
  colIn: { flex: 1 },
  colCheck: { width: 44 },
  input: {
    backgroundColor: colors.cardAlt,
    borderRadius: 8,
    color: colors.text,
    textAlign: 'center',
    fontWeight: '700',
  },
  check: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addSet: { marginTop: 8, paddingVertical: 10, alignItems: 'center', backgroundColor: colors.cardAlt, borderRadius: 8 },
  timedRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  box: {
    width: 26,
    height: 26,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  restBar: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 16,
    backgroundColor: colors.cardAlt,
    borderRadius: 16,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  restBtn: { paddingHorizontal: 12 },
  prToast: {
    position: 'absolute',
    top: 70,
    left: 12,
    right: 12,
    backgroundColor: colors.gold,
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    elevation: 8,
    shadowColor: colors.gold,
    shadowOpacity: 0.5,
    shadowRadius: 12,
  },
});
