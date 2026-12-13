import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import ScalePressable from './ScalePressable';
import { colors, fonts, gradient } from '../theme';

// Primary call-to-action: ember gradient pill with an optional value on the right.
export default function GradientButton({ label, value, icon, onPress, style, disabled }) {
  return (
    <ScalePressable onPress={onPress} disabled={disabled} style={[styles.shadow, style, disabled && { opacity: 0.5 }]}>
      <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.button}>
        <View style={styles.left}>
          {icon ? <Ionicons name={icon} size={20} color="#1A0E06" /> : null}
          <Text style={styles.label}>{label}</Text>
        </View>
        {value ? (
          <View style={styles.valuePill}>
            <Text style={styles.value}>{value}</Text>
          </View>
        ) : null}
      </LinearGradient>
    </ScalePressable>
  );
}

const styles = StyleSheet.create({
  shadow: {
    borderRadius: 20,
    shadowColor: colors.primary,
    shadowOpacity: 0.45,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  button: {
    height: 58,
    borderRadius: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  left: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, justifyContent: 'center' },
  label: { fontFamily: fonts.bold, fontSize: 16, color: '#1A0E06' },
  valuePill: { backgroundColor: 'rgba(26,14,6,0.18)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  value: { fontFamily: fonts.bold, fontSize: 15, color: '#1A0E06' },
});
