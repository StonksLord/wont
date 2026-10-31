import { useCallback, useState } from 'react';
import { Habit, useHabits } from '../context/HabitsContext';

// The one place that decides what tapping a habit's check circle does: photo
// habits open the scanner, everything else toggles straight away. Pair it with
// <ScanSheet habit={scanHabit} onClose={closeScan} /> on the same screen.
export function useHabitCheck() {
  const { habits, toggleHabit } = useHabits();
  const [scanHabit, setScanHabit] = useState<Habit | null>(null);

  const check = useCallback(
    (id: string) => {
      const habit = habits.find((h) => h.id === id);
      if (habit && habit.photoCheck && !habit.done) {
        setScanHabit(habit);
      } else {
        toggleHabit(id);
      }
    },
    [habits, toggleHabit]
  );

  const closeScan = useCallback(() => setScanHabit(null), []);

  return { check, scanHabit, closeScan };
}
