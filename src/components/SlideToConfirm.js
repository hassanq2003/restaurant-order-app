import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import { scheduleOnRN } from 'react-native-worklets';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { colors, fonts, gradient } from '../theme';

const HEIGHT = 64;
const KNOB = HEIGHT - 10;

// Drag the knob to the end to confirm. Bump `resetSignal` to spring it back (e.g. on a validation error).
export default function SlideToConfirm({ label, onConfirm, resetSignal }) {
  const [trackWidth, setTrackWidth] = useState(0);
  const maxX = Math.max(0, trackWidth - KNOB - 10);
  const x = useSharedValue(0);
  const shine = useSharedValue(0);

  useEffect(() => {
    shine.value = withRepeat(withTiming(1, { duration: 1800, easing: Easing.linear }), -1, false);
  }, []);

  useEffect(() => {
    x.value = withSpring(0, { damping: 14, stiffness: 160 });
  }, [resetSignal]);

  const pan = usePanGesture({
    onUpdate: (e) => {
      x.value = Math.min(maxX, Math.max(0, e.translationX));
    },
    onDeactivate: () => {
      if (x.value > maxX * 0.85) {
        x.value = withSpring(maxX, { damping: 20 });
        scheduleOnRN(onConfirm);
      } else {
        x.value = withSpring(0, { damping: 14, stiffness: 160 });
      }
    },
  });

  const knobStyle = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const fillStyle = useAnimatedStyle(() => ({ width: x.value + KNOB + 5 }));
  const labelStyle = useAnimatedStyle(() => ({
    opacity: interpolate(x.value, [0, maxX * 0.5], [1, 0], Extrapolation.CLAMP),
  }));
  const shineStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: -120 + shine.value * (trackWidth + 240) }, { skewX: '-20deg' }],
  }));
  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${interpolate(x.value, [0, maxX || 1], [0, 360])}deg` }],
  }));

  return (
    <View style={styles.track} onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}>
      <Animated.View style={[styles.shine, shineStyle]} />
      <Animated.View style={[styles.fill, fillStyle]}>
        <LinearGradient colors={['rgba(255,181,71,0.25)', 'rgba(255,122,61,0.45)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
      </Animated.View>
      <Animated.Text style={[styles.label, labelStyle]}>{label}</Animated.Text>
      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.knob, knobStyle]}>
          <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.knobFill}>
            <Animated.View style={iconStyle}>
              <Ionicons name="arrow-forward" size={24} color="#1A0E06" />
            </Animated.View>
          </LinearGradient>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: HEIGHT,
    borderRadius: HEIGHT / 2,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: 'rgba(255,181,71,0.25)',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  shine: { position: 'absolute', top: 0, bottom: 0, width: 70, backgroundColor: 'rgba(255,255,255,0.06)' },
  fill: { position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: HEIGHT / 2, overflow: 'hidden' },
  label: { textAlign: 'center', fontFamily: fonts.semibold, color: colors.text, fontSize: 15, letterSpacing: 0.5, paddingLeft: KNOB },
  knob: { position: 'absolute', left: 5, top: 4, width: KNOB, height: KNOB },
  knobFill: { flex: 1, borderRadius: KNOB / 2, alignItems: 'center', justifyContent: 'center' },
});
