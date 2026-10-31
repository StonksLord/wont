import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { colors, hexToRgba, radii, spacing, typography } from '../theme';

type Props = {
  message: string;
};

// A soft note under a form, never a red alarm: peach tint, ink text.
export function FormError({ message }: Props) {
  return (
    <View style={styles.wrap} accessibilityRole="alert">
      <Ionicons name="information-circle-outline" size={18} color={colors.textPrimary} />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: hexToRgba(colors.peach, 0.45),
    borderRadius: radii.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  text: {
    ...typography.caption,
    color: colors.textPrimary,
    flex: 1,
  },
});
