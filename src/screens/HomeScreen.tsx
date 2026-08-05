import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card } from '../components/Card';
import { FadeInView } from '../components/FadeInView';
import { HabitRow } from '../components/HabitRow';
import { IconButton } from '../components/IconButton';
import { Pengy } from '../components/Pengy';
import { ScanSheet } from '../components/ScanSheet';
import { Screen } from '../components/Screen';
import { useCurrentUser } from '../context/AuthContext';
import { Habit, useHabits } from '../context/HabitsContext';
import { MainStackParamList } from '../navigation/types';
import { colors, spacing, typography } from '../theme';

export function HomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const { habits, toggleHabit } = useHabits();
  const user = useCurrentUser();
  const [scanHabit, setScanHabit] = useState<Habit | null>(null);
  const doneCount = habits.filter((h) => h.done).length;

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
        <View>
          <Text style={styles.greeting}>Good morning, {user.name}</Text>
          <Text style={styles.subtitle}>Ready for a gentle day?</Text>
        </View>
        <View style={styles.headerActions}>
          <IconButton
            icon="add"
            tint={colors.buttonBlue}
            onPress={() => navigation.navigate('Add')}
            accessibilityLabel="Add habit"
          />
          <View style={styles.bell}>
            <Ionicons name="notifications-outline" size={20} color={colors.textPrimary} />
          </View>
        </View>
      </FadeInView>

      <FadeInView delay={60}>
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
      </FadeInView>

      <FadeInView delay={110}>
        <Text style={styles.sectionTitle}>Your habits</Text>
      </FadeInView>
      <Card style={styles.listCard}>
        {habits.map((habit, index) => (
          <HabitRow
            key={habit.id}
            habit={habit}
            onToggle={handleToggle}
            index={index}
            baseDelay={130}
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
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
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
