// Header.js - back button + ribbon title (+ optional right-side widget).
import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { colors } from '../theme';
import Sticker from './Sticker';

export default function Header({ title, onBack, right }) {
  return (
    <View style={styles.row}>
      <Pressable onPress={onBack} hitSlop={10}>
        <Sticker color={colors.lilac} radius={22} offset={4}>
          <View style={styles.circle}><Text style={styles.arrow}>‹</Text></View>
        </Sticker>
      </Pressable>
      <Sticker color={colors.butter} radius={18} offset={4} style={{ flex: 1, marginHorizontal: 12 }}>
        <Text style={styles.title}>{title}</Text>
      </Sticker>
      <View style={{ minWidth: 48, alignItems: 'flex-end' }}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8 },
  circle: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  arrow: { fontSize: 28, fontWeight: '900', color: colors.ink, marginTop: -4 },
  title: { textAlign: 'center', fontSize: 18, fontWeight: '900', color: colors.ink, paddingVertical: 8 },
});
