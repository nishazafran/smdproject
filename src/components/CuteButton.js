// CuteButton.js - chunky 3D sticker button. It "presses down" when tapped.
import React from 'react';
import { Pressable, Text, View, StyleSheet } from 'react-native';
import { colors } from '../theme';

export default function CuteButton({ title, onPress, color = colors.pink, small = false, disabled = false, style }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} style={[{ paddingTop: 5, paddingLeft: 5, opacity: disabled ? 0.45 : 1 }, style]}>
      {({ pressed }) => (
        <View style={styles.shadow}>
          <View
            style={[
              styles.face,
              small && styles.small,
              { backgroundColor: color, transform: [{ translateX: pressed ? -1 : -5 }, { translateY: pressed ? -1 : -5 }] },
            ]}
          >
            <Text style={[styles.text, small && { fontSize: 14 }]}>{title}</Text>
          </View>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  shadow: { backgroundColor: colors.ink, borderRadius: 22 },
  face: { paddingVertical: 14, paddingHorizontal: 24, borderRadius: 22, borderWidth: 3, borderColor: colors.ink, alignItems: 'center' },
  small: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 16 },
  text: { fontSize: 19, fontWeight: '900', color: colors.ink },
});
