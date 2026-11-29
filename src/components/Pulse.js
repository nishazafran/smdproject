// Pulse.js - makes its child gently grow/shrink while `active` is true (used to hint "tap here!").
import React, { useEffect, useRef } from 'react';
import { Animated } from 'react-native';

export default function Pulse({ active, children }) {
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!active) { scale.setValue(1); return; }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, { toValue: 1.1, duration: 450, useNativeDriver: true }),
        Animated.timing(scale, { toValue: 1, duration: 450, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [active]);

  return <Animated.View style={{ transform: [{ scale }] }}>{children}</Animated.View>;
}
