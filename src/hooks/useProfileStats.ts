import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { useCurrentUser } from '../context/AuthContext';
import { useHabits } from '../context/HabitsContext';

export type ProfileStat = {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
};

type ProfileStats = {
  // The pale card: today's progress in one line, plus a kind note.
  todayTitle: string;
  todayNote: string;
  allDone: boolean;
  stats: ProfileStat[];
};

// Every number on the Profile screen is derived here, so the screen stays a
// plain rendering of whatever this returns. Adding a stat means adding an entry
// to the array.
export function useProfileStats(): ProfileStats {
  const { habits } = useHabits();
  const user = useCurrentUser();

  return useMemo(() => {
    const total = habits.length;
    const doneCount = habits.filter((habit) => habit.done).length;
    const allDone = total > 0 && doneCount === total;

    let todayNote = 'Small steps still count.';
    if (total === 0) todayNote = 'Add a small habit when you feel ready.';
    else if (allDone) todayNote = 'All done. Rest is part of progress.';

    return {
      todayTitle: total === 0 ? 'A fresh start' : `${doneCount} of ${total} done today`,
      todayNote,
      allDone,
      stats: [
        {
          id: 'active',
          icon: 'list-outline',
          label: 'Active habits',
          value: String(total),
        },
        {
          id: 'member',
          icon: 'calendar-outline',
          label: 'Member since',
          value: user.memberSince,
        },
      ],
    };
  }, [habits, user.memberSince]);
}
