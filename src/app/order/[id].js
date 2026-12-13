import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  ZoomIn,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Confetti from '../../components/Confetti';
import DishImage from '../../components/DishImage';
import GradientButton from '../../components/GradientButton';
import { useCart } from '../../context/CartContext';
import { ORDER_STEPS } from '../../data/menu';
import { colors, fonts, gradient, money } from '../../theme';

const RING = 190;
const STEP_GAP = 68;

// One row of the vertical tracker.
function Step({ step, index, current }) {
  const done = index < current;
  const active = index === current;
  const pulse = useSharedValue(0);

  useEffect(() => {
    if (active && index < ORDER_STEPS.length - 1) {
      pulse.value = withRepeat(withTiming(1, { duration: 1200, easing: Easing.out(Easing.quad) }), -1, false);
    } else {
      cancelAnimation(pulse);
      pulse.value = 0;
    }
  }, [active]);

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: 0.6 * (1 - pulse.value),
    transform: [{ scale: 1 + pulse.value * 1.2 }],
  }));

  const reached = done || active;
  return (
    <Animated.View entering={FadeInDown.delay(300 + index * 90).springify().damping(16)} style={[styles.step, { height: STEP_GAP }]}>
      <View style={styles.stepIconWrap}>
        {active && <Animated.View style={[styles.stepPulse, pulseStyle]} />}
        {reached ? (
          <Animated.View key={`on-${index}`} entering={ZoomIn.springify().damping(9)}>
            <LinearGradient colors={index === ORDER_STEPS.length - 1 ? [colors.success, '#1FA870'] : gradient} style={styles.stepIcon}>
              <Ionicons name={done ? 'checkmark' : step.icon.replace('-outline', '')} size={18} color="#1A0E06" />
            </LinearGradient>
          </Animated.View>
        ) : (
          <View style={[styles.stepIcon, styles.stepIconIdle]}>
            <Ionicons name={step.icon} size={18} color={colors.faint} />
          </View>
        )}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.stepLabel, reached && { color: colors.text }]}>{step.label}</Text>
        <Text style={styles.stepDetail}>{step.detail}</Text>
      </View>
      {active && index < ORDER_STEPS.length - 1 && (
        <Animated.Text entering={FadeIn} style={styles.nowPill}>NOW</Animated.Text>
      )}
    </Animated.View>
  );
}

export default function OrderStatusScreen() {
  const { id, celebrate } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const { orders, hydrated } = useCart();
  const order = orders.find((o) => o.id === id);
  const step = order ? order.step : 0;
  const finished = step === ORDER_STEPS.length - 1;
  const [showConfetti, setShowConfetti] = useState(celebrate === '1');

  const spin = useSharedValue(0);
  const pop = useSharedValue(0);
  const line = useSharedValue(0);

  // Spin the gradient ring around the dish photo; pop the photo in.
  useEffect(() => {
    spin.value = withRepeat(withTiming(1, { duration: 2600, easing: Easing.linear }), -1, false);
    pop.value = withSpring(1, { damping: 10, stiffness: 110 });
    const timer = setTimeout(() => setShowConfetti(false), 3200);
    return () => clearTimeout(timer);
  }, []);

  // Grow the tracker line as the order moves forward; celebrate again when served.
  useEffect(() => {
    line.value = withSpring(step / (ORDER_STEPS.length - 1), { damping: 18, stiffness: 100 });
    if (finished) {
      cancelAnimation(spin);
      pop.value = withSequence(withTiming(1.12, { duration: 160 }), withSpring(1, { damping: 6 }));
      setShowConfetti(true);
      const timer = setTimeout(() => setShowConfetti(false), 3200);
      return () => clearTimeout(timer);
    }
  }, [step]);

  const ringStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${spin.value * 360}deg` }] }));
  const popStyle = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));
  const lineStyle = useAnimatedStyle(() => ({ height: `${line.value * 100}%` }));

  if (!order) {
    return (
      <View style={[styles.screen, { alignItems: 'center', justifyContent: 'center' }]}>
        {hydrated && <Text style={styles.muted}>Order not found.</Text>}
      </View>
    );
  }

  const hero = order.lines[0]?.item;

  return (
    <View style={styles.screen}>
      <LinearGradient colors={finished ? ['#0F2A1E', colors.background] : ['#2A1408', colors.background]} style={[StyleSheet.absoluteFill, { height: 420 }]} />
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 24, paddingHorizontal: 22, paddingBottom: insets.bottom + 120 }} showsVerticalScrollIndicator={false}>
        <Animated.View style={[styles.ringWrap, popStyle]}>
          <Animated.View style={[styles.ring, ringStyle]}>
            <LinearGradient
              colors={finished ? [colors.success, '#1FA870', colors.success] : [colors.gold, colors.primary, 'transparent', colors.gold]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>
          <View style={styles.ringInner}>
            {hero && <DishImage uri={hero.thumb} style={StyleSheet.absoluteFill} />}
          </View>
          {finished && (
            <Animated.View entering={ZoomIn.springify().damping(8)} style={styles.doneBadge}>
              <Ionicons name="checkmark" size={26} color="#06140E" />
            </Animated.View>
          )}
        </Animated.View>

        <Animated.Text key={finished ? 'done' : 'live'} entering={FadeInDown.springify()} style={styles.title}>
          {finished ? 'Bon appétit!' : 'Order confirmed'}
        </Animated.Text>
        <Animated.Text entering={FadeInDown.delay(100)} style={styles.subtitle}>
          {`Thanks, ${order.name}. `}
          {order.orderType === 'Dine-in' ? `Table ${order.details}` : order.orderType === 'Delivery' ? 'Delivery' : 'Takeaway'} · #{order.id.slice(-5)}
        </Animated.Text>

        <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.tracker}>
          <View style={[styles.trackLine, { top: STEP_GAP / 2, height: STEP_GAP * (ORDER_STEPS.length - 1) }]}>
            <Animated.View style={[styles.trackFill, lineStyle]}>
              <LinearGradient colors={gradient} style={StyleSheet.absoluteFill} />
            </Animated.View>
          </View>
          {ORDER_STEPS.map((s, i) => (
            <Step key={s.label} step={s} index={i} current={step} />
          ))}
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(500).springify()} style={styles.items}>
          {order.lines.map((l) => (
            <View key={l.key} style={styles.itemRow}>
              <DishImage uri={l.item.thumb} style={styles.itemImage} />
              <Text style={styles.itemName} numberOfLines={1}>
                {l.quantity}× {l.item.name}
              </Text>
              <Text style={styles.itemPrice}>{money(l.unitPrice * l.quantity)}</Text>
            </View>
          ))}
          <View style={styles.divider} />
          <View style={styles.itemRow}>
            <Text style={[styles.itemName, { fontFamily: fonts.bold }]}>Total · {order.payment === 'cash' ? 'Cash' : 'Card'} on arrival</Text>
            <Text style={styles.total}>{money(order.grandTotal)}</Text>
          </View>
        </Animated.View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <GradientButton label="Back to menu" icon="restaurant" onPress={() => router.dismissTo('/')} />
      </View>

      {showConfetti && <Confetti key={finished ? 'served' : 'placed'} originY={insets.top + 120} />}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  muted: { color: colors.muted, fontFamily: fonts.medium },
  ringWrap: { alignSelf: 'center', width: RING, height: RING, alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', width: RING, height: RING, borderRadius: RING / 2, overflow: 'hidden' },
  ringInner: {
    width: RING - 14,
    height: RING - 14,
    borderRadius: (RING - 14) / 2,
    overflow: 'hidden',
    borderWidth: 4,
    borderColor: colors.background,
    backgroundColor: colors.surface,
  },
  doneBadge: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: colors.background,
  },
  title: { fontFamily: fonts.display, fontSize: 34, color: colors.text, textAlign: 'center', marginTop: 22 },
  subtitle: { fontFamily: fonts.medium, fontSize: 14, color: colors.muted, textAlign: 'center', marginTop: 6 },
  tracker: { marginTop: 28, padding: 18, paddingVertical: 10, borderRadius: 24, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  trackLine: { position: 'absolute', left: 18 + 21, marginTop: 10, width: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.08)', overflow: 'hidden' },
  trackFill: { width: '100%', borderRadius: 2, overflow: 'hidden' },
  step: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  stepIconWrap: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  stepPulse: { position: 'absolute', width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary },
  stepIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  stepIconIdle: { backgroundColor: colors.surfaceRaised, borderWidth: 1, borderColor: colors.border },
  stepLabel: { fontFamily: fonts.bold, fontSize: 15, color: colors.faint },
  stepDetail: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted, marginTop: 2 },
  nowPill: {
    fontFamily: fonts.bold,
    fontSize: 10,
    letterSpacing: 1.5,
    color: colors.gold,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(255,181,71,0.12)',
    overflow: 'hidden',
  },
  items: { marginTop: 18, padding: 16, borderRadius: 24, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, gap: 10 },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  itemImage: { width: 40, height: 40, borderRadius: 12 },
  itemName: { flex: 1, fontFamily: fonts.medium, fontSize: 14, color: colors.text },
  itemPrice: { fontFamily: fonts.semibold, fontSize: 14, color: colors.muted },
  total: { fontFamily: fonts.bold, fontSize: 18, color: colors.gold },
  divider: { height: 1, backgroundColor: colors.border },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 14, backgroundColor: 'rgba(14,11,9,0.92)' },
});
