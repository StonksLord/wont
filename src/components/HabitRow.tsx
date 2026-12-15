import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Habit } from '../context/HabitsContext';
import { HabitIcon } from '../data/habitIcons';
import { colors, hexToRgba, radii, spacing, typography } from '../theme';
import { FadeInView } from './FadeInView';
import { HabitCheck } from './HabitCheck';

type Props = {
  habit: Habit;
  onToggle: (id: string) => void;
  // Tapping anywhere but the check circle opens the habit.
  onOpen?: (id: string) => void;
  index?: number;
  baseDelay?: number;
};

export function HabitRow({ habit, onToggle, onOpen, index = 0, baseDelay = 0 }: Props) {
  return (
    <FadeInView delay={baseDelay + Math.min(index * 40, 200)}>
      <Pressable
        onPress={onOpen ? () => onOpen(habit.id) : undefined}
        disabled={!onOpen}
        accessibilityRole="button"
        accessibilityLabel={`${habit.name}, open details`}
        style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
      >
        <View style={[styles.iconWrap, { backgroundColor: hexToRgba(habit.color, 0.16) }]}>
          <HabitIcon iconKey={habit.icon} size={20} color={habit.color} />
        </View>

        <View style={styles.textWrap}>
          <Text style={[styles.name, habit.done && styles.nameDone]} numberOfLines={1}>
            {habit.name}
          </Text>
          {habit.detail ? <Text style={styles.detail}>{habit.detail}</Text> : null}
        </View>

        <HabitCheck habit={habit} onToggle={onToggle} />
      </Pressable>
    </FadeInView>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    minHeight: 60,
  },
  rowPressed: {
    opacity: 0.7,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  textWrap: {
    flex: 1,
    marginRight: spacing.sm,
  },
  name: {
    ...typography.bodyMedium,
    color: colors.textPrimary,
  },
  nameDone: {
    color: colors.textSecondary,
  },
  detail: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
