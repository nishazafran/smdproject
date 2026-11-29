// HowToPlayScreen.js - a "sticker sheet" of rules with 3 tabs.
import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { colors } from '../theme';
import Screen from '../components/Screen';
import Header from '../components/Header';
import Sticker from '../components/Sticker';
import PlayingCard from '../components/PlayingCard';

const TABS = [
  { name: 'Quick Start', color: colors.pink },
  { name: 'Special', color: colors.mint },
  { name: 'Scoring', color: colors.butter },
];

const SPECIALS = [
  { card: { id: 'JS', suit: 'S', value: 'J' }, title: 'Jack - Wild', text: 'Play it on anything, then demand a suit or a value the next player must match.', color: colors.lilac },
  { card: { id: '7H', suit: 'H', value: '7' }, title: '7♥ - Instant win', text: 'Play it on anything. The round ends at once, but cards left in YOUR hand still count against you. Everyone else scores their hand too.', color: colors.pink },
  { card: { id: '2D', suit: 'D', value: '2' }, title: '2 - Draw 2', text: 'Next player draws 2. They can stack another 2 (4, 6, 8…). The first who cannot counter draws everything.', color: colors.peach },
  { card: { id: 'AS', suit: 'S', value: 'A' }, title: 'A♠ - Draw 5', text: 'Next player draws 5. They can stack another Ace (10, 15…).', color: colors.butter },
  { card: { id: '8C', suit: 'C', value: '8' }, title: '8 - Skip', text: "Skips the next player's turn. They can cancel it with their own 8.", color: colors.mint },
];

const POINTS = [
  ['7♥ · A♠', '100', colors.pink],
  ['2 · J · 8 (any suit)', '30', colors.peach],
  ['Ace (not ♠)', '20', colors.butter],
  ['10 · Q · K', '10', colors.mint],
  ['3 4 5 6 7 9 (not 7♥)', '5', colors.lilac],
];

export default function HowToPlayScreen({ navigation }) {
  const [tab, setTab] = useState(0);

  return (
    <Screen tabs>
      <Header title="How to play" onBack={() => navigation.navigate('Home')} />
      <View style={styles.tabs}>
        {TABS.map((t, i) => (
          <Pressable key={t.name} onPress={() => setTab(i)} style={{ flex: 1 }}>
            <Sticker color={tab === i ? t.color : colors.white} radius={16} offset={tab === i ? 2 : 4}>
              <Text style={styles.tabText}>{t.name}</Text>
            </Sticker>
          </Pressable>
        ))}
      </View>

      <ScrollView contentContainerStyle={{ padding: 18, paddingTop: 8 }}>
        {tab === 0 && (
          <View>
            <Box color={colors.butter} title="🎯 Goal">
              Be the last player below 502 points. Win rounds to avoid gaining points. Reach 502+ and you are out!
            </Box>
            <Box color={colors.mint} title="🔄 Your turn">
              {'1. Look at the top card of the discard pile.\n2. Play a card with the same suit or value (5♠ → any ♠ or any 5).\n3. No playable card? Draw one card - your turn ends.\n4. Empty your hand to win the round with 0 points, or play 7♥ to end the round instantly.'}
            </Box>
            <Box color={colors.lilac} title="📋 After each round">
              {'• Emptying your hand = 0 points.\n• Everyone else adds the points of the cards left in hand.\n• Players are sorted by score (lowest first) and a new round starts.\n• 502+ points = eliminated. If everyone crosses 502 in the same round, the lowest score survives.'}
            </Box>
          </View>
        )}

        {tab === 1 &&
          SPECIALS.map((s) => (
            <Sticker key={s.title} color={s.color} radius={22} style={{ marginBottom: 14 }} innerStyle={styles.specialRow}>
              <PlayingCard card={s.card} size="small" />
              <View style={{ flex: 1, marginLeft: 14 }}>
                <Text style={styles.boxTitle}>{s.title}</Text>
                <Text style={styles.boxText}>{s.text}</Text>
              </View>
            </Sticker>
          ))}

        {tab === 2 && (
          <Sticker color={colors.white} radius={24} innerStyle={{ padding: 16 }}>
            <Text style={[styles.boxTitle, { marginBottom: 8 }]}>Cards left in hand count against you</Text>
            {POINTS.map(([cards, pts, c]) => (
              <View key={cards} style={styles.pRow}>
                <Text style={styles.pCards}>{cards}</Text>
                <View style={[styles.pBadge, { backgroundColor: c }]}><Text style={styles.pPts}>{pts}</Text></View>
              </View>
            ))}
            <Text style={[styles.boxText, { marginTop: 12 }]}>Reach 502 points and you are eliminated. The last player remaining wins!</Text>
          </Sticker>
        )}
      </ScrollView>
    </Screen>
  );
}

function Box({ color, title, children }) {
  return (
    <Sticker color={color} radius={24} style={{ marginBottom: 14 }} innerStyle={{ padding: 16 }}>
      <Text style={styles.boxTitle}>{title}</Text>
      <Text style={styles.boxText}>{children}</Text>
    </Sticker>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', paddingHorizontal: 14, gap: 8, marginBottom: 6 },
  tabText: { textAlign: 'center', fontWeight: '900', color: colors.ink, fontSize: 12, paddingVertical: 9 },
  boxTitle: { fontSize: 17, fontWeight: '900', color: colors.ink, marginBottom: 6 },
  boxText: { fontSize: 15, lineHeight: 22, color: colors.ink, fontWeight: '600' },
  specialRow: { flexDirection: 'row', alignItems: 'center', padding: 14 },
  pRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 7 },
  pCards: { fontSize: 16, fontWeight: '700', color: colors.ink },
  pBadge: { borderRadius: 14, borderWidth: 3, borderColor: colors.ink, minWidth: 56, alignItems: 'center', paddingVertical: 2 },
  pPts: { fontWeight: '900', color: colors.ink, fontSize: 16 },
});
