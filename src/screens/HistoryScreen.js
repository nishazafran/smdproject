// HistoryScreen.js - BONUS: past games from Firebase. Reloads every time the tab is opened.
import React, { useCallback, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors } from '../theme';
import { loadGameHistory } from '../firebase';
import Screen from '../components/Screen';
import Header from '../components/Header';
import Sticker from '../components/Sticker';
import CuteButton from '../components/CuteButton';

export default function HistoryScreen({ navigation }) {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setGames(await loadGameHistory());
    } catch (e) {
      setError(e.message || 'Could not load history.');
    }
    setLoading(false);
  };

  // runs each time this screen comes into focus
  useFocusEffect(useCallback(() => { load(); }, []));

  const wins = games.filter((g) => g.humanWon).length;
  const rate = games.length ? Math.round((wins / games.length) * 100) : 0;

  const renderItem = ({ item }) => (
    <Sticker color={item.humanWon ? colors.mint : colors.pink} radius={20} style={{ marginBottom: 12 }} innerStyle={styles.item}>
      <Text style={{ fontSize: 34 }}>{item.humanWon ? '🏆' : '💔'}</Text>
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text style={styles.result}>{item.humanWon ? 'Victory' : 'Defeat'}</Text>
        <Text style={styles.scores}>{(item.scores || []).map((s) => `${s.name} ${s.score}`).join('  ·  ')}</Text>
        <Text style={styles.meta}>{new Date(item.createdAt).toLocaleString()} · {item.rounds} rounds</Text>
      </View>
    </Sticker>
  );

  const Stat = ({ label, value, color }) => (
    <Sticker color={color} radius={18} offset={4} style={{ flex: 1 }}>
      <View style={{ alignItems: 'center', paddingVertical: 8 }}>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statLabel}>{label}</Text>
      </View>
    </Sticker>
  );

  return (
    <Screen tabs>
      <Header title="Game history" onBack={() => navigation.navigate('Home')} />
      {loading && <ActivityIndicator size="large" color={colors.pinkDark} style={{ marginTop: 40 }} />}

      {!loading && error ? (
        <View style={styles.center}>
          <Text style={styles.msg}>😿 {error}</Text>
          <CuteButton title="Try again" onPress={load} color={colors.butter} />
        </View>
      ) : null}

      {!loading && !error && (
        <FlatList
          data={games}
          keyExtractor={(g) => g.id}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 16 }}
          ListHeaderComponent={
            <View style={styles.stats}>
              <Stat label="played" value={games.length} color={colors.lilac} />
              <Stat label="won" value={wins} color={colors.mint} />
              <Stat label="win rate" value={`${rate}%`} color={colors.butter} />
            </View>
          }
          ListEmptyComponent={<Text style={styles.msg}>No games yet. Play one and it will show up here! 🎀</Text>}
          refreshing={loading}
          onRefresh={load}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', padding: 24, gap: 16 },
  msg: { textAlign: 'center', color: colors.ink, fontWeight: '800', fontSize: 16, marginTop: 24 },
  stats: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  statValue: { fontSize: 24, fontWeight: '900', color: colors.ink },
  statLabel: { fontSize: 11, fontWeight: '800', color: colors.ink },
  item: { flexDirection: 'row', alignItems: 'center', padding: 14 },
  result: { fontSize: 18, fontWeight: '900', color: colors.ink },
  scores: { marginTop: 2, fontSize: 15, fontWeight: '700', color: colors.ink },
  meta: { marginTop: 3, fontSize: 12, color: colors.ink, opacity: 0.65, fontWeight: '600' },
});
