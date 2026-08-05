import { createContext, useContext, useMemo, useState } from 'react';
import { HabitIconKey } from '../data/habitIcons';

export type Habit = {
  id: string;
  name: string;
  detail: string;
  icon: HabitIconKey;
  color: string;
  done: boolean;
  category?: string;
  frequency?: string;
  reminderTime?: string;
  goal?: string;
  notes?: string;
  photoCheck?: boolean;
};

export type NewHabitInput = {
  name: string;
  icon: HabitIconKey;
  color: string;
  category?: string;
  frequency?: string;
  reminderTime?: string;
  goal?: string;
  notes?: string;
  photoCheck?: boolean;
};

const initialHabits: Habit[] = [
  {
    id: '1',
    name: 'Morning stretch',
    detail: '5 min',
    icon: 'sun',
    color: '#5F8DDB',
    done: true,
  },
  {
    id: '2',
    name: 'Drink water',
    detail: '8 glasses',
    icon: 'water',
    color: '#5F8DDB',
    done: true,
  },
  {
    id: '3',
    name: 'Read for 10 minutes',
    detail: '',
    icon: 'book',
    color: '#5F8DDB',
    done: false,
  },
  {
    id: '4',
    name: 'No sugar',
    detail: '',
    icon: 'noSugar',
    color: '#5F8DDB',
    done: false,
  },
  {
    id: '5',
    name: 'Gratitude note',
    detail: '',
    icon: 'heart',
    color: '#5F8DDB',
    done: true,
  },
  {
    id: '6',
    name: 'Make my bed',
    detail: 'Every morning',
    icon: 'bed',
    color: '#5F8DDB',
    done: false,
    photoCheck: true,
  },
];

type HabitsContextValue = {
  habits: Habit[];
  toggleHabit: (id: string) => void;
  addHabit: (input: NewHabitInput) => void;
};

const HabitsContext = createContext<HabitsContextValue | undefined>(undefined);

function buildDetail(input: NewHabitInput) {
  return input.goal ?? input.frequency ?? '';
}

export function HabitsProvider({ children }: { children: React.ReactNode }) {
  const [habits, setHabits] = useState<Habit[]>(initialHabits);

  const value = useMemo(
    () => ({
      habits,
      toggleHabit: (id: string) =>
        setHabits((prev) =>
          prev.map((habit) => (habit.id === id ? { ...habit, done: !habit.done } : habit))
        ),
      addHabit: (input: NewHabitInput) =>
        setHabits((prev) => [
          ...prev,
          {
            id: Date.now().toString(),
            done: false,
            detail: buildDetail(input),
            ...input,
          },
        ]),
    }),
    [habits]
  );

  return <HabitsContext.Provider value={value}>{children}</HabitsContext.Provider>;
}

export function useHabits() {
  const ctx = useContext(HabitsContext);
  if (!ctx) throw new Error('useHabits must be used within HabitsProvider');
  return ctx;
}
