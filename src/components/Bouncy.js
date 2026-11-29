// Bouncy.js - wraps anything and makes it float up and down forever (cute idle animation).
import React, { useEffect, useRef } from 'react';
import { Animated } from 'react-native';

export default function Bouncy({ children, distance = 8, duration = 1200, style }) {
  const y = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(y, { toValue: -distance, duration, useNativeDriver: true }),
        Animated.timing(y, { toValue: 0, duration, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop(); // clean up when the component disappears
  }, []);

  return <Animated.View style={[style, { transform: [{ translateY: y }] }]}>{children}</Animated.View>;
}
