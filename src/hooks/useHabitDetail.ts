import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { Habit, useHabits } from '../context/HabitsContext';

export type HabitFact = {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
};

type HabitDetail = {
  habit: Habit | null;
  facts: HabitFact[];
};

// The rows on a habit's detail page. Facts the habit doesn't have are left out
// rather than shown as blanks.
export function useHabitDetail(habitId: string): HabitDetail {
  const { habits } = useHabits();

  return useMemo(() => {
    const habit = habits.find((h) => h.id === habitId) ?? null;
    if (!habit) return { habit: null, facts: [] };

    const candidates: (HabitFact | null)[] = [
      habit.frequency
        ? { id: 'frequency', icon: 'calendar-outline', label: 'Frequency', value: habit.frequency }
        : null,
      habit.reminderTime
        ? { id: 'reminder', icon: 'notifications-outline', label: 'Reminder', value: habit.reminderTime }
        : null,
      habit.goal ? { id: 'goal', icon: 'time-outline', label: 'Goal', value: habit.goal } : null,
      habit.category
        ? { id: 'category', icon: 'heart-outline', label: 'Category', value: habit.category }
        : null,
      {
        id: 'photo',
        icon: 'camera-outline',
        label: 'Photo check',
        value: habit.photoCheck ? 'On' : 'Off',
      },
    ];

    return { habit, facts: candidates.filter((fact): fact is HabitFact => fact !== null) };
  }, [habits, habitId]);
}
