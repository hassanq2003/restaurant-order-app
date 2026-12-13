import { useEffect, useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { MENU } from '../data/menu';
import { colors, fonts, gradient, RESTAURANT_NAME } from '../theme';

const ORBIT_DISHES = ['m1', 'p2', 'd1', 'k1', 'm2', 'p1', 's3', 'm3'].map((id) => MENU.find((d) => d.id === id));
const MIN_DURATION = 2900;
const EXIT_DURATION = 550;

// A dish photo that pops onto the orbit ring and stays upright while the ring spins.
function OrbitDish({ dish, index, count, radius, spin }) {
  const appear = useSharedValue(0);
  const angle = (index / count) * Math.PI * 2;

  useEffect(() => {
    appear.value = withDelay(250 + index * 90, withSpring(1, { damping: 11, stiffness: 120 }));
  }, []);

  const style = useAnimatedStyle(() => {
    const r = radius * interpolate(appear.value, [0, 1], [0.2, 1]);
    const a = angle + spin.value;
    return {
      opacity: appear.value,
      transform: [
        { translateX: Math.cos(a) * r },
        { translateY: Math.sin(a) * r },
        { scale: appear.value },
      ],
    };
  });

  const size = index % 2 === 0 ? 76 : 60;
  return (
    <Animated.View style={[styles.orbitDish, { width: size, height: size, borderRadius: size / 2, marginLeft: -size / 2, marginTop: -size / 2 }, style]}>
      <Image source={{ uri: dish.thumb }} style={StyleSheet.absoluteFill} contentFit="cover" />
    </Animated.View>
  );
}

// Letters of the restaurant name rising in one after another.
function StaggeredTitle({ text, delay }) {
  return (
    <View style={styles.titleRow}>
      {text.split('').map((char, i) => (
        <Animated.Text key={i} entering={FadeInDown.delay(delay + i * 45).springify().damping(13)} style={styles.title}>
          {char === ' ' ? ' ' : char}
        </Animated.Text>
      ))}
    </View>
  );
}

export default function AnimatedSplash({ ready, onFinish }) {
  const { width } = useWindowDimensions();
  const radius = Math.min(width, 480) * 0.36;
  const [minTimePassed, setMinTimePassed] = useState(false);

  const spin = useSharedValue(0);
  const logo = useSharedValue(0);
  const glow = useSharedValue(0);
  const exit = useSharedValue(0);

  useEffect(() => {
    spin.value = withTiming(Math.PI * 0.9, { duration: MIN_DURATION + EXIT_DURATION, easing: Easing.out(Easing.cubic) });
    logo.value = withDelay(100, withSpring(1, { damping: 9, stiffness: 90 }));
    glow.value = withRepeat(withSequence(withTiming(1, { duration: 900 }), withTiming(0.4, { duration: 900 })), -1);
    const timer = setTimeout(() => setMinTimePassed(true), MIN_DURATION);
    return () => clearTimeout(timer);
  }, []);

  // Zoom through and fade out once the minimum time has passed and the app is ready.
  useEffect(() => {
    if (!minTimePassed || !ready) return;
    exit.value = withTiming(1, { duration: EXIT_DURATION, easing: Easing.in(Easing.cubic) });
    const timer = setTimeout(onFinish, EXIT_DURATION);
    return () => clearTimeout(timer);
  }, [minTimePassed, ready]);

  const containerStyle = useAnimatedStyle(() => ({
    opacity: 1 - exit.value,
    transform: [{ scale: 1 + exit.value * 0.8 }],
  }));
  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logo.value }, { rotate: `${(1 - logo.value) * -90}deg` }],
  }));
  const glowStyle = useAnimatedStyle(() => ({
    opacity: glow.value * 0.8,
    transform: [{ scale: 0.9 + glow.value * 0.35 }],
  }));
  const ringStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${spin.value * 2}rad` }] }));

  return (
    <Animated.View style={[styles.container, containerStyle]}>
      <LinearGradient colors={['#2A1408', colors.background, colors.background]} style={StyleSheet.absoluteFill} />

      <View style={styles.center}>
        <Animated.View style={[styles.glow, glowStyle]} />
        {ORBIT_DISHES.map((dish, i) => (
          <OrbitDish key={dish.id} dish={dish} index={i} count={ORBIT_DISHES.length} radius={radius} spin={spin} />
        ))}

        <Animated.View style={logoStyle}>
          <Animated.View style={[styles.ring, ringStyle]}>
            <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
          </Animated.View>
          <View style={styles.plate}>
            <Text style={styles.monogram}>S&S</Text>
          </View>
        </Animated.View>
      </View>

      <View style={styles.footer}>
        <StaggeredTitle text={RESTAURANT_NAME} delay={700} />
        <Animated.Text entering={FadeIn.delay(1500).duration(600)} style={styles.tagline}>
          FIRE-KISSED KITCHEN · EST. 2026
        </Animated.Text>
      </View>
    </Animated.View>
  );
}

const LOGO = 128;

const styles = StyleSheet.create({
  container: { ...StyleSheet.absoluteFillObject, zIndex: 999, backgroundColor: colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  glow: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: colors.primary,
    opacity: 0.4,
    shadowColor: colors.primary,
    shadowOpacity: 1,
    shadowRadius: 60,
    filter: 'blur(40px)',
  },
  orbitDish: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(255,181,71,0.7)',
    backgroundColor: colors.surface,
  },
  ring: { width: LOGO, height: LOGO, borderRadius: LOGO / 2, overflow: 'hidden' },
  plate: {
    position: 'absolute',
    top: 10,
    left: 10,
    width: LOGO - 20,
    height: LOGO - 20,
    borderRadius: (LOGO - 20) / 2,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monogram: { fontFamily: 'PlayfairDisplay_700Bold_Italic', fontSize: 34, color: colors.gold },
  footer: { position: 'absolute', bottom: 90, left: 0, right: 0, alignItems: 'center', gap: 10 },
  titleRow: { flexDirection: 'row' },
  title: { fontFamily: fonts.display, fontSize: 36, color: colors.text },
  tagline: { fontFamily: fonts.semibold, fontSize: 11, letterSpacing: 3, color: colors.gold },
});
