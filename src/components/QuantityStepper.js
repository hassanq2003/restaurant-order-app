import { useEffect } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import Animated, {
  FadeIn,
  FadeOut,
  SlideInDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { colors, fonts } from '../theme';

// A round "+" that springs open into a − qty + stepper once the dish is in the cart.
export default function QuantityStepper({ quantity, onAdd, onChange, size = 36 }) {
  const expanded = size * 3;
  const open = quantity > 0;
  const width = useSharedValue(open ? expanded : size);

  useEffect(() => {
    width.value = withSpring(open ? expanded : size, { damping: 15, stiffness: 190 });
  }, [open]);

  const containerStyle = useAnimatedStyle(() => ({ width: width.value }));

  return (
    <Animated.View style={[styles.container, { height: size, borderRadius: size / 2 }, containerStyle]}>
      {open ? (
        <Animated.View entering={FadeIn.delay(60)} exiting={FadeOut.duration(80)} style={styles.row}>
          <Pressable hitSlop={8} onPress={() => onChange(quantity - 1)} style={[styles.side, { width: size, height: size }]}>
            <Ionicons name={quantity === 1 ? 'trash-outline' : 'remove'} size={size * 0.45} color="#1A0E06" />
          </Pressable>
          <Animated.Text key={quantity} entering={SlideInDown.springify().damping(14)} style={styles.count}>
            {quantity}
          </Animated.Text>
          <Pressable hitSlop={8} onPress={() => onChange(quantity + 1)} style={[styles.side, { width: size, height: size }]}>
            <Ionicons name="add" size={size * 0.5} color="#1A0E06" />
          </Pressable>
        </Animated.View>
      ) : (
        <Pressable hitSlop={8} onPress={onAdd} style={[styles.single, { width: size, height: size }]}>
          <Ionicons name="add" size={size * 0.55} color="#1A0E06" />
        </Pressable>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.primary,
    overflow: 'hidden',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOpacity: 0.5,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  row: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  single: { alignItems: 'center', justifyContent: 'center' },
  side: { alignItems: 'center', justifyContent: 'center' },
  count: { fontFamily: fonts.bold, color: '#1A0E06', fontSize: 15, minWidth: 18, textAlign: 'center' },
});
