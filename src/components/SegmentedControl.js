import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { colors, fonts, gradient } from '../theme';

const PADDING = 4;
const BORDER = 1;

// Segmented control with a gradient pill that springs to the selected option.
export default function SegmentedControl({ options, value, onChange, renderLabel }) {
  const [containerWidth, setContainerWidth] = useState(0);
  const translateX = useSharedValue(0);

  // Layout width includes the border on each side, so take that off too.
  const segmentWidth = containerWidth > 0 ? (containerWidth - PADDING * 2 - BORDER * 2) / options.length : 0;
  const index = Math.max(0, options.indexOf(value));

  useEffect(() => {
    translateX.value = withSpring(index * segmentWidth, { damping: 17, stiffness: 190 });
  }, [index, segmentWidth]);

  const pillStyle = useAnimatedStyle(() => ({
    width: segmentWidth,
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <View style={styles.container} onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}>
      {segmentWidth > 0 && (
        <Animated.View style={[styles.pill, pillStyle]}>
          <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
        </Animated.View>
      )}
      {options.map((option) => (
        <Pressable key={option} style={styles.segment} onPress={() => onChange(option)}>
          <Text style={[styles.text, value === option && styles.textActive]}>
            {renderLabel ? renderLabel(option) : option}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: PADDING,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: BORDER,
    borderColor: colors.border,
  },
  pill: {
    position: 'absolute',
    top: PADDING,
    bottom: PADDING,
    left: PADDING,
    borderRadius: 12,
    overflow: 'hidden',
  },
  segment: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  text: { fontFamily: fonts.semibold, color: colors.muted, fontSize: 14 },
  textActive: { color: '#1A0E06' },
});
