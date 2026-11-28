// Profile / settings screen. Also used for first-time onboarding (isOnboarding).
import React, { useMemo, useState } from 'react';
import { ScrollView, Text, View, StyleSheet, TextInput, Pressable, Alert, Image } from 'react-native';
import { colors, makeScale } from '../theme';
import { Button } from '../components/UI';
import { clearAll } from '../storage';

// Developer contact, shown as plain text only (not tappable links).
const CONTACT = {
  email: 'sahilahmeda2005@gmail.com',
  phone: '+91 96634 99917',
};
const APP_VERSION = '1.0.0';

const OPTIONS = {
  mode: [
    { v: 'standard', l: 'Standard', d: 'Full exercise library, normal rest times' },
    { v: 'active50', l: 'Active 50+', d: 'Low-impact, home-friendly, larger text, balance work' },
  ],
  equipment: [
    { v: 'none', l: 'No equipment', d: 'Bodyweight, chair and wall only' },
    { v: 'dumbbells', l: 'Dumbbells', d: 'A pair of dumbbells at home' },
    { v: 'gym', l: 'Full gym', d: 'Barbells, machines and cables' },
  ],
  goal: [
    { v: 'general', l: 'General fitness', d: 'Balanced strength and conditioning' },
    { v: 'strength', l: 'Strength', d: 'Longer rest between sets' },
    { v: 'mobility', l: 'Mobility', d: 'Move better, feel better' },
  ],
};

const DEFAULT = { name: '', mode: 'standard', equipment: 'none', goal: 'general', defaultMinutes: 20 };

export default function ProfileScreen({ initial, onSave, isOnboarding, onReset, history = [] }) {
  const [p, setP] = useState(initial || DEFAULT);
  const scale = makeScale(p);
  const set = (k, v) => setP((prev) => ({ ...prev, [k]: v }));
  const dirty = isOnboarding || JSON.stringify(p) !== JSON.stringify(initial);

  const stats = useMemo(() => {
    const minutes = Math.round(history.reduce((a, w) => a + (w.durationSec || 0), 0) / 60);
    const prs = history.reduce((a, w) => a + (w.prs?.length || 0), 0);
    return { workouts: history.length, minutes, prs };
  }, [history]);

  const initials =
    p.name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0].toUpperCase())
      .join('') || '?';

  const t = (n) => ({ fontSize: scale.f(n) });

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
        {isOnboarding ? (
          <View style={{ alignItems: 'center', marginTop: 8, marginBottom: 28 }}>
            <Image source={require('../../assets/logo.png')} style={styles.heroLogo} resizeMode="contain" />
            <Text style={[styles.muted, t(15), { marginTop: 4, textAlign: 'center' }]}>
              Set up your profile. You can change this anytime.
            </Text>
          </View>
        ) : (
          <Text style={[styles.pageTitle, t(28)]}>Profile</Text>
        )}

        {/* Identity */}
        <View style={styles.identity}>
          <View style={[styles.avatar, { width: scale.f(64), height: scale.f(64), borderRadius: scale.f(32) }]}>
            <Text style={[styles.avatarText, t(24)]}>{initials}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.fieldLabel, t(12)]}>Name</Text>
            <TextInput
              value={p.name}
              onChangeText={(v) => set('name', v)}
              placeholder="Your name"
              placeholderTextColor={colors.sub}
              style={[styles.nameInput, t(18)]}
              returnKeyType="done"
            />
            <Text style={[styles.muted, t(13), { marginTop: 2 }]}>
              {OPTIONS.mode.find((o) => o.v === p.mode)?.l} ·{' '}
              {OPTIONS.equipment.find((o) => o.v === p.equipment)?.l}
            </Text>
          </View>
        </View>

        {/* Stats */}
        {!isOnboarding && (
          <View style={styles.statsRow}>
            <Stat value={stats.workouts} label="Workouts" scale={scale} />
            <View style={styles.statDivider} />
            <Stat value={stats.minutes} label="Minutes" scale={scale} />
            <View style={styles.statDivider} />
            <Stat value={stats.prs} label="PRs" scale={scale} gold />
          </View>
        )}

        <Group title="Training mode" scale={scale}>
          <OptionList options={OPTIONS.mode} value={p.mode} onChange={(v) => set('mode', v)} scale={scale} />
        </Group>
        {p.mode === 'active50' && (
          <Text style={[styles.note, t(13)]}>
            Warm-up and cool-down are never skipped. Keep a sturdy chair nearby during workouts.
          </Text>
        )}

        <Group title="Equipment" scale={scale}>
          <OptionList options={OPTIONS.equipment} value={p.equipment} onChange={(v) => set('equipment', v)} scale={scale} />
        </Group>

        <Group title="Goal" scale={scale}>
          <OptionList options={OPTIONS.goal} value={p.goal} onChange={(v) => set('goal', v)} scale={scale} />
        </Group>

        {!isOnboarding && (
          <>
            <Group title="Contact" scale={scale}>
              <InfoRow label="Email" value={CONTACT.email} scale={scale} />
              <View style={styles.rowDivider} />
              <InfoRow label="Phone" value={CONTACT.phone} scale={scale} />
            </Group>
            <Text style={[styles.note, t(12)]}>Press and hold to copy.</Text>

            <Group title="Data" scale={scale}>
              <Pressable
                style={[styles.row, { minHeight: scale.touch }]}
                onPress={() =>
                  Alert.alert('Reset all data?', 'This permanently deletes your profile and workout history.', [
                    { text: 'Cancel', style: 'cancel' },
                    {
                      text: 'Reset',
                      style: 'destructive',
                      onPress: async () => {
                        await clearAll();
                        onReset?.();
                      },
                    },
                  ])
                }
              >
                <Text style={[{ color: colors.bad, fontWeight: '600' }, t(15)]}>Reset all data</Text>
              </Pressable>
            </Group>

            <View style={{ alignItems: 'center', marginTop: 8 }}>
              <Image source={require('../../assets/logo-mark.png')} style={styles.footerLogo} />
              <Text style={[styles.footer, t(12)]}>AdaptFit · Version {APP_VERSION}</Text>
            </View>
          </>
        )}
      </ScrollView>

      {/* Save bar only appears when something changed */}
      {dirty && (
        <View style={styles.saveBar}>
          <Button
            title={isOnboarding ? 'Get started' : 'Save changes'}
            onPress={() => onSave({ ...p, name: p.name.trim() })}
            scale={scale}
          />
        </View>
      )}
    </View>
  );
}

function Group({ title, children, scale }) {
  return (
    <View style={{ marginBottom: 22 }}>
      <Text style={[styles.groupTitle, { fontSize: scale.f(12) }]}>{title.toUpperCase()}</Text>
      <View style={styles.group}>{children}</View>
    </View>
  );
}

function OptionList({ options, value, onChange, scale }) {
  return options.map((o, i) => {
    const selected = o.v === value;
    return (
      <View key={o.v}>
        {i > 0 && <View style={styles.rowDivider} />}
        <Pressable
          onPress={() => onChange(o.v)}
          style={({ pressed }) => [styles.row, { minHeight: scale.touch + 10 }, pressed && { backgroundColor: colors.cardAlt }]}
        >
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={{ color: colors.text, fontSize: scale.f(15), fontWeight: '600' }}>{o.l}</Text>
            <Text style={{ color: colors.sub, fontSize: scale.f(12), marginTop: 2 }}>{o.d}</Text>
          </View>
          <View style={[styles.radio, selected && { borderColor: colors.accent }]}>
            {selected && <View style={styles.radioDot} />}
          </View>
        </Pressable>
      </View>
    );
  });
}

// Display-only row: NOT a link. Text is selectable so it can be copied.
function InfoRow({ label, value, scale }) {
  return (
    <View style={[styles.row, { minHeight: scale.touch + 6 }]}>
      <Text style={{ color: colors.sub, fontSize: scale.f(14), width: scale.f(64) }}>{label}</Text>
      <Text
        selectable
        dataDetectorType="none"
        style={{ color: colors.text, fontSize: scale.f(15), fontWeight: '600', flex: 1, textAlign: 'right' }}
      >
        {value}
      </Text>
    </View>
  );
}

function Stat({ value, label, scale, gold }) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Text style={{ color: gold ? colors.gold : colors.text, fontSize: scale.f(22), fontWeight: '800' }}>{value}</Text>
      <Text style={{ color: colors.sub, fontSize: scale.f(12), marginTop: 2 }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 20, paddingBottom: 120 },
  brand: { color: colors.text, fontWeight: '900', letterSpacing: 1 },
  pageTitle: { color: colors.text, fontWeight: '800', marginTop: 8, marginBottom: 20 },
  muted: { color: colors.sub },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 20 },
  avatar: {
    backgroundColor: colors.accentDim,
    borderWidth: 1.5,
    borderColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: colors.accent, fontWeight: '800' },
  fieldLabel: { color: colors.sub, fontWeight: '600' },
  nameInput: {
    color: colors.text,
    fontWeight: '700',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 14,
    marginBottom: 26,
  },
  statDivider: { width: 1, height: 32, backgroundColor: colors.border },
  groupTitle: { color: colors.sub, fontWeight: '700', letterSpacing: 0.8, marginBottom: 8, marginLeft: 4 },
  group: {
    backgroundColor: colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10 },
  rowDivider: { height: 1, backgroundColor: colors.border, marginLeft: 16 },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.accent },
  note: { color: colors.sub, marginTop: -14, marginBottom: 22, marginLeft: 4 },
  footer: { color: colors.sub, textAlign: 'center', marginTop: 8 },
  heroLogo: { width: 260, height: 260, borderRadius: 24 },
  footerLogo: { width: 40, height: 40, borderRadius: 10, opacity: 0.9 },
  saveBar: {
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
