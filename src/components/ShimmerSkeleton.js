import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { colors } from '../theme';

// One placeholder block with a light band sweeping across it.
function ShimmerBlock({ style, progress }) {
  const bandStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: -150 + progress.value * 650 }, { skewX: '-20deg' }],
  }));

  return (
    <View style={[styles.block, style]}>
      <Animated.View style={[styles.band, bandStyle]} />
    </View>
  );
}

// Placeholder layout shown while the menu loads.
export default function ShimmerSkeleton({ rows = 4 }) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withRepeat(withTiming(1, { duration: 1300, easing: Easing.inOut(Easing.ease) }), -1, false);
  }, []);

  return (
    <View style={styles.container}>
      <ShimmerBlock progress={progress} style={{ height: 300, borderRadius: 0, marginHorizontal: -20 }} />
      <ShimmerBlock progress={progress} style={{ height: 22, width: 160, marginTop: 8 }} />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <ShimmerBlock progress={progress} style={{ height: 220, flex: 1, borderRadius: 24 }} />
        <ShimmerBlock progress={progress} style={{ height: 220, width: 60, borderRadius: 24 }} />
      </View>
      {Array.from({ length: rows }).map((_, i) => (
        <View key={i} style={styles.card}>
          <ShimmerBlock progress={progress} style={{ width: 92, height: 92, borderRadius: 18 }} />
          <View style={{ flex: 1, gap: 10 }}>
            <ShimmerBlock progress={progress} style={{ height: 14, width: '65%' }} />
            <ShimmerBlock progress={progress} style={{ height: 11, width: '95%' }} />
            <ShimmerBlock progress={progress} style={{ height: 14, width: '35%' }} />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 20, gap: 16 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 12,
    borderRadius: 22,
    backgroundColor: colors.surface,
  },
  block: { backgroundColor: colors.surfaceRaised, borderRadius: 8, overflow: 'hidden' },
  band: { position: 'absolute', top: 0, bottom: 0, width: 80, backgroundColor: 'rgba(255,255,255,0.06)' },
});
