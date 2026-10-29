import { StyleSheet, View, ViewStyle } from 'react-native';
import { colors, radii, spacing } from '../theme';

type Props = {
  children: React.ReactNode;
  style?: ViewStyle;
  tone?: 'white' | 'pale';
};

export function Card({ children, style, tone = 'white' }: Props) {
  return (
    <View
      style={[
        styles.card,
        tone === 'pale' && { backgroundColor: colors.paleBlue, borderColor: colors.paleBlue },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    shadowColor: colors.textPrimary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
});
