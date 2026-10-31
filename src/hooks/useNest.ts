import { useMemo } from 'react';
import { useHabits } from '../context/HabitsContext';
import { Keepsake, keepsakes, NestLevel, nestLevels, NestSnapshot } from '../data/nest';
import { placeholders } from '../data/placeholders';

export type EarnedKeepsake = Omit<Keepsake, 'isEarned'> & { earned: boolean };

export type WeekDay = {
  key: string;
  // Single-letter weekday, e.g. "M".
  label: string;
  // rest: a quiet day, which never costs anything. open: today, not started yet.
  state: 'done' | 'rest' | 'open';
  isToday: boolean;
};

type Nest = {
  pebbles: number;
  shinyPebbles: number;
  pebblesToday: number;
  level: NestLevel;
  nextLevel: NestLevel | null;
  pebblesToNext: number;
  // 0 to 1, how far along the current level the nest is.
  levelProgress: number;
  // One line about what's next, e.g. "8 more for a cozy nest".
  nextStep: string;
  streakDays: number;
  week: WeekDay[];
  keepsakes: EarnedKeepsake[];
  earnedCount: number;
};

// Everything about Pengy's nest, derived from today's habits plus the history
// placeholders. Today's pebbles are real; the rest becomes real with storage.
export function useNest(): Nest {
  const { habits } = useHabits();

  return useMemo(() => {
    const doneToday = habits.filter((habit) => habit.done);
    const shinyToday = doneToday.filter((habit) => habit.verified).length;
    const pebblesToday = doneToday.length + shinyToday;
    const pebbles = placeholders.pebblesBeforeToday + pebblesToday;
    const shinyPebbles = placeholders.shinyPebblesBeforeToday + shinyToday;

    let levelIndex = 0;
    nestLevels.forEach((candidate, index) => {
      if (pebbles >= candidate.at) levelIndex = index;
    });
    const level = nestLevels[levelIndex];
    const nextLevel = nestLevels[levelIndex + 1] ?? null;
    const pebblesToNext = nextLevel ? nextLevel.at - pebbles : 0;
    const levelProgress = nextLevel ? (pebbles - level.at) / (nextLevel.at - level.at) : 1;
    const nextStep = nextLevel
      ? `${pebblesToNext} more for a ${nextLevel.name.toLowerCase()}`
      : 'As grand as a nest can be';

    const streakDays = placeholders.streakDays;
    const snapshot: NestSnapshot = {
      pebbles,
      shinyPebbles,
      streakDays,
      everythingDoneToday: habits.length > 0 && doneToday.length === habits.length,
    };

    const today = new Date();
    const pastDays = placeholders.recentDays;
    const week: WeekDay[] = [...pastDays, doneToday.length > 0].map((wasDone, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (pastDays.length - index));
      const isToday = index === pastDays.length;
      return {
        key: date.toDateString(),
        label: date.toLocaleDateString('en-US', { weekday: 'narrow' }),
        state: wasDone ? 'done' : isToday ? 'open' : 'rest',
        isToday,
      };
    });

    const earned = keepsakes.map(({ isEarned, ...rest }) => ({
      ...rest,
      earned: isEarned(snapshot),
    }));

    return {
      pebbles,
      shinyPebbles,
      pebblesToday,
      level,
      nextLevel,
      pebblesToNext,
      levelProgress,
      nextStep,
      streakDays,
      week,
      keepsakes: earned,
      earnedCount: earned.filter((keepsake) => keepsake.earned).length,
    };
  }, [habits]);
}
