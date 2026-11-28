import React from 'react';
import { Pressable, Text, View, StyleSheet } from 'react-native';
import { colors } from '../theme';

export function Button({ title, onPress, variant = 'primary', scale, style, disabled }) {
  const bg =
    variant === 'primary' ? colors.accent : variant === 'danger' ? colors.bad : variant === 'good' ? colors.good : colors.cardAlt;
  const fg = variant === 'primary' || variant === 'good' ? colors.onAccent : colors.text;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.btn,
        { backgroundColor: bg, minHeight: scale?.touch ?? 46, opacity: disabled ? 0.4 : pressed ? 0.75 : 1 },
        style,
      ]}
    >
      <Text style={[styles.btnText, { color: fg, fontSize: scale ? scale.f(16) : 16 }]}>{title}</Text>
    </Pressable>
  );
}

export function Chip({ label, selected, onPress, scale }) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        { minHeight: scale?.touch ?? 46 },
        selected && { backgroundColor: colors.accentDim, borderColor: colors.accent },
      ]}
    >
      <Text style={{ color: selected ? colors.text : colors.sub, fontSize: scale ? scale.f(15) : 15, fontWeight: '600' }}>
        {label}
      </Text>
    </Pressable>
  );
}

export function Card({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function fmtTime(totalSec) {
  const s = Math.max(0, Math.round(totalSec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

const styles = StyleSheet.create({
  btn: { borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  btnText: { fontWeight: '800', letterSpacing: 0.3 },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.card,
  },
  card: { backgroundColor: colors.card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: colors.border },
});
