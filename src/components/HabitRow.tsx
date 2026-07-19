import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Habit } from '../context/HabitsContext';
import { HabitIcon } from '../data/habitIcons';
import { colors, hexToRgba, radii, spacing, typography } from '../theme';

type Props = {
  habit: Habit;
  onToggle: (id: string) => void;
};

export function HabitRow({ habit, onToggle }: Props) {
  return (
    <View style={styles.row}>
      <View style={[styles.iconWrap, { backgroundColor: hexToRgba(habit.color, 0.16) }]}>
        <HabitIcon iconKey={habit.icon} size={20} color={habit.color} />
      </View>
      <View style={styles.textWrap}>
        <Text style={styles.name}>{habit.name}</Text>
        {habit.detail ? <Text style={styles.detail}>{habit.detail}</Text> : null}
      </View>
      <Pressable
        onPress={() => onToggle(habit.id)}
        hitSlop={8}
        style={[
          styles.check,
          habit.done && { backgroundColor: habit.color, borderColor: habit.color },
        ]}
      >
        {habit.done ? <Ionicons name="checkmark" size={16} color="#FFFFFF" /> : null}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm + 2,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: radii.sm,
    backgroundColor: colors.paleBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  textWrap: {
    flex: 1,
  },
  name: {
    ...typography.bodyMedium,
    color: colors.textPrimary,
  },
  detail: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  check: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
