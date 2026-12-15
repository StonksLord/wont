import { useCallback } from 'react';
import { Habit } from '../context/HabitsContext';
import { placeholderCurrency } from '../data/placeholders';

// What completing a habit earns. Every habit is worth the same placeholder
// amount for now; when the currency is real, the amount comes from here and
// screens don't change.
export function useHabitReward() {
  const rewardFor = useCallback((_habit: Habit) => placeholderCurrency.rewardPerHabit, []);

  return {
    currencyName: placeholderCurrency.name,
    currencyIcon: placeholderCurrency.icon,
    rewardFor,
  };
}
