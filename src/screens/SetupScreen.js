// SetupScreen.js - fill a "HELLO my name is" tag and pick a rival, then start the game.
import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet } from 'react-native';
import { colors } from '../theme';
import { AI_OPTIONS } from '../gameLogic';
import Screen from '../components/Screen';
import Header from '../components/Header';
import Sticker from '../components/Sticker';
import CuteButton from '../components/CuteButton';
import Bouncy from '../components/Bouncy';

// just fun personality text (all rivals follow the same rules)
const BLURBS = {
  Mochi: 'Sleepy but sneaky',
  Bubbles: 'Loves wild Jacks',
  Pudding: 'Hugs the draw pile',
  Cookie: 'Fast and crumbly',
};

export default function SetupScreen({ navigation }) {
  const [name, setName] = useState('');
  const [ai, setAi] = useState(AI_OPTIONS[0]);
  const [error, setError] = useState('');

  const handleStart = () => {
    const clean = name.trim();
    if (!clean) return setError('Write your name on the tag first 🌸');
    if (clean.toLowerCase() === ai.name.toLowerCase()) return setError('Pick a name different from your rival');
    setError('');
    // replace() so that "back" from the game returns to Home, not to this screen
    navigation.replace('Game', { config: { name: clean, ai } });
  };

  return (
    <Screen>
      <Header title="New game" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
        <Sticker color={colors.white} radius={22} innerStyle={{ overflow: 'hidden' }}>
          <View style={styles.tagTop}><Text style={styles.tagTopText}>HELLO, my name is</Text></View>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={(t) => { setName(t); setError(''); }}
            placeholder="your name"
            placeholderTextColor={colors.soft}
            maxLength={12}
          />
        </Sticker>

        <Text style={styles.label}>Players</Text>
        <Sticker color={colors.mint} radius={16} offset={4} style={{ alignSelf: 'flex-start' }}>
          <Text style={styles.chipText}>You  vs  1 AI</Text>
        </Sticker>

        <Text style={styles.label}>Pick your rival</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 20, paddingBottom: 8 }}>
          {AI_OPTIONS.map((o) => {
            const on = ai.name === o.name;
            return (
              <Pressable key={o.name} onPress={() => setAi(o)} style={{ marginRight: 8 }}>
                <Sticker color={on ? colors.pink : colors.white} radius={24}>
                  <View style={styles.rival}>
                    {on ? <Bouncy distance={6} duration={500}><Text style={{ fontSize: 52 }}>{o.emoji}</Text></Bouncy> : <Text style={{ fontSize: 52 }}>{o.emoji}</Text>}
                    <Text style={styles.rivalName}>{o.name}</Text>
                    <Text style={styles.rivalBlurb}>{BLURBS[o.name]}</Text>
                  </View>
                </Sticker>
              </Pressable>
            );
          })}
        </ScrollView>

        {error ? <Text style={styles.error}>{error}</Text> : null}
        <CuteButton title="Let's play! 🎀" onPress={handleStart} style={{ marginTop: 24 }} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  tagTop: { backgroundColor: colors.red, paddingVertical: 8, alignItems: 'center' },
  tagTopText: { color: colors.white, fontWeight: '900', fontSize: 15 },
  input: { fontSize: 28, fontWeight: '900', color: colors.ink, textAlign: 'center', paddingVertical: 18 },
  label: { fontSize: 16, fontWeight: '900', color: colors.ink, marginTop: 22, marginBottom: 8 },
  chipText: { fontWeight: '900', color: colors.ink, paddingHorizontal: 16, paddingVertical: 8 },
  rival: { width: 120, alignItems: 'center', paddingVertical: 14 },
  rivalName: { fontWeight: '900', color: colors.ink, fontSize: 17, marginTop: 4 },
  rivalBlurb: { fontWeight: '700', color: colors.ink, opacity: 0.7, fontSize: 11, marginTop: 2 },
  error: { marginTop: 18, color: colors.red, fontWeight: '900', textAlign: 'center' },
});
