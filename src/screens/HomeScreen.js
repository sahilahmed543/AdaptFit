import React, { useMemo, useState } from 'react';
import { ScrollView, Text, View, StyleSheet, Pressable, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, makeScale } from '../theme';
import { Button } from '../components/UI';
import { generateWorkout, estimateRemaining } from '../logic/generator';
import { FOCUS_LABELS } from '../data/exercises';

const TIMES = [5, 10, 15, 20, 30, 45, 60, 90];
const FOCUS_META = {
  full: { icon: 'body-outline', sub: 'Every major muscle' },
  upper: { icon: 'barbell-outline', sub: 'Push and pull' },
  lower: { icon: 'walk-outline', sub: 'Legs and glutes' },
  cardio: { icon: 'pulse-outline', sub: 'Heart rate and core' },
};
const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

export default function HomeScreen({ profile, history, onStart }) {
  const scale = makeScale(profile);
  const t = (n) => ({ fontSize: scale.f(n) });
  const [minutes, setMinutes] = useState(profile.defaultMinutes || 20);
  const [focus, setFocus] = useState('full');
  const [seed, setSeed] = useState(0);

  const plan = useMemo(() => generateWorkout(minutes, focus, profile), [minutes, focus, profile, seed]);
  const estMin = Math.round(estimateRemaining(plan) / 60);
  const totalSets = plan.exercises.reduce((a, e) => a + e.sets.length, 0);

  // Which days this week (Mon–Sun) had a workout
  const week = useMemo(() => {
    const now = new Date();
    const monday = new Date(now);
    monday.setHours(0, 0, 0, 0);
    monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
    const done = new Array(7).fill(false);
    let mins = 0;
    for (const w of history) {
      if (w.finishedAt >= monday.getTime()) {
        done[(new Date(w.finishedAt).getDay() + 6) % 7] = true;
        mins += w.durationSec / 60;
      }
    }
    return { done, today: (now.getDay() + 6) % 7, count: done.filter(Boolean).length, mins: Math.round(mins) };
  }, [history]);

  const dateLine = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  const initials =
    (profile.name || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0].toUpperCase())
      .join('') || 'A';

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.wrap}>
        {/* Header */}
        <View style={styles.header}>
          <Image source={require('../../assets/logo-mark.png')} style={styles.logoMark} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.eyebrow, t(12)]}>{dateLine.toUpperCase()}</Text>
            <Text style={[styles.title, t(26)]}>{greeting()}</Text>
          </View>
          <View style={styles.avatar}>
            <Text style={[styles.avatarText, t(15)]}>{initials}</Text>
          </View>
        </View>

        {/* This week */}
        <View style={styles.weekCard}>
          <View style={styles.weekTop}>
            <Text style={[styles.cardLabel, t(12)]}>THIS WEEK</Text>
            <Text style={[styles.muted, t(12)]}>
              {week.count} {week.count === 1 ? 'session' : 'sessions'} · {week.mins} min
            </Text>
          </View>
          <View style={styles.daysRow}>
            {DAYS.map((d, i) => (
              <View key={i} style={{ alignItems: 'center', gap: 6 }}>
                <View
                  style={[
                    styles.dayDot,
                    week.done[i] && styles.dayDone,
                    i === week.today && !week.done[i] && styles.dayToday,
                  ]}
                >
                  {week.done[i] && <Ionicons name="checkmark" size={14} color={colors.onAccent} />}
                </View>
                <Text style={[{ color: i === week.today ? colors.text : colors.sub, fontWeight: '600' }, t(11)]}>{d}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Time */}
        <Text style={[styles.section, t(12)]}>TIME AVAILABLE</Text>
        <View style={styles.timeHero}>
          <Text style={[styles.timeBig, t(56)]}>{minutes}</Text>
          <Text style={[styles.timeUnit, t(16)]}>minutes</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 4 }}>
          {TIMES.map((m) => {
            const sel = m === minutes;
            return (
              <Pressable
                key={m}
                onPress={() => setMinutes(m)}
                style={[styles.timePill, { minHeight: scale.touch - 6 }, sel && styles.timePillSel]}
              >
                <Text style={[{ color: sel ? colors.onAccent : colors.text, fontWeight: '700' }, t(15)]}>{m}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Focus */}
        <Text style={[styles.section, t(12), { marginTop: 26 }]}>FOCUS</Text>
        <View style={styles.focusGrid}>
          {Object.keys(FOCUS_LABELS).map((k) => {
            const sel = k === focus;
            return (
              <Pressable key={k} onPress={() => setFocus(k)} style={[styles.focusCard, sel && styles.focusSel]}>
                <Ionicons name={FOCUS_META[k].icon} size={scale.f(22)} color={sel ? colors.accent : colors.sub} />
                <Text style={[{ color: colors.text, fontWeight: '700', marginTop: 10 }, t(15)]}>{FOCUS_LABELS[k]}</Text>
                <Text style={[styles.muted, t(12), { marginTop: 2 }]}>{FOCUS_META[k].sub}</Text>
              </Pressable>
            );
          })}
        </View>

        {/* Plan preview */}
        <View style={styles.planHeader}>
          <Text style={[styles.section, t(12), { marginBottom: 0 }]}>YOUR SESSION</Text>
          <Pressable onPress={() => setSeed((s) => s + 1)} hitSlop={10} style={styles.shuffle}>
            <Ionicons name="shuffle" size={16} color={colors.accent} />
            <Text style={[{ color: colors.accent, fontWeight: '700' }, t(13)]}>Shuffle</Text>
          </Pressable>
        </View>

        <View style={styles.planCard}>
          <View style={styles.metaRow}>
            <Meta icon="time-outline" value={`~${estMin} min`} scale={scale} />
            <Meta icon="list-outline" value={`${plan.exercises.length} exercises`} scale={scale} />
            <Meta icon="layers-outline" value={`${totalSets} sets`} scale={scale} />
          </View>

          {plan.warmup.length > 0 && (
            <PhaseRow label="Warm-up" detail={`${plan.warmup.length} moves`} scale={scale} />
          )}
          {plan.exercises.map((ex, i) => (
            <View key={ex.uid} style={styles.exRow}>
              <Text style={[styles.exIndex, t(13)]}>{String(i + 1).padStart(2, '0')}</Text>
              <Text style={[styles.exName, t(15)]} numberOfLines={1}>
                {ex.name}
              </Text>
              <Text style={[styles.muted, t(13)]}>
                {ex.sets.length} × {ex.type === 'time' ? `${ex.reps}s` : ex.reps}
              </Text>
            </View>
          ))}
          {plan.cooldown.length > 0 && (
            <PhaseRow label="Cool-down" detail={`${plan.cooldown.length} stretches`} scale={scale} />
          )}

          <Text style={[styles.muted, t(12), { marginTop: 12 }]}>
            {plan.circuit ? 'Quick circuit · ' : ''}
            {plan.rest}s rest between sets
          </Text>
        </View>
      </ScrollView>

      {/* Sticky start */}
      <View style={styles.startBar}>
        <Button title={`Start ${minutes}-minute workout`} onPress={() => onStart(plan)} scale={scale} />
      </View>
    </View>
  );
}

function Meta({ icon, value, scale }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Ionicons name={icon} size={scale.f(15)} color={colors.sub} />
      <Text style={{ color: colors.text, fontSize: scale.f(13), fontWeight: '600' }}>{value}</Text>
    </View>
  );
}

function PhaseRow({ label, detail, scale }) {
  return (
    <View style={styles.phaseRow}>
      <View style={styles.phaseLine} />
      <Text style={{ color: colors.sub, fontSize: scale.f(12), fontWeight: '700', letterSpacing: 0.5 }}>
        {label.toUpperCase()} · {detail}
      </Text>
      <View style={styles.phaseLine} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 20, paddingBottom: 120 },
  header: { flexDirection: 'row', alignItems: 'center', marginTop: 4, marginBottom: 22, gap: 12 },
  logoMark: { width: 46, height: 46, borderRadius: 12, borderWidth: 1, borderColor: colors.border },
  eyebrow: { color: colors.sub, fontWeight: '700', letterSpacing: 1 },
  title: { color: colors.text, fontWeight: '800', marginTop: 4 },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1.5,
    borderColor: colors.accent,
    backgroundColor: colors.accentDim,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: colors.accent, fontWeight: '800' },
  muted: { color: colors.sub },

  weekCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginBottom: 28,
  },
  weekTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 },
  cardLabel: { color: colors.sub, fontWeight: '700', letterSpacing: 0.8 },
  daysRow: { flexDirection: 'row', justifyContent: 'space-between' },
  dayDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.cardAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayDone: { backgroundColor: colors.accent },
  dayToday: { borderWidth: 1.5, borderColor: colors.accent },

  section: { color: colors.sub, fontWeight: '700', letterSpacing: 0.8, marginBottom: 10 },
  timeHero: { flexDirection: 'row', alignItems: 'baseline', gap: 8, marginBottom: 12 },
  timeBig: { color: colors.text, fontWeight: '900', letterSpacing: -1 },
  timeUnit: { color: colors.sub, fontWeight: '600' },
  timePill: {
    minWidth: 54,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timePillSel: { backgroundColor: colors.accent, borderColor: colors.accent },

  focusGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  focusCard: {
    flexGrow: 1,
    flexBasis: '45%',
    backgroundColor: colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
  },
  focusSel: { borderColor: colors.accent, backgroundColor: colors.accentDim },

  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 28,
    marginBottom: 10,
  },
  shuffle: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  planCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 14,
    marginBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  exRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 9, gap: 12 },
  exIndex: { color: colors.accent, fontWeight: '800', width: 22 },
  exName: { color: colors.text, fontWeight: '600', flex: 1 },
  phaseRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  phaseLine: { flex: 1, height: 1, backgroundColor: colors.border },

  startBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: 16,
    backgroundColor: colors.bg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
