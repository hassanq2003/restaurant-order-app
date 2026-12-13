import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import BumpBadge from './BumpBadge';
import { useCart } from '../context/CartContext';
import { TAB_BAR_GAP, TAB_BAR_HEIGHT } from '../context/FlyToCartContext';
import { colors, fonts, gradient } from '../theme';

const ICONS = {
  index: ['restaurant-outline', 'restaurant'],
  cart: ['bag-handle-outline', 'bag-handle'],
  orders: ['receipt-outline', 'receipt'],
};
const LABELS = { index: 'Menu', cart: 'Cart', orders: 'Orders' };
const INSET = 6;

// Floating frosted-glass tab bar with a glowing indicator that springs between tabs.
export default function TabBar({ state, emitter, navigateToTab }) {
  const insets = useSafeAreaInsets();
  const { cartCount } = useCart();
  const [barWidth, setBarWidth] = useState(0);
  const tabWidth = barWidth > 0 ? (barWidth - INSET * 2) / state.routes.length : 0;
  const x = useSharedValue(0);

  useEffect(() => {
    x.value = withSpring(state.index * tabWidth, { damping: 18, stiffness: 200 });
  }, [state.index, tabWidth]);

  const indicatorStyle = useAnimatedStyle(() => ({ width: tabWidth, transform: [{ translateX: x.value }] }));

  return (
    <View style={[styles.wrapper, { bottom: Math.max(insets.bottom, TAB_BAR_GAP) }]} pointerEvents="box-none">
      <View style={styles.bar} onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}>
        <BlurView intensity={60} tint="dark" style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, styles.tint]} />
        {tabWidth > 0 && (
          <Animated.View style={[styles.indicator, indicatorStyle]}>
            <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.indicatorFill} />
          </Animated.View>
        )}
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const [outline, filled] = ICONS[route.name] || ['ellipse-outline', 'ellipse'];
          function onPress() {
            const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) navigateToTab(route.key);
          }
          return (
            <Pressable key={route.key} onPress={onPress} style={styles.tab}>
              <View>
                <Ionicons name={focused ? filled : outline} size={22} color={focused ? '#1A0E06' : colors.muted} />
                {route.name === 'cart' && <BumpBadge count={cartCount} />}
              </View>
              <Text style={[styles.label, focused && styles.labelActive]}>{LABELS[route.name] || route.name}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { position: 'absolute', left: 20, right: 20 },
  bar: {
    height: TAB_BAR_HEIGHT,
    borderRadius: TAB_BAR_HEIGHT / 2,
    flexDirection: 'row',
    padding: INSET,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    ...Platform.select({ web: { boxShadow: '0 12px 40px rgba(0,0,0,0.55)' }, default: { elevation: 12 } }),
  },
  tint: { backgroundColor: 'rgba(26,21,18,0.72)' },
  indicator: { position: 'absolute', top: INSET, bottom: INSET, left: INSET },
  indicatorFill: { flex: 1, borderRadius: (TAB_BAR_HEIGHT - INSET * 2) / 2 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  label: { fontFamily: fonts.semibold, fontSize: 11, color: colors.muted },
  labelActive: { color: '#1A0E06' },
});
