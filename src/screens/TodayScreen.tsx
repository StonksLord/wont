import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card } from '../components/Card';
import { FadeInView } from '../components/FadeInView';
import { HabitRow } from '../components/HabitRow';
import { IconButton } from '../components/IconButton';
import { Pengy } from '../components/Pengy';
import { ScanSheet } from '../components/ScanSheet';
import { Screen } from '../components/Screen';
import { Habit, useHabits } from '../context/HabitsContext';
import { MainStackParamList } from '../navigation/types';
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
  const navigation = useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const { habits, toggleHabit } = useHabits();
  const [filter, setFilter] = useState<Filter>('All');
  const [scanHabit, setScanHabit] = useState<Habit | null>(null);

  const visibleHabits = useMemo(() => {
    if (filter === 'To do') return habits.filter((h) => !h.done);
    if (filter === 'Done') return habits.filter((h) => h.done);
    return habits;
  }, [habits, filter]);

  const handleToggle = (id: string) => {
    const habit = habits.find((h) => h.id === id);
    if (habit && habit.photoCheck && !habit.done) {
      setScanHabit(habit);
    } else {
      toggleHabit(id);
    }
  };

  return (
    <Screen scroll>
      <FadeInView style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title}>Today</Text>
          <Text style={styles.subtitle}>{formatToday()}</Text>
        </View>
        <IconButton
          icon="add"
          tint={colors.buttonBlue}
          onPress={() => navigation.navigate('Add')}
          accessibilityLabel="Add habit"
        />
      </FadeInView>

      <FadeInView delay={60}>
        <Card tone="pale" style={styles.motivationCard}>
          <Text style={styles.motivationText}>Small steps, big difference.</Text>
          <Pengy pose="wave" size={64} />
        </Card>
      </FadeInView>

      <FadeInView delay={110} style={styles.filterRow}>
        {filters.map((item) => (
          <Pressable
            key={item}
            onPress={() => setFilter(item)}
            style={({ pressed }) => [
              styles.chip,
              filter === item && styles.chipActive,
              pressed && styles.chipPressed,
            ]}
          >
            <Text style={[styles.chipLabel, filter === item && styles.chipLabelActive]}>
              {item}
            </Text>
          </Pressable>
        ))}
      </FadeInView>

      <Card style={styles.listCard}>
        {visibleHabits.map((habit, index) => (
          // Re-key by filter so switching filters gently re-staggers the list
          // in, rather than swapping instantly.
          <HabitRow
            key={`${filter}-${habit.id}`}
            habit={habit}
            onToggle={handleToggle}
            index={index}
          />
        ))}
      </Card>

      <ScanSheet habit={scanHabit} onClose={() => setScanHabit(null)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  headerText: {
    flex: 1,
  },
  title: {
    ...typography.h1,
    color: colors.textPrimary,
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
  chipPressed: {
    opacity: 0.7,
  },
  chipLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  chipLabelActive: {
    color: colors.buttonText,
  },
  listCard: {
    paddingVertical: spacing.sm,
    marginBottom: spacing.xl,
  },
});
