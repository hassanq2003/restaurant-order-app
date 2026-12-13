import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  Easing,
  Extrapolation,
  FadeIn,
  FadeInDown,
  FadeInRight,
  LinearTransition,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import DishImage from '../../components/DishImage';
import QuantityStepper from '../../components/QuantityStepper';
import ScalePressable from '../../components/ScalePressable';
import ShimmerSkeleton from '../../components/ShimmerSkeleton';
import { CATEGORIES, fetchMenu } from '../../data/menu';
import { useCart } from '../../context/CartContext';
import { useFlyToCart } from '../../context/FlyToCartContext';
import { colors, fonts, gradient, money, RESTAURANT_NAME } from '../../theme';

const HERO_HEIGHT = 420;

function greetingFor(hour) {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function openItem(id) {
  router.push({ pathname: '/item/[id]', params: { id } });
}

function Tag({ label }) {
  const tone =
    label === 'Spicy' ? { bg: 'rgba(255,90,95,0.16)', fg: '#FF8A8E', icon: 'flame' } :
    label === 'Veg' ? { bg: 'rgba(61,220,151,0.14)', fg: colors.success, icon: 'leaf' } :
    { bg: 'rgba(255,181,71,0.16)', fg: colors.gold, icon: 'star' };
  return (
    <View style={[styles.tag, { backgroundColor: tone.bg }]}>
      <Ionicons name={tone.icon} size={10} color={tone.fg} />
      <Text style={[styles.tagText, { color: tone.fg }]}>{label}</Text>
    </View>
  );
}

// Featured card in the 3D carousel: tilts, scales and parallaxes its photo with the scroll.
function SpecialCard({ item, index, scrollX, cardWidth, snap }) {
  const { flyFromRef } = useFlyToCart();
  const { addToCart } = useCart();
  const imageRef = useRef(null);

  const cardStyle = useAnimatedStyle(() => {
    const input = [(index - 1) * snap, index * snap, (index + 1) * snap];
    return {
      opacity: interpolate(scrollX.value, input, [0.55, 1, 0.55], Extrapolation.CLAMP),
      transform: [
        { perspective: 900 },
        { scale: interpolate(scrollX.value, input, [0.86, 1, 0.86], Extrapolation.CLAMP) },
        { rotateY: `${interpolate(scrollX.value, input, [22, 0, -22], Extrapolation.CLAMP)}deg` },
        { translateY: interpolate(scrollX.value, input, [22, 0, 22], Extrapolation.CLAMP) },
      ],
    };
  });
  const imageStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(scrollX.value, [(index - 1) * snap, index * snap, (index + 1) * snap], [-50, 0, 50]) },
    ],
  }));

  function handleAdd() {
    addToCart(item);
    flyFromRef(imageRef, item.thumb);
  }

  return (
    <Animated.View style={[{ width: cardWidth }, cardStyle]}>
      <ScalePressable onPress={() => openItem(item.id)} pressedScale={0.97} style={styles.specialCard}>
        <View ref={imageRef} style={StyleSheet.absoluteFill} collapsable={false}>
          <Animated.View style={[styles.specialImageWrap, imageStyle]}>
            <DishImage uri={item.thumb} style={StyleSheet.absoluteFill} />
          </Animated.View>
        </View>
        <LinearGradient colors={['transparent', 'rgba(14,11,9,0.55)', 'rgba(14,11,9,0.97)']} locations={[0.3, 0.6, 1]} style={StyleSheet.absoluteFill} />
        <View style={styles.specialTop}>
          <View style={styles.ratingPill}>
            <Ionicons name="star" size={11} color={colors.gold} />
            <Text style={styles.ratingText}>{item.rating.toFixed(1)}</Text>
          </View>
          {item.tags[0] ? <Tag label={item.tags[0]} /> : null}
        </View>
        <View style={styles.specialBottom}>
          <Text style={styles.specialCategory}>{item.category.toUpperCase()}</Text>
          <Text style={styles.specialName} numberOfLines={2}>{item.name}</Text>
          <View style={styles.specialFooter}>
            <Text style={styles.specialPrice}>{money(item.price)}</Text>
            <ScalePressable onPress={handleAdd} pressedScale={0.85}>
              <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.specialAdd}>
                <Ionicons name="add" size={24} color="#1A0E06" />
              </LinearGradient>
            </ScalePressable>
          </View>
        </View>
      </ScalePressable>
    </Animated.View>
  );
}

// A row in the full menu with photo, details and the add/stepper control.
function MenuRow({ item, index }) {
  const { regularQuantity, addToCart, updateQuantity } = useCart();
  const { flyFromRef } = useFlyToCart();
  const imageRef = useRef(null);
  const quantity = regularQuantity(item.id);

  function handleAdd() {
    addToCart(item);
    flyFromRef(imageRef, item.thumb);
  }

  return (
    <Animated.View entering={FadeInDown.delay(Math.min(index, 8) * 55).springify().damping(17)} layout={LinearTransition.springify().damping(18)}>
      <ScalePressable onPress={() => openItem(item.id)} pressedScale={0.98} style={styles.row}>
        <View ref={imageRef} collapsable={false} style={styles.rowImageWrap}>
          <DishImage uri={item.thumb} style={styles.rowImage} />
        </View>
        <View style={styles.rowBody}>
          <View style={styles.rowTags}>
            {item.tags.map((t) => (
              <Tag key={t} label={t} />
            ))}
          </View>
          <Text style={styles.rowName} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.rowDesc} numberOfLines={2}>{item.description}</Text>
          <View style={styles.rowFooter}>
            <Text style={styles.rowPrice}>{money(item.price)}</Text>
            <View style={styles.meta}>
              <Ionicons name="star" size={11} color={colors.gold} />
              <Text style={styles.metaText}>{item.rating.toFixed(1)}</Text>
              <Ionicons name="time-outline" size={11} color={colors.muted} style={{ marginLeft: 6 }} />
              <Text style={styles.metaText}>{item.time}m</Text>
            </View>
          </View>
        </View>
        <View style={styles.rowStepper}>
          <QuantityStepper
            quantity={quantity}
            size={34}
            onAdd={handleAdd}
            onChange={(q) => updateQuantity(`${item.id}-Regular`, q)}
          />
        </View>
      </ScalePressable>
    </Animated.View>
  );
}

export default function MenuScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [visibleItems, setVisibleItems] = useState([]);
  const [greeting, setGreeting] = useState('Welcome');
  const [heroIndex, setHeroIndex] = useState(0);

  const scrollY = useSharedValue(0);
  const scrollX = useSharedValue(0);
  const kenBurns = useSharedValue(0);

  const featured = menu.filter((d) => d.featured);
  const hero = featured[heroIndex % Math.max(featured.length, 1)];
  const cardWidth = Math.min(width * 0.68, 320);
  const gap = 14;
  const snap = cardWidth + gap;

  // Load the menu once.
  useEffect(() => {
    let active = true;
    fetchMenu().then((items) => {
      if (active) {
        setMenu(items);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Greeting based on the time of day.
  useEffect(() => {
    setGreeting(greetingFor(new Date().getHours()));
  }, []);

  // Slow Ken Burns zoom on the hero, and rotate the hero dish every 5 seconds.
  useEffect(() => {
    kenBurns.value = withRepeat(withTiming(1, { duration: 9000, easing: Easing.inOut(Easing.sin) }), -1, true);
    const timer = setInterval(() => setHeroIndex((i) => i + 1), 5000);
    return () => clearInterval(timer);
  }, []);

  // Filter whenever the menu, category or search text changes.
  useEffect(() => {
    const text = search.trim().toLowerCase();
    setVisibleItems(
      menu.filter(
        (item) =>
          (category === 'All' || item.category === category) &&
          (item.name.toLowerCase().includes(text) || item.description.toLowerCase().includes(text))
      )
    );
  }, [menu, category, search]);

  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });
  const onCarouselScroll = useAnimatedScrollHandler((e) => {
    scrollX.value = e.contentOffset.x;
  });

  const heroStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(scrollY.value, [-HERO_HEIGHT, 0, HERO_HEIGHT], [-HERO_HEIGHT / 2, 0, HERO_HEIGHT * 0.55]) },
      { scale: interpolate(scrollY.value, [-HERO_HEIGHT, 0], [2, 1], Extrapolation.CLAMP) * (1 + kenBurns.value * 0.12) },
    ],
  }));
  const heroTextStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [0, HERO_HEIGHT * 0.45], [1, 0], Extrapolation.CLAMP),
    transform: [{ translateY: interpolate(scrollY.value, [0, HERO_HEIGHT], [0, -60], Extrapolation.CLAMP) }],
  }));
  const stickyStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [HERO_HEIGHT - 180, HERO_HEIGHT - 110], [0, 1], Extrapolation.CLAMP),
    transform: [{ translateY: interpolate(scrollY.value, [HERO_HEIGHT - 180, HERO_HEIGHT - 110], [-20, 0], Extrapolation.CLAMP) }],
  }));

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <ShimmerSkeleton />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 130 + insets.bottom }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Parallax hero */}
        <View style={{ height: HERO_HEIGHT, overflow: 'hidden' }}>
          <Animated.View style={[StyleSheet.absoluteFill, heroStyle]}>
            {hero && <DishImage uri={hero.image} style={StyleSheet.absoluteFill} transition={900} />}
          </Animated.View>
          <LinearGradient
            colors={['rgba(14,11,9,0.65)', 'rgba(14,11,9,0.1)', 'rgba(14,11,9,0.6)', colors.background]}
            locations={[0, 0.3, 0.7, 1]}
            style={StyleSheet.absoluteFill}
          />
          <Animated.View style={[styles.heroContent, { paddingTop: insets.top + 14 }, heroTextStyle]}>
            <View style={styles.heroTopRow}>
              <View style={styles.brand}>
                <LinearGradient colors={gradient} style={styles.brandDot} />
                <Text style={styles.brandText}>{RESTAURANT_NAME}</Text>
              </View>
              <View style={styles.openPill}>
                <View style={styles.openDot} />
                <Text style={styles.openText}>Open now</Text>
              </View>
            </View>

            <View style={{ flex: 1 }} />

            <Text style={styles.greeting}>{greeting.toUpperCase()}</Text>
            <Text style={styles.heroTitle}>
              What are you{'\n'}
              <Text style={styles.heroTitleItalic}>craving</Text> tonight?
            </Text>
            {hero && (
              <Animated.View key={hero.id} entering={FadeInRight.duration(500)}>
                <Pressable onPress={() => openItem(hero.id)} style={styles.heroDish}>
                  <Ionicons name="sparkles" size={13} color={colors.gold} />
                  <Text style={styles.heroDishText}>Tonight: {hero.name}</Text>
                  <Ionicons name="chevron-forward" size={13} color={colors.text} />
                </Pressable>
              </Animated.View>
            )}

            <View style={styles.search}>
              <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFill} />
              <Ionicons name="search" size={18} color={colors.muted} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search dishes, ingredients…"
                placeholderTextColor={colors.muted}
                value={search}
                onChangeText={setSearch}
              />
              {search ? (
                <Pressable onPress={() => setSearch('')} hitSlop={10}>
                  <Ionicons name="close-circle" size={18} color={colors.muted} />
                </Pressable>
              ) : null}
            </View>
          </Animated.View>
        </View>

        {/* 3D carousel of chef's specials */}
        {!search && category === 'All' && (
          <Animated.View entering={FadeIn.duration(500)}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Chef's specials</Text>
              <Text style={styles.sectionHint}>Swipe →</Text>
            </View>
            <Animated.ScrollView
              horizontal
              onScroll={onCarouselScroll}
              scrollEventThrottle={16}
              showsHorizontalScrollIndicator={false}
              snapToInterval={snap}
              decelerationRate="fast"
              contentContainerStyle={{ paddingHorizontal: (width - cardWidth) / 2, gap }}
            >
              {featured.map((item, i) => (
                <SpecialCard key={item.id} item={item} index={i} scrollX={scrollX} cardWidth={cardWidth} snap={snap} />
              ))}
            </Animated.ScrollView>
          </Animated.View>
        )}

        {/* Categories */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {CATEGORIES.map((name) => {
            const active = category === name;
            return (
              <ScalePressable key={name} onPress={() => setCategory(name)} pressedScale={0.92}>
                {active ? (
                  <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.chip}>
                    <Text style={[styles.chipText, { color: '#1A0E06' }]}>{name}</Text>
                  </LinearGradient>
                ) : (
                  <View style={[styles.chip, styles.chipIdle]}>
                    <Text style={styles.chipText}>{name}</Text>
                  </View>
                )}
              </ScalePressable>
            );
          })}
        </ScrollView>

        {/* Full menu */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{search ? 'Results' : category === 'All' ? 'Full menu' : category}</Text>
          <Text style={styles.sectionHint}>{visibleItems.length} dishes</Text>
        </View>
        <View key={category} style={styles.list}>
          {visibleItems.map((item, index) => (
            <MenuRow key={item.id} item={item} index={index} />
          ))}
          {visibleItems.length === 0 && (
            <Animated.View entering={FadeIn} style={styles.empty}>
              <Ionicons name="search-outline" size={36} color={colors.faint} />
              <Text style={styles.emptyText}>Nothing matches “{search}”.</Text>
            </Animated.View>
          )}
        </View>
      </Animated.ScrollView>

      {/* Compact header that fades in once the hero scrolls away */}
      <Animated.View style={[styles.sticky, { paddingTop: insets.top + 8 }, stickyStyle]} pointerEvents="none">
        <BlurView intensity={50} tint="dark" style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(14,11,9,0.6)' }]} />
        <Text style={styles.stickyTitle}>{RESTAURANT_NAME}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  heroContent: { ...StyleSheet.absoluteFillObject, paddingHorizontal: 20, paddingBottom: 6 },
  heroTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandDot: { width: 10, height: 10, borderRadius: 5 },
  brandText: { fontFamily: fonts.displayItalic, fontSize: 18, color: colors.text },
  openPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: 'rgba(14,11,9,0.55)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  openDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.success },
  openText: { fontFamily: fonts.semibold, fontSize: 12, color: colors.text },
  greeting: { fontFamily: fonts.semibold, fontSize: 12, letterSpacing: 3, color: colors.gold, marginBottom: 6 },
  heroTitle: { fontFamily: fonts.display, fontSize: 38, lineHeight: 44, color: colors.text },
  heroTitleItalic: { fontFamily: 'PlayfairDisplay_700Bold_Italic', color: colors.gold },
  heroDish: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: 'rgba(255,181,71,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,181,71,0.3)',
  },
  heroDishText: { fontFamily: fonts.semibold, fontSize: 12, color: colors.text },
  search: {
    marginTop: 18,
    height: 52,
    borderRadius: 18,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    backgroundColor: 'rgba(26,21,18,0.5)',
  },
  // position/zIndex keep the field above the BlurView on web, where it would otherwise blur the text.
  searchInput: { flex: 1, fontFamily: fonts.medium, fontSize: 15, color: colors.text, outlineStyle: 'none', position: 'relative', zIndex: 1 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingHorizontal: 20,
    marginTop: 26,
    marginBottom: 14,
  },
  sectionTitle: { fontFamily: fonts.display, fontSize: 24, color: colors.text },
  sectionHint: { fontFamily: fonts.medium, fontSize: 12, color: colors.muted },
  specialCard: { height: 330, borderRadius: 28, overflow: 'hidden', backgroundColor: colors.surface },
  specialImageWrap: { ...StyleSheet.absoluteFillObject, left: -50, right: -50 },
  specialTop: { flexDirection: 'row', justifyContent: 'space-between', padding: 14 },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: 'rgba(14,11,9,0.6)',
  },
  ratingText: { fontFamily: fonts.bold, fontSize: 12, color: colors.text },
  specialBottom: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: 18 },
  specialCategory: { fontFamily: fonts.semibold, fontSize: 10, letterSpacing: 2, color: colors.gold },
  specialName: { fontFamily: fonts.display, fontSize: 24, lineHeight: 28, color: colors.text, marginTop: 4 },
  specialFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  specialPrice: { fontFamily: fonts.bold, fontSize: 20, color: colors.text },
  specialAdd: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  chips: { paddingHorizontal: 20, gap: 10, marginTop: 26 },
  chip: { paddingHorizontal: 18, paddingVertical: 11, borderRadius: 22 },
  chipIdle: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  chipText: { fontFamily: fonts.semibold, fontSize: 13, color: colors.muted },
  list: { paddingHorizontal: 20, gap: 14 },
  row: {
    flexDirection: 'row',
    gap: 14,
    padding: 12,
    borderRadius: 24,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rowImageWrap: { width: 104, height: 104, borderRadius: 20, overflow: 'hidden' },
  rowImage: { width: '100%', height: '100%' },
  rowBody: { flex: 1, paddingRight: 4 },
  rowTags: { flexDirection: 'row', gap: 5, minHeight: 4, marginBottom: 2 },
  rowName: { fontFamily: fonts.bold, fontSize: 16, color: colors.text, marginTop: 2 },
  rowDesc: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.muted, marginTop: 3 },
  rowFooter: { marginTop: 'auto', paddingTop: 6 },
  rowPrice: { fontFamily: fonts.bold, fontSize: 16, color: colors.gold },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 2 },
  metaText: { fontFamily: fonts.medium, fontSize: 11, color: colors.muted },
  rowStepper: { position: 'absolute', right: 12, bottom: 12 },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 8 },
  tagText: { fontFamily: fonts.bold, fontSize: 9, letterSpacing: 0.4 },
  empty: { alignItems: 'center', paddingVertical: 40, gap: 10 },
  emptyText: { fontFamily: fonts.medium, color: colors.muted },
  sticky: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingBottom: 12,
    alignItems: 'center',
    overflow: 'hidden',
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  stickyTitle: { fontFamily: fonts.displayItalic, fontSize: 20, color: colors.text },
});
