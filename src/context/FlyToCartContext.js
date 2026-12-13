import { createContext, useContext, useEffect, useState } from 'react';
import { Platform, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import Animated, { Easing, interpolate, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { colors } from '../theme';

const FlyContext = createContext(null);
const FLIGHT_MS = 800;
export const TAB_BAR_HEIGHT = 66;
export const TAB_BAR_GAP = 12;

// One dish photo flying along an arc from where it was tapped into the cart tab.
function Flight({ flight, target }) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(1, { duration: FLIGHT_MS, easing: Easing.bezier(0.45, 0, 0.25, 1) });
  }, []);

  const style = useAnimatedStyle(() => {
    const t = progress.value;
    const startX = flight.x + flight.width / 2;
    const startY = flight.y + flight.height / 2;
    const x = startX + (target.x - startX) * t;
    // Lift the photo up first, then drop it into the tab: a parabolic arc.
    const y = startY + (target.y - startY) * t - Math.sin(Math.PI * t) * 180;
    return {
      opacity: interpolate(t, [0, 0.85, 1], [1, 1, 0]),
      transform: [
        { translateX: x - flight.size / 2 },
        { translateY: y - flight.size / 2 },
        { scale: interpolate(t, [0, 0.2, 1], [1, 1.2, 0.18]) },
        { rotate: `${t * 300}deg` },
      ],
    };
  });

  return (
    <Animated.View
      style={[styles.flight, { width: flight.size, height: flight.size, borderRadius: flight.size / 2 }, style]}
    >
      <Image source={{ uri: flight.uri }} style={StyleSheet.absoluteFill} contentFit="cover" />
    </Animated.View>
  );
}

export function FlyToCartProvider({ children }) {
  const [flights, setFlights] = useState([]);
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  // Centre of the cart tab (the middle of three tabs in the floating bar).
  const target = {
    x: width / 2,
    y: height - Math.max(insets.bottom, TAB_BAR_GAP) - TAB_BAR_HEIGHT / 2,
  };

  function flyToCart(uri, rect) {
    const id = Math.random().toString(36).slice(2);
    const size = Math.min(Math.max(rect.width, rect.height), 90);
    setFlights((current) => [...current, { id, uri, size, ...rect }]);
    setTimeout(() => setFlights((current) => current.filter((f) => f.id !== id)), FLIGHT_MS + 50);
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    }
  }

  // Measure a view on screen and launch a flight from it.
  function flyFromRef(ref, uri) {
    if (!ref.current) return;
    ref.current.measureInWindow((x, y, w, h) => flyToCart(uri, { x, y, width: w, height: h }));
  }

  return (
    <FlyContext.Provider value={{ flyToCart, flyFromRef }}>
      {children}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {flights.map((flight) => (
          <Flight key={flight.id} flight={flight} target={target} />
        ))}
      </View>
    </FlyContext.Provider>
  );
}

export function useFlyToCart() {
  return useContext(FlyContext);
}

const styles = StyleSheet.create({
  flight: {
    position: 'absolute',
    left: 0,
    top: 0,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: colors.gold,
    backgroundColor: colors.surface,
  },
});
