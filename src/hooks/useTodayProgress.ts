import { useMemo } from 'react';
import { useCurrentUser } from '../context/AuthContext';
import { useHabits } from '../context/HabitsContext';

type TodayProgress = {
  greeting: string;
  // The same greeting in two parts, for layouts that set the name on its own
  // line: "Good morning" and "Sarah" (name is empty when we don't know it).
  salutation: string;
  name: string;
  dateLabel: string;
  doneCount: number;
  total: number;
  allDone: boolean;
  // Share of today's habits done, 0 to 1, and the same as a whole percent.
  ratio: number;
  percent: number;
  // Short line under the count on Home's progress card.
  hint: string;
  // The line on Today's pale card.
  note: string;
};

function greetingFor(hour: number) {
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function useTodayProgress(): TodayProgress {
  const { habits } = useHabits();
  const user = useCurrentUser();

  return useMemo(() => {
    const now = new Date();
    const total = habits.length;
    const doneCount = habits.filter((habit) => habit.done).length;
    const remaining = total - doneCount;
    const allDone = total > 0 && remaining === 0;
    const ratio = total > 0 ? doneCount / total : 0;

    let hint = 'Keep it going';
    if (total === 0) hint = 'Start with one small habit.';
    else if (allDone) hint = 'All done. Rest is part of progress.';
    else if (doneCount === 0) hint = "Let's start small today.";
    else if (remaining === 1) hint = 'One more, if you feel like it.';

    const month = now.toLocaleDateString('en-US', { month: 'long' });
    const weekday = now.toLocaleDateString('en-US', { weekday: 'long' });

    return {
      salutation: greetingFor(now.getHours()),
      name: user.name,
      greeting: user.name
        ? `${greetingFor(now.getHours())}, ${user.name}`
        : greetingFor(now.getHours()),
      dateLabel: `${month} ${now.getDate()}, ${weekday}`,
      doneCount,
      total,
      allDone,
      ratio,
      percent: Math.round(ratio * 100),
      hint,
      note: allDone ? "That's everything. Pengy is proud of you." : 'Small steps, big difference.',
    };
  }, [habits, user.name]);
}
