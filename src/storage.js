import AsyncStorage from '@react-native-async-storage/async-storage';

const PROFILE = 'adaptfit.profile';
const HISTORY = 'adaptfit.history';

export async function loadProfile() {
  try {
    const raw = await AsyncStorage.getItem(PROFILE);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function saveProfile(profile) {
  await AsyncStorage.setItem(PROFILE, JSON.stringify(profile));
}

export async function loadHistory() {
  try {
    const raw = await AsyncStorage.getItem(HISTORY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function addToHistory(entry) {
  const list = await loadHistory();
  const next = [entry, ...list].slice(0, 200);
  await AsyncStorage.setItem(HISTORY, JSON.stringify(next));
  return next;
}

export async function clearAll() {
  await AsyncStorage.multiRemove([PROFILE, HISTORY]);
}
