import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { colors } from '../theme';

const PARTICLES = 8;

function Particle({ index, burst }) {
  const angle = (index / PARTICLES) * Math.PI * 2;
  const style = useAnimatedStyle(() => ({
    opacity: burst.value > 0 && burst.value < 1 ? 1 - burst.value : 0,
    transform: [
      { translateX: Math.cos(angle) * 26 * burst.value },
      { translateY: Math.sin(angle) * 26 * burst.value },
      { scale: 1 - burst.value * 0.6 },
    ],
  }));
  return <Animated.View style={[styles.particle, { backgroundColor: index % 2 ? colors.gold : colors.danger }, style]} />;
}

// Heart that pops and throws a ring of sparks when you favourite a dish.
export default function HeartButton({ active, onPress, size = 22, style }) {
  const scale = useSharedValue(1);
  const burst = useSharedValue(0);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    scale.value = withSequence(withTiming(0.6, { duration: 90 }), withSpring(1, { damping: 5, stiffness: 260 }));
    if (active) {
      burst.value = 0;
      burst.value = withTiming(1, { duration: 500 });
    }
  }, [active]);

  const heartStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Pressable onPress={onPress} hitSlop={10} style={style}>
      <View style={styles.center}>
        {Array.from({ length: PARTICLES }).map((_, i) => (
          <Particle key={i} index={i} burst={burst} />
        ))}
        <Animated.View style={heartStyle}>
          <Ionicons name={active ? 'heart' : 'heart-outline'} size={size} color={active ? colors.danger : colors.text} />
        </Animated.View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  particle: { position: 'absolute', width: 6, height: 6, borderRadius: 3 },
});
