import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { StyleSheet, Text, View } from 'react-native';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { FadeInView } from '../components/FadeInView';
import { FormError } from '../components/FormError';
import { HabitListPlaceholder } from '../components/HabitListPlaceholder';
import { HabitRow } from '../components/HabitRow';
import { IconButton } from '../components/IconButton';
import { NestCard } from '../components/NestCard';
import { PebbleRow } from '../components/PebbleRow';
import { Pengy } from '../components/Pengy';
import { ScanSheet } from '../components/ScanSheet';
import { Screen } from '../components/Screen';
import { useHabits } from '../context/HabitsContext';
import { useHabitCheck } from '../hooks/useHabitCheck';
import { useTodayProgress } from '../hooks/useTodayProgress';
import { MainStackParamList } from '../navigation/types';
import { colors, spacing, typography } from '../theme';

export function HomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const { habits, loading, syncError, reload } = useHabits();
  const progress = useTodayProgress();
  const { check, scanHabit, closeScan } = useHabitCheck();

  const openAdd = () => navigation.navigate('Add');
  const openHabit = (habitId: string) => navigation.navigate('HabitDetail', { habitId });

  return (
    <Screen scroll>
      <FadeInView style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.greeting}>{progress.greeting}</Text>
          <Text style={styles.subtitle}>Ready for a gentle day?</Text>
        </View>
        <View style={styles.headerActions}>
          <IconButton
            icon="add"
            tint={colors.buttonBlue}
            onPress={openAdd}
            accessibilityLabel="Add habit"
          />
          <IconButton
            icon="notifications-outline"
            onPress={() => navigation.navigate('ComingSoon', { section: 'reminders' })}
            accessibilityLabel="Reminders"
          />
        </View>
      </FadeInView>

      {loading ? (
        <Card style={styles.listCard}>
          <HabitListPlaceholder />
        </Card>
      ) : progress.total === 0 ? (
        <FadeInView delay={60}>
          <Card>
            {syncError ? (
              <EmptyState
                pose="face"
                title="Pengy can't reach your habits"
                message={syncError}
                actionLabel="Try again"
                onAction={reload}
              />
            ) : (
              <EmptyState
                pose="wave"
                title="No habits yet"
                message="Start with one small habit. Pengy will help you keep it gentle."
                actionLabel="Add a habit"
                onAction={openAdd}
              />
            )}
          </Card>
        </FadeInView>
      ) : (
        <>
          <FadeInView delay={60}>
            <Card tone="pale">
              <View style={styles.progressTop}>
                <View style={styles.progressText}>
                  <Text style={styles.progressLabel}>Today's progress</Text>
                  <Text style={styles.progressCount}>
                    {progress.doneCount} / {progress.total} habits
                  </Text>
                </View>
                <Pengy pose={progress.allDone ? 'star' : 'wave'} size={80} />
              </View>
              <PebbleRow
                style={styles.path}
                stones={progress.path.map((stone) => ({
                  key: stone.id,
                  tone: stone.done ? 'plain' : 'empty',
                  color: stone.color,
                }))}
              />
              <Text style={styles.progressHint}>{progress.hint}</Text>
            </Card>
          </FadeInView>

          <FadeInView delay={90} style={styles.nest}>
            <NestCard onPress={() => navigation.navigate('Progress')} />
          </FadeInView>

          <FadeInView delay={110}>
            <Text style={styles.sectionTitle}>Your habits</Text>
          </FadeInView>
          {syncError ? (
            <View style={styles.syncNote}>
              <FormError message={syncError} />
            </View>
          ) : null}
          <Card style={styles.listCard}>
            {habits.map((habit, index) => (
              <HabitRow
                key={habit.id}
                habit={habit}
                onToggle={check}
                onOpen={openHabit}
                index={index}
                baseDelay={130}
              />
            ))}
          </Card>
        </>
      )}

      <ScanSheet habit={scanHabit} onClose={closeScan} />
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
  headerText: {
    flex: 1,
    marginRight: spacing.sm,
  },
  greeting: {
    ...typography.h2,
    color: colors.textPrimary,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  progressTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressText: {
    flex: 1,
  },
  progressLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  progressCount: {
    ...typography.h2,
    color: colors.textPrimary,
  },
  path: {
    marginTop: spacing.sm,
  },
  progressHint: {
    ...typography.bodyMedium,
    color: colors.buttonBlue,
    marginTop: spacing.md,
  },
  nest: {
    marginTop: spacing.md,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  syncNote: {
    marginBottom: spacing.sm,
  },
  listCard: {
    paddingVertical: spacing.sm,
    marginBottom: spacing.xl,
  },
});
