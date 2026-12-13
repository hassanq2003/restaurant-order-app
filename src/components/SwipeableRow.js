import { StyleSheet, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import { scheduleOnRN } from 'react-native-worklets';
import Animated, { Extrapolation, interpolate, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { colors } from '../theme';

const DELETE_AT = -110;

// Swipe left to reveal a delete action; swipe far enough and the row flies away.
export default function SwipeableRow({ children, onDelete }) {
  const translateX = useSharedValue(0);

  const pan = usePanGesture({
    activeOffsetX: [-12, 12],
    failOffsetY: [-10, 10],
    onUpdate: (e) => {
      translateX.value = Math.min(0, e.translationX);
    },
    onDeactivate: () => {
      if (translateX.value < DELETE_AT) {
        translateX.value = withTiming(-600, { duration: 220 });
        scheduleOnRN(onDelete);
      } else {
        translateX.value = withSpring(0, { damping: 16, stiffness: 200 });
      }
    },
  });

  const rowStyle = useAnimatedStyle(() => ({ transform: [{ translateX: translateX.value }] }));
  const actionStyle = useAnimatedStyle(() => {
    const progress = interpolate(translateX.value, [0, DELETE_AT], [0, 1], Extrapolation.CLAMP);
    return {
      opacity: progress,
      transform: [{ scale: 0.6 + progress * 0.5 }, { rotate: `${(1 - progress) * -30}deg` }],
    };
  });

  return (
    <View>
      <View style={styles.action}>
        <Animated.View style={actionStyle}>
          <Ionicons name="trash" size={24} color="#fff" />
        </Animated.View>
      </View>
      <GestureDetector gesture={pan}>
        <Animated.View style={rowStyle}>{children}</Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  action: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 22,
    backgroundColor: colors.danger,
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingRight: 28,
  },
});
