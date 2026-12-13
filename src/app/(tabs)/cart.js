import { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  FadeOutLeft,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import DishImage from '../../components/DishImage';
import GradientButton from '../../components/GradientButton';
import QuantityStepper from '../../components/QuantityStepper';
import SwipeableRow from '../../components/SwipeableRow';
import { FREE_DESSERT_AT, TAX_RATE, useCart } from '../../context/CartContext';
import { MENU } from '../../data/menu';
import { colors, fonts, gradient, money } from '../../theme';

const EMPTY_DISH = MENU.find((d) => d.id === 'p1');

// A dish photo that floats and slowly turns, for the empty state.
function FloatingPlate() {
  const float = useSharedValue(0);
  const turn = useSharedValue(0);

  useEffect(() => {
    float.value = withRepeat(withSequence(withTiming(1, { duration: 1600, easing: Easing.inOut(Easing.sin) }), withTiming(0, { duration: 1600, easing: Easing.inOut(Easing.sin) })), -1);
    turn.value = withRepeat(withTiming(1, { duration: 20000, easing: Easing.linear }), -1);
  }, []);

  const plateStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -14 * float.value }, { rotate: `${turn.value * 360}deg` }],
  }));
  const shadowStyle = useAnimatedStyle(() => ({
    opacity: 0.5 - float.value * 0.25,
    transform: [{ scaleX: 1 - float.value * 0.2 }],
  }));

  return (
    <View style={{ alignItems: 'center' }}>
      <Animated.View style={[styles.plate, plateStyle]}>
        <DishImage uri={EMPTY_DISH.thumb} style={StyleSheet.absoluteFill} />
      </Animated.View>
      <Animated.View style={[styles.plateShadow, shadowStyle]} />
    </View>
  );
}

// Progress toward the free-dessert reward, filling with a spring.
function RewardMeter({ subtotal }) {
  const progress = useSharedValue(0);
  const ratio = Math.min(subtotal / FREE_DESSERT_AT, 1);
  const unlocked = ratio >= 1;

  useEffect(() => {
    progress.value = withSpring(ratio, { damping: 18, stiffness: 120 });
  }, [ratio]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));

  return (
    <View style={styles.reward}>
      <View style={styles.rewardTop}>
        <Ionicons name={unlocked ? 'gift' : 'gift-outline'} size={18} color={colors.gold} />
        <Text style={styles.rewardText}>
          {unlocked ? 'Free dessert unlocked! 🎉' : `Add ${money(FREE_DESSERT_AT - subtotal)} more for a free dessert`}
        </Text>
      </View>
      <View style={styles.track}>
        <Animated.View style={[styles.fill, fillStyle]}>
          <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
        </Animated.View>
      </View>
    </View>
  );
}

export default function CartScreen() {
  const insets = useSafeAreaInsets();
  const { cart, cartCount, subtotal, updateQuantity, removeLine, clearCart } = useCart();
  const tax = subtotal * TAX_RATE;

  if (cart.length === 0) {
    return (
      <View style={[styles.screen, styles.emptyWrap, { paddingTop: insets.top }]}>
        <FloatingPlate />
        <Animated.Text entering={FadeInDown.delay(100)} style={styles.emptyTitle}>Your table is waiting</Animated.Text>
        <Animated.Text entering={FadeInDown.delay(200)} style={styles.emptyText}>
          Add something delicious from the menu and it will show up here.
        </Animated.Text>
        <Animated.View entering={FadeInDown.delay(300)} style={{ alignSelf: 'stretch', marginTop: 24 }}>
          <GradientButton label="Explore the menu" icon="restaurant" onPress={() => router.navigate('/')} />
        </Animated.View>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 16, paddingHorizontal: 20, paddingBottom: 200 + insets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Your order</Text>
            <Text style={styles.subtitle}>{cartCount} {cartCount === 1 ? 'item' : 'items'} · swipe left to remove</Text>
          </View>
          <Pressable onPress={clearCart} hitSlop={10} style={styles.clear}>
            <Ionicons name="trash-outline" size={16} color={colors.muted} />
            <Text style={styles.clearText}>Clear</Text>
          </Pressable>
        </View>

        <RewardMeter subtotal={subtotal} />

        <View style={{ gap: 12, marginTop: 18 }}>
          {cart.map((line, index) => (
            <Animated.View
              key={line.key}
              entering={FadeInDown.delay(index * 60).springify().damping(17)}
              exiting={FadeOutLeft.duration(220)}
              layout={LinearTransition.springify().damping(18)}
            >
              <SwipeableRow onDelete={() => removeLine(line.key)}>
                <View style={styles.row}>
                  <DishImage uri={line.item.thumb} style={styles.rowImage} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowName} numberOfLines={1}>{line.item.name}</Text>
                    <Text style={styles.rowMeta}>{line.size} · {money(line.unitPrice)}</Text>
                    <Animated.Text key={line.quantity} entering={FadeIn.duration(250)} style={styles.rowTotal}>
                      {money(line.unitPrice * line.quantity)}
                    </Animated.Text>
                  </View>
                  <QuantityStepper quantity={line.quantity} size={32} onAdd={() => {}} onChange={(q) => updateQuantity(line.key, q)} />
                </View>
              </SwipeableRow>
            </Animated.View>
          ))}
        </View>

        <Animated.View layout={LinearTransition} style={styles.summary}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>{money(subtotal)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Tax (8%)</Text>
            <Text style={styles.summaryValue}>{money(tax)}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.summaryRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Animated.Text key={subtotal} entering={FadeIn.duration(250)} style={styles.totalValue}>
              {money(subtotal + tax)}
            </Animated.Text>
          </View>
        </Animated.View>
      </ScrollView>

      <View style={[styles.footer, { bottom: insets.bottom + 92 }]}>
        <GradientButton label="Checkout" icon="arrow-forward-circle" value={money(subtotal + tax)} onPress={() => router.push('/checkout')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  emptyWrap: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, paddingBottom: 100 },
  plate: { width: 170, height: 170, borderRadius: 85, overflow: 'hidden', borderWidth: 3, borderColor: 'rgba(255,181,71,0.5)' },
  plateShadow: { width: 130, height: 16, borderRadius: 65, backgroundColor: '#000', marginTop: 18 },
  emptyTitle: { fontFamily: fonts.display, fontSize: 28, color: colors.text, marginTop: 28 },
  emptyText: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: colors.muted, textAlign: 'center', marginTop: 8 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  title: { fontFamily: fonts.display, fontSize: 34, color: colors.text },
  subtitle: { fontFamily: fonts.medium, fontSize: 13, color: colors.muted, marginTop: 2 },
  clear: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingBottom: 4 },
  clearText: { fontFamily: fonts.semibold, fontSize: 13, color: colors.muted },
  reward: { marginTop: 20, padding: 14, borderRadius: 20, backgroundColor: 'rgba(255,181,71,0.08)', borderWidth: 1, borderColor: 'rgba(255,181,71,0.2)' },
  rewardTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rewardText: { fontFamily: fonts.semibold, fontSize: 13, color: colors.text, flex: 1 },
  track: { height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.08)', marginTop: 10, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4, overflow: 'hidden' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 10,
    borderRadius: 22,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rowImage: { width: 74, height: 74, borderRadius: 16 },
  rowName: { fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  rowMeta: { fontFamily: fonts.medium, fontSize: 12, color: colors.muted, marginTop: 3 },
  rowTotal: { fontFamily: fonts.bold, fontSize: 15, color: colors.gold, marginTop: 6 },
  summary: { marginTop: 22, padding: 18, borderRadius: 22, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, gap: 10 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
  summaryLabel: { fontFamily: fonts.medium, fontSize: 14, color: colors.muted },
  summaryValue: { fontFamily: fonts.semibold, fontSize: 14, color: colors.text },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 2 },
  totalLabel: { fontFamily: fonts.bold, fontSize: 18, color: colors.text },
  totalValue: { fontFamily: fonts.bold, fontSize: 20, color: colors.gold },
  footer: { position: 'absolute', left: 20, right: 20 },
});
