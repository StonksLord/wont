import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { useCurrentUser } from '../context/AuthContext';
import { useHabits } from '../context/HabitsContext';
import { placeholders } from '../data/placeholders';

export type ProfileStat = {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
};

type ProfileStats = {
  streakDays: number;
  stats: ProfileStat[];
};

// Every number on the Profile screen is derived here, so the screen stays a
// plain rendering of whatever this returns. Adding a stat means adding an entry
// to the array; making the streak real means changing one line.
export function useProfileStats(): ProfileStats {
  const { habits } = useHabits();
  const user = useCurrentUser();

  return useMemo(() => {
    const completedToday = habits.filter((habit) => habit.done).length;

    return {
      // Placeholder until completions are stored by date.
      streakDays: placeholders.streakDays,
      stats: [
        {
          id: 'completed',
          icon: 'checkmark-circle-outline',
          label: 'Completed today',
          value: String(completedToday),
        },
        {
          id: 'active',
          icon: 'list-outline',
          label: 'Active habits',
          value: String(habits.length),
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
