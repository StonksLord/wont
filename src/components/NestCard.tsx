import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNest } from '../hooks/useNest';
import { colors, spacing, typography } from '../theme';
import { Card } from './Card';
import { Pebble } from './Pebble';

type Props = {
  onPress: () => void;
};

// The doorway to Pengy's nest: a small pile of pebbles, the running count, and
// how close the next nest is. Lives under Home's progress card.
export function NestCard({ onPress }: Props) {
  const { pebbles, shinyPebbles, nextStep } = useNest();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Pengy's nest, ${pebbles} pebbles. ${nextStep}.`}
      style={({ pressed }) => pressed && styles.pressed}
    >
      <Card style={styles.card}>
        <View style={styles.pile}>
          <Pebble size={12} color={colors.softBlue} tilt={-12} style={styles.stoneLeft} />
          <Pebble size={14} color={colors.buttonBlue} tilt={8} style={styles.stoneRight} />
          <Pebble
            size={10}
            tone={shinyPebbles > 0 ? 'shiny' : 'plain'}
            tilt={-4}
            style={styles.stoneTop}
          />
        </View>
        <View style={styles.text}>
          <Text style={styles.title}>Pengy's nest</Text>
          <Text style={styles.detail}>
            {pebbles} pebbles. {nextStep}.
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.7,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  pile: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.paleBlue,
  },
  stoneLeft: {
    position: 'absolute',
    left: 7,
    top: 22,
  },
  stoneRight: {
    position: 'absolute',
    left: 19,
    top: 19,
  },
  stoneTop: {
    position: 'absolute',
    left: 15,
    top: 10,
  },
  text: {
    flex: 1,
  },
  title: {
    ...typography.bodyMedium,
    color: colors.textPrimary,
  },
  detail: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
