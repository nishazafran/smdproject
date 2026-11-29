// Screen.js - every screen is wrapped in this: cream background + floating decorations + safe-area padding.
import React from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme';
import Background from './Background';

export default function Screen({ children, tabs = false }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: colors.cream, paddingTop: insets.top, paddingBottom: tabs ? 96 : insets.bottom }}>
      <Background />
      {children}
    </View>
  );
}
