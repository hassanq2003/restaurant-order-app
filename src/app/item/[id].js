import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  Extrapolation,
  FadeInDown,
  FadeInUp,
  SlideInDown,
  ZoomIn,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import DishImage from '../../components/DishImage';
import GradientButton from '../../components/GradientButton';
import HeartButton from '../../components/HeartButton';
import ScalePressable from '../../components/ScalePressable';
import SegmentedControl from '../../components/SegmentedControl';
import { MENU, SIZES, findItem } from '../../data/menu';
import { useCart } from '../../context/CartContext';
import { useFlyToCart } from '../../context/FlyToCartContext';
import { colors, fonts, money } from '../../theme';

function InfoChip({ icon, label, value }) {
  return (
    <View style={styles.infoChip}>
      <Ionicons name={icon} size={18} color={colors.gold} />
      <Text style={styles.infoValue}>{value}</Text>
      <Text style={styles.infoLabel}>{label}</Text>
    </View>
  );
}

function CircleButton({ icon, onPress, children }) {
  return (
    <ScalePressable onPress={onPress} pressedScale={0.88} style={styles.circle}>
      <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFill} />
      {children || <Ionicons name={icon} size={22} color={colors.text} />}
    </ScalePressable>
  );
}

export default function ItemScreen() {
  const { id } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const heroHeight = Math.min(height * 0.52, 460);
  const { addToCart, favorites, toggleFavorite } = useCart();
  const { flyToCart } = useFlyToCart();
  const heroRef = useRef(null);

  const [item, setItem] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [size, setSize] = useState(SIZES[0].label);
  const [pairings, setPairings] = useState([]);
  const scrollY = useSharedValue(0);

  // Load the dish and pick a few pairings whenever the route id changes.
  useEffect(() => {
    const found = findItem(id) || null;
    setItem(found);
    setQuantity(1);
    setSize(SIZES[0].label);
    if (found) {
      const others = MENU.filter((d) => d.id !== found.id && d.category !== found.category);
      setPairings([...others].sort(() => Math.random() - 0.5).slice(0, 5));
    }
  }, [id]);

  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });

  const heroStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(scrollY.value, [-heroHeight, 0, heroHeight], [-heroHeight / 2, 0, heroHeight * 0.6]) },
      { scale: interpolate(scrollY.value, [-heroHeight, 0], [2.2, 1], Extrapolation.CLAMP) },
    ],
  }));
  const headerStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [heroHeight - 160, heroHeight - 90], [0, 1], Extrapolation.CLAMP),
  }));

  if (!item) {
    return (
      <View style={[styles.screen, { alignItems: 'center', justifyContent: 'center' }]}>
        <Text style={styles.muted}>Dish not found.</Text>
      </View>
    );
  }

  const selectedSize = SIZES.find((s) => s.label === size) || SIZES[0];
  const unitPrice = item.price + selectedSize.extra;
  const isFavorite = favorites.includes(item.id);

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }

  function handleAdd() {
    addToCart(item, quantity, selectedSize);
    // Launch the flight from the photo, then go back so it lands on the cart tab.
    if (heroRef.current) {
      heroRef.current.measureInWindow((x, y, w, h) => {
        flyToCart(item.thumb, { x: x + w / 2 - 45, y: y + h / 2 - 45, width: 90, height: 90 });
        goBack();
      });
    } else {
      goBack();
    }
  }

  return (
    <View style={styles.screen}>
      {/* Stretchy parallax photo behind the content */}
      <Animated.View ref={heroRef} collapsable={false} style={[styles.hero, { height: heroHeight }, heroStyle]}>
        <DishImage uri={item.image} placeholder={{ uri: item.thumb }} style={StyleSheet.absoluteFill} transition={400} />
        <LinearGradient
          colors={['rgba(14,11,9,0.55)', 'transparent', 'transparent', colors.background]}
          locations={[0, 0.25, 0.7, 1]}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: heroHeight - 40, paddingBottom: 140 + insets.bottom }}
      >
        <Animated.View entering={FadeInUp.delay(120).springify().damping(18)} style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.tagRow}>
            <Text style={styles.category}>{item.category.toUpperCase()}</Text>
            {item.tags.map((t) => (
              <Text key={t} style={styles.tagInline}>· {t}</Text>
            ))}
          </View>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.description}>{item.description}</Text>

          <View style={styles.infoRow}>
            <InfoChip icon="star" label="rating" value={item.rating.toFixed(1)} />
            <InfoChip icon="time-outline" label="minutes" value={item.time} />
            <InfoChip icon="flame-outline" label="kcal" value={item.calories} />
          </View>

          <Text style={styles.sectionTitle}>Portion</Text>
          <SegmentedControl
            options={SIZES.map((s) => s.label)}
            value={size}
            onChange={setSize}
            renderLabel={(label) => {
              const s = SIZES.find((x) => x.label === label);
              return s.extra ? `${label}  +${money(s.extra)}` : label;
            }}
          />

          <Text style={styles.sectionTitle}>Pairs well with</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingRight: 20 }} style={{ marginHorizontal: -4 }}>
            {pairings.map((p, i) => (
              <Animated.View key={p.id} entering={FadeInDown.delay(250 + i * 70).springify()}>
                <ScalePressable onPress={() => router.setParams({ id: p.id })} style={styles.pairCard} pressedScale={0.94}>
                  <DishImage uri={p.thumb} style={styles.pairImage} />
                  <Text style={styles.pairName} numberOfLines={1}>{p.name}</Text>
                  <Text style={styles.pairPrice}>{money(p.price)}</Text>
                </ScalePressable>
              </Animated.View>
            ))}
          </ScrollView>
        </Animated.View>
      </Animated.ScrollView>

      {/* Blurred title bar that appears once the photo scrolls away */}
      <Animated.View style={[styles.topBar, { paddingTop: insets.top + 6, height: insets.top + 62 }, headerStyle]} pointerEvents="none">
        <BlurView intensity={50} tint="dark" style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(14,11,9,0.55)' }]} />
        <Text style={styles.topTitle} numberOfLines={1}>{item.name}</Text>
      </Animated.View>

      <View style={[styles.topButtons, { top: insets.top + 8 }]}>
        <CircleButton icon="chevron-back" onPress={goBack} />
        <CircleButton>
          <HeartButton active={isFavorite} onPress={() => toggleFavorite(item.id)} />
        </CircleButton>
      </View>

      {/* Bottom bar: quantity and add */}
      <Animated.View entering={SlideInDown.delay(200).springify().damping(18)} style={[styles.bottomBar, { paddingBottom: insets.bottom + 14 }]}>
        <BlurView intensity={60} tint="dark" style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(14,11,9,0.7)' }]} />
        <View style={styles.qty}>
          <Pressable style={styles.qtyButton} onPress={() => setQuantity(Math.max(1, quantity - 1))} hitSlop={6}>
            <Ionicons name="remove" size={20} color={colors.text} />
          </Pressable>
          <View style={{ overflow: 'hidden', width: 28, alignItems: 'center' }}>
            <Animated.Text key={quantity} entering={ZoomIn.springify().damping(12)} style={styles.qtyText}>
              {quantity}
            </Animated.Text>
          </View>
          <Pressable style={styles.qtyButton} onPress={() => setQuantity(quantity + 1)} hitSlop={6}>
            <Ionicons name="add" size={20} color={colors.text} />
          </Pressable>
        </View>
        <GradientButton label="Add to order" value={money(unitPrice * quantity)} onPress={handleAdd} style={{ flex: 1 }} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  muted: { color: colors.muted, fontFamily: fonts.medium },
  hero: { position: 'absolute', top: 0, left: 0, right: 0 },
  sheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 22,
    paddingTop: 12,
    minHeight: 600,
  },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.15)', marginBottom: 18 },
  tagRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  category: { fontFamily: fonts.semibold, fontSize: 11, letterSpacing: 2.5, color: colors.gold },
  tagInline: { fontFamily: fonts.semibold, fontSize: 11, letterSpacing: 1, color: colors.muted },
  name: { fontFamily: fonts.display, fontSize: 34, lineHeight: 40, color: colors.text, marginTop: 8 },
  description: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 23, color: colors.muted, marginTop: 10 },
  infoRow: { flexDirection: 'row', gap: 10, marginTop: 22 },
  infoChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 2,
  },
  infoValue: { fontFamily: fonts.bold, fontSize: 17, color: colors.text, marginTop: 4 },
  infoLabel: { fontFamily: fonts.medium, fontSize: 11, color: colors.muted },
  sectionTitle: { fontFamily: fonts.display, fontSize: 20, color: colors.text, marginTop: 28, marginBottom: 12 },
  pairCard: { width: 128, padding: 8, borderRadius: 20, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  pairImage: { width: '100%', height: 96, borderRadius: 14 },
  pairName: { fontFamily: fonts.semibold, fontSize: 13, color: colors.text, marginTop: 8 },
  pairPrice: { fontFamily: fonts.bold, fontSize: 13, color: colors.gold, marginTop: 2 },
  topBar: { position: 'absolute', top: 0, left: 0, right: 0, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  topTitle: { fontFamily: fonts.display, fontSize: 18, color: colors.text, paddingHorizontal: 70 },
  topButtons: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between' },
  circle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(14,11,9,0.35)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 20,
    paddingTop: 14,
    overflow: 'hidden',
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  qty: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 58,
    borderRadius: 20,
    paddingHorizontal: 6,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.border,
  },
  qtyButton: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  qtyText: { fontFamily: fonts.bold, fontSize: 18, color: colors.text },
});
