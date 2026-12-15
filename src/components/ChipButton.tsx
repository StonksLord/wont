import { Ionicons } from '@expo/vector-icons';
import { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { colors, motion, radii, spacing, typography } from '../theme';

type Props = {
  label: string;
  onPress: () => void;
  // Trailing glyph, e.g. "add" or "chevron-forward".
  icon?: keyof typeof Ionicons.glyphMap;
  style?: ViewStyle;
  accessibilityLabel?: string;
};

// A small white pill for actions inside a card (Home's "Go" and "Add"), where
// a full-width button would be too much. Same press feel as the big buttons.
export function ChipButton({ label, onPress, icon, style, accessibilityLabel }: Props) {
  const scale = useRef(new Animated.Value(1)).current;

  const pressIn = () =>
    Animated.timing(scale, {
      toValue: 0.97,
      duration: motion.durationPress,
      easing: motion.easeOut,
      useNativeDriver: true,
    }).start();

  const pressOut = () =>
    Animated.spring(scale, {
      toValue: 1,
      ...motion.gentleSpring,
      useNativeDriver: true,
    }).start();

  return (
    <Animated.View style={[style, { transform: [{ scale }] }]}>
      <Pressable
        onPress={onPress}
        onPressIn={pressIn}
        onPressOut={pressOut}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label}
        style={({ pressed }) => [styles.chip, pressed && styles.pressed]}
      >
        <Text style={styles.label}>{label}</Text>
        {icon ? <Ionicons name={icon} size={16} color={colors.buttonBlue} /> : null}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    minHeight: 40,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    backgroundColor: colors.card,
  },
  pressed: {
    opacity: 0.7,
  },
  label: {
    ...typography.bodyMedium,
    color: colors.buttonBlue,
  },
});
