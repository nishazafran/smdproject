// HomeScreen.js - title screen: bouncing 5-0-2 logo tiles, a fan of cards, PLAY button and a random tip.
import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { colors } from '../theme';
import Screen from '../components/Screen';
import Sticker from '../components/Sticker';
import Bouncy from '../components/Bouncy';
import CuteButton from '../components/CuteButton';
import PlayingCard from '../components/PlayingCard';

const TILES = [
  { t: '5', c: colors.pink, r: '-7deg', d: 9, ms: 900 },
  { t: '0', c: colors.butter, r: '4deg', d: 12, ms: 1100 },
  { t: '2', c: colors.mint, r: '-4deg', d: 8, ms: 1000 },
];

const TIPS = [
  '7♥ ends the round instantly, so save it for when your hand is cheap!',
  'Two 2s in a row? Stack them and make your rival draw 4!',
  'An 8 can be cancelled by another 8. Keep one handy.',
  'A♠ costs 100 points if you get stuck holding it. Play it early!',
  'A Jack can ask for any suit or value. Pick the suit you have most of.',
];

export default function HomeScreen({ navigation }) {
  const [tip] = useState(() => TIPS[Math.floor(Math.random() * TIPS.length)]);

  return (
    <Screen tabs>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.logoRow}>
          {TILES.map((x) => (
            <Bouncy key={x.t + x.c} distance={x.d} duration={x.ms}>
              <View style={{ transform: [{ rotate: x.r }] }}>
                <Sticker color={x.c} radius={26} offset={6}>
                  <Text style={styles.tileText}>{x.t}</Text>
                </Sticker>
              </View>
            </Bouncy>
          ))}
        </View>
        <Text style={styles.sub}>fast rounds · wild cards · last one standing</Text>

        <View style={styles.fan}>
          <Bouncy distance={6} duration={1200}><PlayingCard card={{ id: 'JH', suit: 'H', value: 'J' }} tilt={-14} /></Bouncy>
          <Bouncy distance={10} duration={1000} style={{ marginHorizontal: -8, zIndex: 2 }}><PlayingCard card={{ id: '7H', suit: 'H', value: '7' }} /></Bouncy>
          <Bouncy distance={6} duration={1400}><PlayingCard card={{ id: 'AS', suit: 'S', value: 'A' }} tilt={14} /></Bouncy>
        </View>

        <CuteButton title="▶  PLAY vs AI" color={colors.pink} onPress={() => navigation.navigate('Setup')} style={{ alignSelf: 'stretch', marginHorizontal: 28 }} />

        <Sticker color={colors.white} radius={20} style={{ marginTop: 28, marginHorizontal: 28 }} innerStyle={{ padding: 14 }}>
          <Text style={styles.tipTitle}>💡 Tip of the day</Text>
          <Text style={styles.tip}>{tip}</Text>
        </Sticker>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', paddingVertical: 20 },
  logoRow: { flexDirection: 'row', justifyContent: 'center', gap: 12 },
  tileText: { fontSize: 72, fontWeight: '900', color: colors.ink, paddingHorizontal: 14, lineHeight: 90 },
  sub: { textAlign: 'center', color: colors.soft, fontWeight: '800', marginTop: 16 },
  fan: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginVertical: 30 },
  tipTitle: { fontWeight: '900', color: colors.ink, marginBottom: 4 },
  tip: { color: colors.ink, fontWeight: '600', lineHeight: 20 },
});
