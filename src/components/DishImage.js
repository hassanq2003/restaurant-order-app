import { Image } from 'expo-image';
import { colors } from '../theme';

// Cached, cross-fading photo used everywhere a dish is shown.
export default function DishImage({ uri, style, transition = 250, ...props }) {
  return (
    <Image
      source={{ uri }}
      style={[{ backgroundColor: colors.surfaceRaised }, style]}
      contentFit="cover"
      transition={transition}
      cachePolicy="memory-disk"
      recyclingKey={uri}
      {...props}
    />
  );
}
