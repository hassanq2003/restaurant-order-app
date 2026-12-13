import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { Image } from 'expo-image';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import {
  PlayfairDisplay_700Bold,
  PlayfairDisplay_700Bold_Italic,
  PlayfairDisplay_400Regular_Italic,
} from '@expo-google-fonts/playfair-display';
import { CartProvider } from '../context/CartContext';
import { FlyToCartProvider } from '../context/FlyToCartContext';
import AnimatedSplash from '../components/AnimatedSplash';
import { MENU } from '../data/menu';
import { colors } from '../theme';

// Keep the native splash (logo on dark) up until fonts are ready.
SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    PlayfairDisplay_700Bold,
    PlayfairDisplay_700Bold_Italic,
    PlayfairDisplay_400Regular_Italic,
  });
  const [imagesReady, setImagesReady] = useState(false);
  const [showSplash, setShowSplash] = useState(true);

  // Hand over from the native splash to the animated one as soon as fonts load.
  useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync().catch(() => {});
  }, [fontsLoaded]);

  // Warm the image cache while the splash plays, so the menu appears fully loaded.
  useEffect(() => {
    const thumbs = MENU.map((d) => d.thumb);
    const heroes = MENU.filter((d) => d.featured).map((d) => d.image);
    const giveUp = setTimeout(() => setImagesReady(true), 4000);
    Image.prefetch([...thumbs, ...heroes], 'memory-disk')
      .catch(() => {})
      .finally(() => {
        clearTimeout(giveUp);
        setImagesReady(true);
      });
    return () => clearTimeout(giveUp);
  }, []);

  if (!fontsLoaded) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.background }}>
      <CartProvider>
        <FlyToCartProvider>
          <StatusBar style="light" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="item/[id]" options={{ animation: 'fade_from_bottom' }} />
            <Stack.Screen name="checkout" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="order/[id]" options={{ animation: 'fade', gestureEnabled: false }} />
          </Stack>
          {showSplash && <AnimatedSplash ready={imagesReady} onFinish={() => setShowSplash(false)} />}
        </FlyToCartProvider>
      </CartProvider>
    </GestureHandlerRootView>
  );
}
