import { useEffect, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { Easing, interpolate, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { colors } from '../theme';

const PALETTE = [colors.gold, colors.primary, colors.success, '#FF5A8A', '#7AB8FF', '#FFFFFF'];

function makePieces(count) {
  return Array.from({ length: count }).map((_, i) => ({
    id: i,
    angle: -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.3,
    velocity: 260 + Math.random() * 380,
    spin: (Math.random() - 0.5) * 1440,
    color: PALETTE[i % PALETTE.length],
    w: 6 + Math.random() * 6,
    h: 10 + Math.random() * 8,
    round: Math.random() > 0.7,
    delay: Math.random() * 120,
  }));
}

// One piece of confetti, simulated with simple projectile physics on the UI thread.
function Piece({ piece, origin }) {
  const t = useSharedValue(0);

  useEffect(() => {
    t.value = withDelay(piece.delay, withTiming(1, { duration: 2400, easing: Easing.out(Easing.quad) }));
  }, []);

  const style = useAnimatedStyle(() => {
    const time = t.value * 2.2;
    const x = Math.cos(piece.angle) * piece.velocity * time;
    const y = Math.sin(piece.angle) * piece.velocity * time + 0.5 * 520 * time * time;
    return {
      opacity: interpolate(t.value, [0, 0.05, 0.75, 1], [0, 1, 1, 0]),
      transform: [
        { translateX: origin.x + x },
        { translateY: origin.y + y },
        { rotate: `${piece.spin * t.value}deg` },
        { rotateX: `${piece.spin * t.value * 0.7}deg` },
      ],
    };
  });

  return (
    <Animated.View
      style={[
        styles.piece,
        { width: piece.w, height: piece.round ? piece.w : piece.h, borderRadius: piece.round ? piece.w : 2, backgroundColor: piece.color },
        style,
      ]}
    />
  );
}

// A celebratory burst from the given point (defaults to upper-middle of the screen).
export default function Confetti({ count = 60, originY }) {
  const { width, height } = useWindowDimensions();
  const [pieces] = useState(() => makePieces(count));
  const origin = { x: width / 2, y: originY ?? height * 0.3 };

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {pieces.map((piece) => (
        <Piece key={piece.id} piece={piece} origin={origin} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  piece: { position: 'absolute', left: 0, top: 0 },
});
