// PlayingCard.js - draws ONE card (face up or face down) in sticker style.
// Animations: pops in when it appears, springs up when `lifted` becomes true.
import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, Text, View, StyleSheet } from 'react-native';
import { colors, SUITS } from '../theme';

const SIZES = {
  normal: { w: 66, h: 94, corner: 15, center: 32 },
  small: { w: 46, h: 66, corner: 12, center: 22 },
  tiny: { w: 24, h: 36, corner: 0, center: 0 },
};

// little label printed on special cards
const TAGS = { J: 'WILD', 8: 'SKIP', 2: '+2' };
const tagFor = (card) => (card.id === '7H' ? 'WIN!' : card.id === 'AS' ? '+5' : TAGS[card.value]);

export default function PlayingCard({ card, faceDown = false, size = 'normal', onPress, lifted = false, dimmed = false, tilt = 0, drop = false }) {
  const pop = useRef(new Animated.Value(0)).current;
  const lift = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(pop, { toValue: 1, friction: 5, tension: 90, useNativeDriver: true }).start();
  }, []);

  useEffect(() => {
    Animated.spring(lift, { toValue: lifted ? -18 : 0, friction: 6, useNativeDriver: true }).start();
  }, [lifted]);

  const d = SIZES[size];
  const scale = pop.interpolate({ inputRange: [0, 1], outputRange: [drop ? 1.6 : 0.5, 1] });
  const dropY = pop.interpolate({ inputRange: [0, 1], outputRange: [drop ? -70 : 0, 0] });
  const opacity = pop.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: 'clamp' });
  const box = { width: d.w, height: d.h };

  const motion = { opacity, transform: [{ translateY: dropY }, { scale }, { rotate: `${tilt}deg` }] };

  if (faceDown) {
    return (
      <Animated.View style={motion}>
        <View style={[styles.card, styles.back, box, size === 'tiny' && { borderRadius: 7, borderWidth: 2 }]}>
          {size !== 'tiny' && (
            <View style={styles.backInner}>
              <Text style={{ fontSize: d.w * 0.4, color: colors.white }}>♡</Text>
            </View>
          )}
        </View>
      </Animated.View>
    );
  }

  const suit = SUITS[card.suit];
  const tag = tagFor(card);

  return (
    <Animated.View style={motion}>
      <Animated.View style={{ transform: [{ translateY: lift }], opacity: dimmed ? 0.5 : 1 }}>
        <Pressable
          onPress={onPress}
          disabled={!onPress}
          style={[styles.card, box, { backgroundColor: suit.bg }, lifted && styles.glow]}
        >
          <View style={styles.corner}>
            <Text style={[styles.value, { color: suit.color, fontSize: d.corner }]}>{card.value}</Text>
            <Text style={[styles.value, { color: suit.color, fontSize: d.corner - 2 }]}>{suit.symbol}</Text>
          </View>
          <Text style={{ color: suit.color, fontSize: d.center, fontWeight: '900' }}>{suit.symbol}</Text>
          {tag && size === 'normal' ? (
            <View style={styles.tag}><Text style={styles.tagText}>{tag}</Text></View>
          ) : null}
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14, borderWidth: 3, borderColor: colors.ink, alignItems: 'center', justifyContent: 'center',
    elevation: 4, shadowColor: colors.ink, shadowOpacity: 0.35, shadowRadius: 0, shadowOffset: { width: 2, height: 3 },
  },
  back: { backgroundColor: colors.pink },
  backInner: { flex: 1, alignSelf: 'stretch', margin: 5, borderRadius: 8, borderWidth: 2, borderColor: colors.white, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  glow: { borderColor: colors.mintDark, shadowColor: colors.mintDark, shadowOpacity: 1, shadowRadius: 8, shadowOffset: { width: 0, height: 0 } },
  corner: { position: 'absolute', top: 3, left: 6, alignItems: 'center' },
  value: { fontWeight: '900', lineHeight: 17 },
  tag: { position: 'absolute', bottom: 4, backgroundColor: colors.ink, borderRadius: 8, paddingHorizontal: 5, paddingVertical: 1 },
  tagText: { color: colors.white, fontSize: 9, fontWeight: '900' },
});
