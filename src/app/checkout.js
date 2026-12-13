import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeOut,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import DishImage from '../components/DishImage';
import ScalePressable from '../components/ScalePressable';
import SegmentedControl from '../components/SegmentedControl';
import SlideToConfirm from '../components/SlideToConfirm';
import { TAX_RATE, useCart } from '../context/CartContext';
import { colors, fonts, money } from '../theme';

const ORDER_TYPES = ['Dine-in', 'Takeaway', 'Delivery'];
const TIPS = [0, 10, 15, 20];
const PAYMENTS = [
  { id: 'card', label: 'Card', icon: 'card-outline', note: 'Pay on arrival' },
  { id: 'cash', label: 'Cash', icon: 'cash-outline', note: 'Pay on arrival' },
];

// Text field whose border glows when focused.
function Field({ icon, label, ...props }) {
  const [focused, setFocused] = useState(false);
  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.field, focused && styles.fieldFocused]}>
        <Ionicons name={icon} size={18} color={focused ? colors.gold : colors.muted} />
        <TextInput
          {...props}
          placeholderTextColor={colors.faint}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[styles.input, props.multiline && { height: 70, textAlignVertical: 'top', paddingTop: 14 }]}
        />
      </View>
    </View>
  );
}

export default function CheckoutScreen() {
  const insets = useSafeAreaInsets();
  const { cart, subtotal, placeOrder } = useCart();
  const [name, setName] = useState('');
  const [orderType, setOrderType] = useState('Dine-in');
  const [details, setDetails] = useState('');
  const [note, setNote] = useState('');
  const [tip, setTip] = useState(10);
  const [payment, setPayment] = useState('card');
  const [error, setError] = useState('');
  const [resetSignal, setResetSignal] = useState(0);
  const shake = useSharedValue(0);

  // Clear the table/address text when switching order type.
  useEffect(() => {
    setDetails('');
    setError('');
  }, [orderType]);

  const tax = subtotal * TAX_RATE;
  const deliveryFee = orderType === 'Delivery' ? 2.99 : 0;
  const tipAmount = subtotal * (tip / 100);
  const grandTotal = subtotal + tax + deliveryFee + tipAmount;

  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));

  function fail(message) {
    setError(message);
    setResetSignal((n) => n + 1);
    shake.value = withSequence(
      withTiming(-10, { duration: 50 }),
      withTiming(10, { duration: 50 }),
      withTiming(-6, { duration: 50 }),
      withTiming(6, { duration: 50 }),
      withTiming(0, { duration: 50 })
    );
  }

  function handleConfirm() {
    if (!name.trim()) return fail('Please tell us your name.');
    if (orderType === 'Dine-in' && !details.trim()) return fail('Which table are you at?');
    if (orderType === 'Delivery' && !details.trim()) return fail('Where should we deliver?');
    const orderId = placeOrder({
      name: name.trim(),
      orderType,
      details: details.trim(),
      note: note.trim(),
      payment,
      tip: tipAmount,
      grandTotal,
    });
    router.replace({ pathname: '/order/[id]', params: { id: orderId, celebrate: '1' } });
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <ScalePressable onPress={() => router.back()} pressedScale={0.88} style={styles.back}>
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </ScalePressable>
        <Text style={styles.headerTitle}>Checkout</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 140 + insets.bottom, gap: 18 }} keyboardShouldPersistTaps="handled">
        {/* Order preview: overlapping photos */}
        <Animated.View entering={FadeInDown.springify().damping(17)} style={styles.preview}>
          <View style={styles.stack}>
            {cart.slice(0, 4).map((line, i) => (
              <DishImage key={line.key} uri={line.item.thumb} style={[styles.stackImage, { marginLeft: i ? -18 : 0, zIndex: 10 - i }]} />
            ))}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.previewTitle}>{cart.reduce((n, l) => n + l.quantity, 0)} items</Text>
            <Text style={styles.previewSub} numberOfLines={1}>{cart.map((l) => l.item.name).join(', ')}</Text>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(60).springify().damping(17)}>
          <Field icon="person-outline" label="Your name" value={name} onChangeText={setName} placeholder="e.g. Ali Khan" />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(120).springify().damping(17)}>
          <Text style={styles.label}>How are you eating?</Text>
          <SegmentedControl options={ORDER_TYPES} value={orderType} onChange={setOrderType} />
        </Animated.View>

        {orderType !== 'Takeaway' && (
          <Animated.View key={orderType} entering={FadeInDown.springify().damping(16)} exiting={FadeOut.duration(120)} layout={LinearTransition}>
            <Field
              icon={orderType === 'Dine-in' ? 'grid-outline' : 'location-outline'}
              label={orderType === 'Dine-in' ? 'Table number' : 'Delivery address'}
              value={details}
              onChangeText={setDetails}
              keyboardType={orderType === 'Dine-in' ? 'number-pad' : 'default'}
              placeholder={orderType === 'Dine-in' ? 'e.g. 12' : 'Street, building, city'}
            />
          </Animated.View>
        )}

        <Animated.View layout={LinearTransition} entering={FadeInDown.delay(180).springify().damping(17)}>
          <Field icon="chatbubble-ellipses-outline" label="Note for the kitchen" value={note} onChangeText={setNote} placeholder="No onions, extra spicy…" multiline />
        </Animated.View>

        <Animated.View layout={LinearTransition} entering={FadeInDown.delay(240).springify().damping(17)}>
          <Text style={styles.label}>Payment</Text>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            {PAYMENTS.map((p) => {
              const active = payment === p.id;
              return (
                <ScalePressable key={p.id} onPress={() => setPayment(p.id)} pressedScale={0.95} style={[styles.payCard, active && styles.payCardActive]}>
                  <Ionicons name={p.icon} size={22} color={active ? colors.gold : colors.muted} />
                  <Text style={[styles.payLabel, active && { color: colors.text }]}>{p.label}</Text>
                  <Text style={styles.payNote}>{p.note}</Text>
                  {active && (
                    <Animated.View entering={FadeIn} style={styles.payCheck}>
                      <Ionicons name="checkmark-circle" size={20} color={colors.gold} />
                    </Animated.View>
                  )}
                </ScalePressable>
              );
            })}
          </View>
        </Animated.View>

        <Animated.View layout={LinearTransition} entering={FadeInDown.delay(300).springify().damping(17)}>
          <Text style={styles.label}>Tip the kitchen</Text>
          <SegmentedControl options={TIPS.map((t) => `${t}%`)} value={`${tip}%`} onChange={(v) => setTip(parseInt(v, 10))} />
        </Animated.View>

        <Animated.View layout={LinearTransition} style={styles.summary}>
          <Row label="Subtotal" value={money(subtotal)} />
          <Row label="Tax (8%)" value={money(tax)} />
          {deliveryFee > 0 && <Row label="Delivery" value={money(deliveryFee)} animated />}
          {tipAmount > 0 && <Row label={`Tip (${tip}%)`} value={money(tipAmount)} animated />}
          <View style={styles.divider} />
          <View style={styles.summaryRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Animated.Text key={grandTotal.toFixed(2)} entering={FadeIn.duration(250)} style={styles.totalValue}>
              {money(grandTotal)}
            </Animated.Text>
          </View>
        </Animated.View>
      </ScrollView>

      <Animated.View style={[styles.footer, { paddingBottom: insets.bottom + 16 }, shakeStyle]}>
        {error ? (
          <Animated.Text key={error} entering={FadeInDown.springify()} style={styles.error}>
            {error}
          </Animated.Text>
        ) : null}
        <SlideToConfirm label={`Slide to order · ${money(grandTotal)}`} onConfirm={handleConfirm} resetSignal={resetSignal} />
      </Animated.View>
    </KeyboardAvoidingView>
  );
}

function Row({ label, value, animated }) {
  return (
    <Animated.View entering={animated ? FadeInDown : undefined} exiting={animated ? FadeOut : undefined} style={styles.summaryRow}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={styles.summaryValue}>{value}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 8 },
  back: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  headerTitle: { fontFamily: fonts.display, fontSize: 22, color: colors.text },
  preview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    borderRadius: 22,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  stack: { flexDirection: 'row' },
  stackImage: { width: 48, height: 48, borderRadius: 24, borderWidth: 2, borderColor: colors.surface },
  previewTitle: { fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  previewSub: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted, marginTop: 2 },
  label: { fontFamily: fonts.semibold, fontSize: 13, color: colors.muted, marginBottom: 8, letterSpacing: 0.3 },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  fieldFocused: { borderColor: colors.gold, backgroundColor: colors.surfaceRaised },
  input: { flex: 1, height: 54, fontFamily: fonts.medium, fontSize: 15, color: colors.text, outlineStyle: 'none' },
  payCard: {
    flex: 1,
    padding: 16,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 6,
  },
  payCardActive: { borderColor: colors.gold, backgroundColor: 'rgba(255,181,71,0.08)' },
  payLabel: { fontFamily: fonts.bold, fontSize: 15, color: colors.muted },
  payNote: { fontFamily: fonts.regular, fontSize: 11, color: colors.faint },
  payCheck: { position: 'absolute', top: 12, right: 12 },
  summary: { padding: 18, borderRadius: 22, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, gap: 10 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
  summaryLabel: { fontFamily: fonts.medium, fontSize: 14, color: colors.muted },
  summaryValue: { fontFamily: fonts.semibold, fontSize: 14, color: colors.text },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 2 },
  totalLabel: { fontFamily: fonts.bold, fontSize: 18, color: colors.text },
  totalValue: { fontFamily: fonts.bold, fontSize: 20, color: colors.gold },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 20,
    paddingTop: 14,
    backgroundColor: 'rgba(14,11,9,0.94)',
    borderTopWidth: 1,
    borderColor: colors.border,
    gap: 10,
  },
  error: { fontFamily: fonts.semibold, color: colors.danger, textAlign: 'center' },
});
