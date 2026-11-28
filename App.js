import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { colors, makeScale } from './src/theme';
import { loadProfile, saveProfile, loadHistory, addToHistory } from './src/storage';
import ProfileScreen from './src/screens/ProfileScreen';
import HomeScreen from './src/screens/HomeScreen';
import WorkoutScreen from './src/screens/WorkoutScreen';
import HistoryScreen, { WorkoutCard } from './src/screens/HistoryScreen';
import { Button } from './src/components/UI';

// Tiny state-based navigation (no extra navigation library needed).
export default function App() {
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState(null);
  const [history, setHistory] = useState([]);
  const [tab, setTab] = useState('home'); // home | history | profile
  const [activePlan, setActivePlan] = useState(null);
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    (async () => {
      setProfile(await loadProfile());
      setHistory(await loadHistory());
      setReady(true);
    })();
  }, []);

  const handleSaveProfile = async (p) => {
    await saveProfile(p);
    setProfile(p); // stay on the current tab after saving
  };

  const handleFinish = async (entry) => {
    const next = await addToHistory(entry);
    setHistory(next);
    setActivePlan(null);
    setSummary(entry);
  };

  let content;
  if (!ready) {
    content = <ActivityIndicator color={colors.accent} style={{ flex: 1 }} />;
  } else if (!profile) {
    content = <ProfileScreen isOnboarding onSave={handleSaveProfile} />;
  } else if (activePlan) {
    content = (
      <WorkoutScreen
        initialPlan={activePlan}
        profile={profile}
        history={history}
        onFinish={handleFinish}
        onCancel={() => setActivePlan(null)}
      />
    );
  } else if (summary) {
    const scale = makeScale(profile);
    content = (
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Text style={{ color: colors.text, fontSize: scale.f(30), fontWeight: '900', marginTop: 20 }}>
          {summary.prs?.length ? 'New personal best.' : 'Session complete.'}
        </Text>
        <Text style={{ color: colors.sub, fontSize: scale.f(15), marginBottom: 20 }}>
          {summary.prs?.length
            ? `You broke ${summary.prs.length} personal record${summary.prs.length > 1 ? 's' : ''}. Workout saved.`
            : 'Workout saved.'}
        </Text>
        <WorkoutCard w={summary} scale={scale} />
        <Button title="Done" onPress={() => setSummary(null)} scale={scale} />
      </ScrollView>
    );
  } else {
    content = (
      <View style={{ flex: 1 }}>
        <View style={{ flex: 1 }}>
          {tab === 'home' && <HomeScreen profile={profile} history={history} onStart={setActivePlan} />}
          {tab === 'history' && <HistoryScreen profile={profile} history={history} />}
          {tab === 'profile' && (
            <ProfileScreen
              key={JSON.stringify(profile)}
              initial={profile}
              history={history}
              onSave={handleSaveProfile}
              onReset={() => {
                setProfile(null);
                setHistory([]);
                setTab('home');
              }}
            />
          )}
        </View>
        <TabBar tab={tab} setTab={setTab} scale={makeScale(profile)} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
        <StatusBar style="light" />
        {content}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function TabBar({ tab, setTab, scale }) {
  const items = [
    { k: 'home', l: 'Workout', icon: 'barbell' },
    { k: 'history', l: 'History', icon: 'calendar' },
    { k: 'profile', l: 'Profile', icon: 'person' },
  ];
  return (
    <View style={styles.tabBar}>
      {items.map((it) => {
        const active = tab === it.k;
        return (
          <Pressable key={it.k} onPress={() => setTab(it.k)} style={[styles.tab, { minHeight: scale.touch + 10 }]}>
            <Ionicons
              name={active ? it.icon : `${it.icon}-outline`}
              size={scale.f(22)}
              color={active ? colors.accent : colors.sub}
            />
            <Text
              style={{
                color: active ? colors.accent : colors.sub,
                fontWeight: '700',
                fontSize: scale.f(11),
                marginTop: 3,
              }}
            >
              {it.l}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  tabBar: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.card },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 6 },
});
