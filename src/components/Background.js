// Background.js - floating emoji decorations behind every screen.
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Bouncy from './Bouncy';

const ITEMS = [
  { e: '☁️', left: '6%', top: '8%', s: 34, d: 14, t: 2200 },
  { e: '✦', left: '82%', top: '6%', s: 26, d: 8, t: 1500 },
  { e: '🌸', left: '88%', top: '30%', s: 26, d: 10, t: 1900 },
  { e: '♡', left: '4%', top: '38%', s: 28, d: 9, t: 1700 },
  { e: '🍬', left: '90%', top: '58%', s: 26, d: 12, t: 2100 },
  { e: '⭐', left: '8%', top: '62%', s: 24, d: 10, t: 1600 },
  { e: '☁️', left: '75%', top: '80%', s: 30, d: 12, t: 2500 },
  { e: '✦', left: '20%', top: '86%', s: 22, d: 8, t: 1400 },
];

export default function Background() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {ITEMS.map((it, i) => (
        <Bouncy key={i} distance={it.d} duration={it.t} style={{ position: 'absolute', left: it.left, top: it.top }}>
          <Text style={{ fontSize: it.s, opacity: 0.55 }}>{it.e}</Text>
        </Bouncy>
      ))}
    </View>
  );
}
