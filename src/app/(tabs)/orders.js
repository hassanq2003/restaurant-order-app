import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  FadeIn,
  FadeInDown,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import DishImage from '../../components/DishImage';
import GradientButton from '../../components/GradientButton';
import ScalePressable from '../../components/ScalePressable';
import { useCart } from '../../context/CartContext';
import { ORDER_STEPS } from '../../data/menu';
import { colors, fonts, money } from '../../theme';

// Status pill with a dot that breathes while the order is in progress.
function StatusPill({ step }) {
  const done = step === ORDER_STEPS.length - 1;
  const breathe = useSharedValue(1);

  useEffect(() => {
    if (done) {
      cancelAnimation(breathe);
      breathe.value = 1;
    } else {
      breathe.value = withRepeat(withSequence(withTiming(0.3, { duration: 700 }), withTiming(1, { duration: 700 })), -1);
    }
  }, [done]);

  const dotStyle = useAnimatedStyle(() => ({ opacity: breathe.value }));
  const tone = done ? colors.success : colors.gold;

  return (
    <View style={[styles.pill, { backgroundColor: done ? 'rgba(61,220,151,0.12)' : 'rgba(255,181,71,0.12)' }]}>
      <Animated.View style={[styles.pillDot, { backgroundColor: tone }, dotStyle]} />
      <Animated.Text key={step} entering={FadeIn.duration(300)} style={[styles.pillText, { color: tone }]}>
        {ORDER_STEPS[step].label}
      </Animated.Text>
    </View>
  );
}

export default function OrdersScreen() {
  const insets = useSafeAreaInsets();
  const { orders } = useCart();

  if (orders.length === 0) {
    return (
      <View style={[styles.screen, styles.empty, { paddingTop: insets.top }]}>
        <Animated.View entering={FadeInDown.springify()} style={styles.emptyIcon}>
          <Ionicons name="receipt-outline" size={44} color={colors.gold} />
        </Animated.View>
        <Animated.Text entering={FadeInDown.delay(100)} style={styles.emptyTitle}>No orders yet</Animated.Text>
        <Animated.Text entering={FadeInDown.delay(200)} style={styles.emptyText}>Your orders and their live status will appear here.</Animated.Text>
        <Animated.View entering={FadeInDown.delay(300)} style={{ alignSelf: 'stretch', marginTop: 24 }}>
          <GradientButton label="Order something" icon="restaurant" onPress={() => router.navigate('/')} />
        </Animated.View>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingHorizontal: 20, paddingBottom: insets.bottom + 120, gap: 14 }}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Your orders</Text>
      {orders.map((order, index) => {
        const count = order.lines.reduce((n, l) => n + l.quantity, 0);
        return (
          <Animated.View key={order.id} entering={FadeInDown.delay(index * 70).springify().damping(17)}>
            <ScalePressable
              pressedScale={0.97}
              style={styles.card}
              onPress={() => router.push({ pathname: '/order/[id]', params: { id: order.id } })}
            >
              <View style={styles.cardTop}>
                <View style={styles.stack}>
                  {order.lines.slice(0, 3).map((l, i) => (
                    <DishImage key={l.key} uri={l.item.thumb} style={[styles.stackImage, { marginLeft: i ? -16 : 0, zIndex: 5 - i }]} />
                  ))}
                  {order.lines.length > 3 && (
                    <View style={[styles.stackImage, styles.stackMore]}>
                      <Text style={styles.stackMoreText}>+{order.lines.length - 3}</Text>
                    </View>
                  )}
                </View>
                <StatusPill step={order.step} />
              </View>
              <Text style={styles.cardTitle}>Order #{order.id.slice(-5)}</Text>
              <Text style={styles.cardMeta}>
                {order.createdAt} · {order.orderType} · {count} {count === 1 ? 'item' : 'items'}
              </Text>
              <View style={styles.cardBottom}>
                <Text style={styles.total}>{money(order.grandTotal)}</Text>
                <View style={styles.track}>
                  <Text style={styles.trackText}>Track</Text>
                  <Ionicons name="arrow-forward" size={14} color={colors.gold} />
                </View>
              </View>
            </ScalePressable>
          </Animated.View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  empty: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, paddingBottom: 100 },
  emptyIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,181,71,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,181,71,0.25)',
  },
  emptyTitle: { fontFamily: fonts.display, fontSize: 28, color: colors.text, marginTop: 22 },
  emptyText: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: colors.muted, textAlign: 'center', marginTop: 8 },
  title: { fontFamily: fonts.display, fontSize: 34, color: colors.text, marginBottom: 4 },
  card: { padding: 16, borderRadius: 24, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  stack: { flexDirection: 'row', alignItems: 'center' },
  stackImage: { width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: colors.surface },
  stackMore: { marginLeft: -16, backgroundColor: colors.surfaceRaised, alignItems: 'center', justifyContent: 'center' },
  stackMoreText: { fontFamily: fonts.bold, fontSize: 12, color: colors.text },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12 },
  pillDot: { width: 7, height: 7, borderRadius: 4 },
  pillText: { fontFamily: fonts.bold, fontSize: 12 },
  cardTitle: { fontFamily: fonts.bold, fontSize: 17, color: colors.text, marginTop: 14 },
  cardMeta: { fontFamily: fonts.medium, fontSize: 12, color: colors.muted, marginTop: 3 },
  cardBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  total: { fontFamily: fonts.bold, fontSize: 18, color: colors.gold },
  track: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  trackText: { fontFamily: fonts.semibold, fontSize: 13, color: colors.gold },
});
