import { StyleSheet, View } from 'react-native';
import { colors, radii, spacing } from '../theme';
import { FadeInView } from './FadeInView';

type Props = {
  rows?: number;
};

// Calm stand-in rows shaped like HabitRow, shown inside a Card while habits
// load. Still, not shimmering: the app has no loops outside the scanner.
export function HabitListPlaceholder({ rows = 3 }: Props) {
  return (
    <FadeInView>
      <View accessible accessibilityLabel="Loading your habits">
        {Array.from({ length: rows }, (_, index) => (
          <View key={index} style={styles.row}>
            <View style={styles.icon} />
            <View style={styles.text}>
              <View style={[styles.bar, styles.barWide]} />
              <View style={[styles.bar, styles.barNarrow]} />
            </View>
            <View style={styles.check} />
          </View>
        ))}
      </View>
    </FadeInView>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 60,
    paddingVertical: spacing.sm,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: radii.sm,
    backgroundColor: colors.paleBlue,
  },
  text: {
    flex: 1,
    gap: spacing.sm,
  },
  bar: {
    height: 12,
    borderRadius: radii.pill,
    backgroundColor: colors.paleBlue,
  },
  barWide: {
    width: '60%',
  },
  barNarrow: {
    width: '30%',
  },
  check: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.border,
  },
});
