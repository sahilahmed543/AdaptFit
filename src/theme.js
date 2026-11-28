// "Night Watch" theme: pitch black, gunmetal greys, signal-yellow accent.
// "Active 50+" mode scales text and touch targets up.
export const colors = {
  bg: '#000000',
  card: '#111113',
  cardAlt: '#1B1B1F',
  border: '#2B2B31',
  text: '#ECECEC',
  sub: '#85858D',
  accent: '#FFD100', // signal yellow
  accentDim: '#2E2600',
  onAccent: '#000000', // text on yellow
  good: '#FFD100', // completed sets glow yellow
  doneRow: '#1F1A00',
  warn: '#FF8A00',
  bad: '#E5383B',
  gold: '#FFD100',
};

export function makeScale(profile) {
  const big = profile?.mode === 'active50';
  const s = big ? 1.2 : 1;
  return {
    big,
    f: (n) => Math.round(n * s), // font size
    touch: big ? 56 : 46, // minimum button height
  };
}
