import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card } from '../components/Card';
import { HabitRow } from '../components/HabitRow';
import { Pengy } from '../components/Pengy';
import { Screen } from '../components/Screen';
import { useHabits } from '../context/HabitsContext';
import { colors, radii, spacing, typography } from '../theme';

type Filter = 'All' | 'To do' | 'Done';

const filters: Filter[] = ['All', 'To do', 'Done'];

function formatToday() {
  const today = new Date();
  const month = today.toLocaleDateString('en-US', { month: 'long' });
  const day = today.getDate();
  const weekday = today.toLocaleDateString('en-US', { weekday: 'long' });
  return `${month} ${day}, ${weekday}`;
}

export function TodayScreen() {
  const { habits, toggleHabit } = useHabits();
  const [filter, setFilter] = useState<Filter>('All');

  const visibleHabits = useMemo(() => {
    if (filter === 'To do') return habits.filter((h) => !h.done);
    if (filter === 'Done') return habits.filter((h) => h.done);
    return habits;
  }, [habits, filter]);

  return (
    <Screen scroll>
      <Text style={styles.title}>Today</Text>
      <Text style={styles.subtitle}>{formatToday()}</Text>

      <Card tone="pale" style={styles.motivationCard}>
        <Text style={styles.motivationText}>Small steps, big difference.</Text>
        <Pengy pose="wave" size={64} />
      </Card>

      <View style={styles.filterRow}>
        {filters.map((item) => (
          <Pressable
            key={item}
            onPress={() => setFilter(item)}
            style={[styles.chip, filter === item && styles.chipActive]}
          >
            <Text style={[styles.chipLabel, filter === item && styles.chipLabelActive]}>
              {item}
            </Text>
          </Pressable>
        ))}
      </View>

      <Card style={styles.listCard}>
        {visibleHabits.map((habit) => (
          <HabitRow key={habit.id} habit={habit} onToggle={toggleHabit} />
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    ...typography.h1,
    color: colors.textPrimary,
    marginTop: spacing.sm,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
  },
  motivationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  motivationText: {
    ...typography.h3,
    color: colors.textPrimary,
    flex: 1,
    paddingRight: spacing.sm,
  },
  filterRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radii.pill,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.buttonBlue,
    borderColor: colors.buttonBlue,
  },
  chipLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  chipLabelActive: {
    color: '#FFFFFF',
  },
  listCard: {
    paddingVertical: spacing.sm,
    marginBottom: spacing.xl,
  },
});
