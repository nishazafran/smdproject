// Sticker.js - a container with a thick outline and a hard "offset shadow" (sticker look).
// Trick: an ink-coloured layer sits behind, and the coloured box is shifted up-left by `offset`.
import React from 'react';
import { View } from 'react-native';
import { colors } from '../theme';

export default function Sticker({ children, color = colors.white, radius = 24, offset = 5, style, innerStyle }) {
  return (
    <View style={[{ paddingTop: offset, paddingLeft: offset }, style]}>
      <View style={{ backgroundColor: colors.ink, borderRadius: radius }}>
        <View
          style={[
            {
              backgroundColor: color, borderRadius: radius, borderWidth: 3, borderColor: colors.ink,
              transform: [{ translateX: -offset }, { translateY: -offset }],
            },
            innerStyle,
          ]}
        >
          {children}
        </View>
      </View>
    </View>
  );
}
