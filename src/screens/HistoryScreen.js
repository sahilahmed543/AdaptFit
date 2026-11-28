import React from 'react';
import { FlatList, Text, View, StyleSheet } from 'react-native';
import { colors, makeScale } from '../theme';
import { Card, fmtTime } from '../components/UI';
import { FOCUS_LABELS } from '../data/exercises';

export default function HistoryScreen({ profile, history }) {
  const scale = makeScale(profile);

  if (!history.length) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 }}>
        <Text style={{ color: colors.text, fontSize: scale.f(20), fontWeight: '800' }}>No workouts yet</Text>
        <Text style={{ color: colors.sub, fontSize: scale.f(14), marginTop: 6, textAlign: 'center' }}>
          Pick a time on the Workout tab and start your first session.
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      data={history}
      keyExtractor={(w) => w.id}
      contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
      ListHeaderComponent={<Text style={[styles.h1, { fontSize: scale.f(26) }]}>History</Text>}
      renderItem={({ item: w }) => <WorkoutCard w={w} scale={scale} />}
    />
  );
}

export function WorkoutCard({ w, scale }) {
  const d = new Date(w.finishedAt);
  const onTime = w.durationSec <= w.plannedMin * 60 + 30;
  return (
    <Card style={{ marginBottom: 12 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ color: colors.text, fontSize: scale.f(17), fontWeight: '800' }}>
          {FOCUS_LABELS[w.focus] || 'Workout'}
        </Text>
        <Text style={{ color: colors.sub, fontSize: scale.f(13) }}>
          {d.toLocaleDateString()} {d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Text>
      </View>
      <View style={styles.stats}>
        <Text style={[styles.stat, { fontSize: scale.f(13) }]}>⏱ {fmtTime(w.durationSec)} / {w.plannedMin}:00</Text>
        <Text style={[styles.stat, { fontSize: scale.f(13) }]}>{w.setsDone} sets</Text>
        {w.volume > 0 && <Text style={[styles.stat, { fontSize: scale.f(13) }]}>{Math.round(w.volume)} kg</Text>}
        <Text style={[styles.stat, { fontSize: scale.f(13), color: onTime ? colors.good : colors.warn }]}>
          {onTime ? 'On time' : 'Over time'}
        </Text>
      </View>
      {w.exercises.map((e) => (
        <Text key={e.id} style={{ color: colors.sub, fontSize: scale.f(14), paddingVertical: 2 }}>
          {e.sets.length} × {e.name}
          {e.weighted && e.sets.length ? `  ·  best ${Math.max(...e.sets.map((s) => s.weight))}kg` : ''}
        </Text>
      ))}
      {w.prs?.length > 0 && (
        <View style={styles.prBox}>
          <Text style={{ color: colors.gold, fontWeight: '900', fontSize: scale.f(14), marginBottom: 4 }}>
            🏆 {w.prs.length} new PR{w.prs.length > 1 ? 's' : ''}
          </Text>
          {w.prs.map((p, i) => (
            <Text key={i} style={{ color: colors.text, fontSize: scale.f(13), paddingVertical: 1 }}>
              {p.name} · {p.kind}: <Text style={{ color: colors.gold, fontWeight: '800' }}>{p.text}</Text>
            </Text>
          ))}
        </View>
      )}
      {w.adaptations > 0 && (
        <Text style={{ color: colors.accent, fontSize: scale.f(12), marginTop: 6 }}>
          Adapted {w.adaptations}× to fit your time
        </Text>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  h1: { color: colors.text, fontWeight: '800', marginBottom: 16 },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginVertical: 8 },
  stat: { color: colors.text, fontWeight: '600' },
  prBox: {
    marginTop: 10,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.gold,
    backgroundColor: colors.accentDim,
  },
});
