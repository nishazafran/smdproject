// Mascot.js - the opponent's bouncing face with a speech bubble that reacts to the game.
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme';
import Bouncy from './Bouncy';

export default function Mascot({ emoji, bubble }) {
  return (
    <View style={styles.row}>
      <Bouncy distance={5} duration={650}>
        <View style={styles.face}><Text style={{ fontSize: 36 }}>{emoji}</Text></View>
      </Bouncy>
      <View style={styles.bubble}>
        <View style={styles.tail} />
        <Text style={styles.bubbleText} numberOfLines={1}>{bubble}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', marginRight: 10 },
  face: { width: 62, height: 62, borderRadius: 31, backgroundColor: colors.white, borderWidth: 3, borderColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  bubble: { marginLeft: 10, backgroundColor: colors.white, borderWidth: 3, borderColor: colors.ink, borderRadius: 16, paddingHorizontal: 10, paddingVertical: 6, maxWidth: 120 },
  tail: { position: 'absolute', left: -8, top: 12, width: 12, height: 12, backgroundColor: colors.white, borderLeftWidth: 3, borderBottomWidth: 3, borderColor: colors.ink, transform: [{ rotate: '45deg' }] },
  bubbleText: { fontWeight: '800', color: colors.ink, fontSize: 12 },
});
