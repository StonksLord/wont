import { useCallback, useMemo, useState } from 'react';
import { Habit, useHabits } from '../context/HabitsContext';

export type HabitFilter = 'All' | 'To do' | 'Done';

export const habitFilters: HabitFilter[] = ['All', 'To do', 'Done'];

function matches(filter: HabitFilter, habit: Habit) {
  if (filter === 'To do') return !habit.done;
  if (filter === 'Done') return habit.done;
  return true;
}

// Which rows were on screen when a filter was picked. Rows stay put while the
// user checks them off, instead of vanishing mid-animation; the list only
// re-sorts when a filter is picked again. Habits added since then still show
// up if they match.
type Snapshot = { shown: Set<string>; known: Set<string> };

export function useHabitFilter() {
  const { habits } = useHabits();
  const [filter, setFilter] = useState<HabitFilter>('All');
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);

  const selectFilter = useCallback(
    (next: HabitFilter) => {
      setFilter(next);
      setSnapshot(
        next === 'All'
          ? null
          : {
              shown: new Set(habits.filter((h) => matches(next, h)).map((h) => h.id)),
              known: new Set(habits.map((h) => h.id)),
            }
      );
    },
    [habits]
  );

  const visible = useMemo(() => {
    if (!snapshot) return habits;
    return habits.filter(
      (h) => snapshot.shown.has(h.id) || (!snapshot.known.has(h.id) && matches(filter, h))
    );
  }, [habits, snapshot, filter]);

  const counts = useMemo<Record<HabitFilter, number>>(() => {
    const done = habits.filter((h) => h.done).length;
    return { All: habits.length, 'To do': habits.length - done, Done: done };
  }, [habits]);

  return { filter, selectFilter, visible, counts };
}
