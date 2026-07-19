import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { Card } from '../components/Card';
import { HabitRow } from '../components/HabitRow';
import { Pengy } from '../components/Pengy';
import { Screen } from '../components/Screen';
import { useHabits } from '../context/HabitsContext';
import { colors, spacing, typography } from '../theme';

export function HomeScreen() {
  const { habits, toggleHabit } = useHabits();
  const doneCount = habits.filter((h) => h.done).length;

  return (
    <Screen scroll>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Good morning, Sarah</Text>
          <Text style={styles.subtitle}>Ready for a gentle day?</Text>
        </View>
        <View style={styles.bell}>
          <Ionicons name="notifications-outline" size={20} color={colors.textPrimary} />
        </View>
      </View>

      <Card tone="pale" style={styles.progressCard}>
        <View style={styles.progressText}>
          <Text style={styles.progressLabel}>Today's progress</Text>
          <Text style={styles.progressCount}>
            {doneCount} / {habits.length} habits
          </Text>
          <Text style={styles.progressHint}>Keep it going</Text>
        </View>
        <Pengy pose="wave" size={88} />
      </Card>

      <Text style={styles.sectionTitle}>Your habits</Text>
      <Card style={styles.listCard}>
        {habits.map((habit) => (
          <HabitRow key={habit.id} habit={habit} onToggle={toggleHabit} />
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
    marginBottom: spacing.lg,
  },
  greeting: {
    ...typography.h2,
    color: colors.textPrimary,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.xs / 2,
  },
  bell: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  progressText: {
    flex: 1,
    gap: 2,
  },
  progressLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  progressCount: {
    ...typography.h2,
    color: colors.textPrimary,
  },
  progressHint: {
    ...typography.bodyMedium,
    color: colors.buttonBlue,
    marginTop: spacing.xs,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  listCard: {
    paddingVertical: spacing.sm,
    marginBottom: spacing.xl,
  },
});
