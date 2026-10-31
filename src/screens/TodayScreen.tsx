import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { FadeInView } from '../components/FadeInView';
import { FormError } from '../components/FormError';
import { HabitListPlaceholder } from '../components/HabitListPlaceholder';
import { HabitRow } from '../components/HabitRow';
import { IconButton } from '../components/IconButton';
import { Pengy } from '../components/Pengy';
import { ScanSheet } from '../components/ScanSheet';
import { Screen } from '../components/Screen';
import { useHabits } from '../context/HabitsContext';
import { useHabitCheck } from '../hooks/useHabitCheck';
import { habitFilters, useHabitFilter } from '../hooks/useHabitFilter';
import { useTodayProgress } from '../hooks/useTodayProgress';
import { MainStackParamList } from '../navigation/types';
import { colors, hexToRgba, radii, spacing, typography } from '../theme';

export function TodayScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const progress = useTodayProgress();
  const { filter, selectFilter, visible, counts } = useHabitFilter();
  const { check, scanHabit, closeScan } = useHabitCheck();
  const { loading, syncError, reload } = useHabits();

  const openAdd = () => navigation.navigate('Add');

  const renderList = () => {
    if (loading) return <HabitListPlaceholder />;
    if (progress.total === 0 && syncError) {
      return (
        <EmptyState
          pose="face"
          title="Pengy can't reach your habits"
          message={syncError}
          actionLabel="Try again"
          onAction={reload}
        />
      );
    }
    if (progress.total === 0) {
      return (
        <EmptyState
          pose="wave"
          title="No habits yet"
          message="Start with one small habit. Pengy will help you keep it gentle."
          actionLabel="Add a habit"
          onAction={openAdd}
        />
      );
    }
    if (visible.length === 0) {
      return filter === 'Done' ? (
        <EmptyState title="Nothing checked off yet" message="Small steps count. Pick any one to start." />
      ) : (
        <EmptyState title="Nothing due right now" message="You're all caught up." />
      );
    }
    return visible.map((habit, index) => (
      // Re-key by filter so switching filters gently re-staggers the list
      // in, rather than swapping instantly.
      <HabitRow
        key={`${filter}-${habit.id}`}
        habit={habit}
        onToggle={check}
        onOpen={(habitId) => navigation.navigate('HabitDetail', { habitId })}
        index={index}
      />
    ));
  };

  return (
    <Screen scroll>
      <FadeInView style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title}>Today</Text>
          <Text style={styles.subtitle}>{progress.dateLabel}</Text>
        </View>
        <View style={styles.headerActions}>
          <IconButton
            icon="calendar-outline"
            onPress={() => navigation.navigate('ComingSoon', { section: 'calendar' })}
            accessibilityLabel="Calendar"
          />
          <IconButton icon="add" tint={colors.buttonBlue} onPress={openAdd} accessibilityLabel="Add habit" />
        </View>
      </FadeInView>

      <FadeInView delay={60}>
        <Card tone="pale" style={styles.noteCard}>
          <Text style={styles.noteText}>{progress.note}</Text>
          <Pengy pose={progress.allDone ? 'heart' : 'wave'} size={64} />
        </Card>
      </FadeInView>

      <FadeInView delay={110} style={styles.filterRow}>
        {habitFilters.map((item) => {
          const active = filter === item;
          return (
            <Pressable
              key={item}
              onPress={() => selectFilter(item)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={({ pressed }) => [
                styles.chip,
                active && styles.chipActive,
                pressed && styles.chipPressed,
              ]}
            >
              <Text style={[styles.chipLabel, active && styles.chipLabelActive]}>
                {item}{' '}
                <Text style={[styles.chipCount, active && styles.chipCountActive]}>
                  {counts[item]}
                </Text>
              </Text>
            </Pressable>
          );
        })}
      </FadeInView>

      {syncError && progress.total > 0 ? (
        <View style={styles.syncNote}>
          <FormError message={syncError} />
        </View>
      ) : null}

      <Card style={styles.listCard}>{renderList()}</Card>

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
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    ...typography.h1,
    color: colors.textPrimary,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
  },
  noteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  noteText: {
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
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.buttonBlue,
    borderColor: colors.buttonBlue,
  },
  chipPressed: {
    opacity: 0.7,
  },
  chipLabel: {
    ...typography.caption,
    color: colors.textPrimary,
  },
  chipLabelActive: {
    color: colors.buttonText,
  },
  chipCount: {
    color: colors.textSecondary,
  },
  chipCountActive: {
    color: hexToRgba(colors.buttonText, 0.75),
  },
  syncNote: {
    marginBottom: spacing.sm,
  },
  listCard: {
    paddingVertical: spacing.sm,
    marginBottom: spacing.xl,
  },
});
