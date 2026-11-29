// Confetti.js - emoji confetti that falls from the top (shown when you win).
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View, useWindowDimensions } from 'react-native';

const EMOJIS = ['🎉', '✨', '💖', '⭐', '🍬', '🌸', '🎀'];

export default function Confetti({ count = 26 }) {
  const { width, height } = useWindowDimensions();

  // created once: random position, speed and size for every piece
  const pieces = useRef(
    Array.from({ length: count }, (_, i) => ({
      x: Math.random() * (width - 30),
      delay: Math.random() * 1200,
      dur: 2200 + Math.random() * 1800,
      emoji: EMOJIS[i % EMOJIS.length],
      size: 18 + Math.random() * 16,
      y: new Animated.Value(-40),
      r: new Animated.Value(0),
    }))
  ).current;

  useEffect(() => {
    const anims = pieces.map((p) =>
      Animated.loop(
        Animated.parallel([
          Animated.timing(p.y, { toValue: height + 40, duration: p.dur, delay: p.delay, easing: Easing.linear, useNativeDriver: true }),
          Animated.timing(p.r, { toValue: 1, duration: p.dur, delay: p.delay, easing: Easing.linear, useNativeDriver: true }),
        ])
      )
    );
    anims.forEach((a) => a.start());
    return () => anims.forEach((a) => a.stop());
  }, []);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {pieces.map((p, i) => (
        <Animated.Text
          key={i}
          style={{
            position: 'absolute', left: p.x, top: 0, fontSize: p.size,
            transform: [{ translateY: p.y }, { rotate: p.r.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }],
          }}
        >
          {p.emoji}
        </Animated.Text>
      ))}
    </View>
  );
}
