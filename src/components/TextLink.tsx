import { Pressable, StyleSheet, Text, TextStyle } from 'react-native';
import { colors, typography } from '../theme';

type Props = {
  label: string;
  onPress: () => void;
  style?: TextStyle;
};

export function TextLink({ label, onPress, style }: Props) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      style={({ pressed }) => pressed && styles.pressed}
    >
      <Text style={[styles.label, style]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  label: {
    ...typography.bodyMedium,
    color: colors.buttonBlue,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});
