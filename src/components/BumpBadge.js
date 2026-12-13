import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { colors, fonts } from '../theme';

// Small counter badge that pops whenever the count changes.
export default function BumpBadge({ count }) {
  const scale = useSharedValue(count > 0 ? 1 : 0);

  useEffect(() => {
    if (count > 0) {
      scale.value = withSequence(withTiming(1.6, { duration: 130 }), withSpring(1, { damping: 7, stiffness: 230 }));
    } else {
      scale.value = withTiming(0, { duration: 150 });
    }
  }, [count]);

  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View style={[styles.badge, style]} pointerEvents="none">
      <Animated.Text style={styles.text}>{count > 99 ? '99+' : count}</Animated.Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
    top: -7,
    right: -11,
    minWidth: 19,
    height: 19,
    paddingHorizontal: 5,
    borderRadius: 10,
    backgroundColor: colors.gold,
    borderWidth: 2,
    borderColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { fontFamily: fonts.bold, color: '#1A0E06', fontSize: 10 },
});
