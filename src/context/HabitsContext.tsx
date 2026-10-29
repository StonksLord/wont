import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { HabitIconKey } from '../data/habitIcons';
import { localToday } from '../services/dates';
import {
  createHabit,
  fetchHabitsForDay,
  removeCompletion,
  saveCompletion,
} from '../services/habitsApi';
import { useAuth } from './AuthContext';

export type Habit = {
  id: string;
  name: string;
  detail: string;
  icon: HabitIconKey;
  color: string;
  // Done on the current local day: a habit_completions row exists for today.
  done: boolean;
  // Pengy checked a photo for today's completion. Earns the shiny pebble.
  verified?: boolean;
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

type HabitsContextValue = {
  habits: Habit[];
  // True while the first load for a signed-in person is in flight. Screens
  // show calm placeholder cards instead of the empty state.
  loading: boolean;
  // A soft note when the last save didn't reach the server. The change has
  // already been undone on screen.
  syncError: string | null;
  toggleHabit: (id: string) => void;
  // Explicit form for flows that know the outcome, like the photo check.
  setHabitDone: (id: string, done: boolean, verified?: boolean) => void;
  addHabit: (input: NewHabitInput) => Promise<void>;
  reload: () => Promise<void>;
};

const HabitsContext = createContext<HabitsContextValue | undefined>(undefined);

const SAVE_FAILED = "That didn't save. Check your connection and try again.";
const LOAD_FAILED = "We couldn't load your habits just now. They're safe, so try again in a moment.";

export function HabitsProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id;

  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [day, setDay] = useState(localToday);

  // Always the latest list, so async callbacks can roll back to it.
  const habitsRef = useRef(habits);
  habitsRef.current = habits;

  const reload = useCallback(async () => {
    if (!userId) return;
    try {
      setHabits(await fetchHabitsForDay(day));
      setSyncError(null);
    } catch {
      setSyncError(LOAD_FAILED);
    }
  }, [userId, day]);

  // Load on sign-in and whenever the day changes; clear on sign-out.
  useEffect(() => {
    if (!userId) {
      setHabits([]);
      setSyncError(null);
      return;
    }
    let active = true;
    setLoading(true);
    fetchHabitsForDay(day)
      .then((next) => {
        if (active) setHabits(next);
      })
      .catch(() => {
        if (active) setSyncError(LOAD_FAILED);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [userId, day]);

  // Coming back to the app after midnight starts a fresh day.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setDay(localToday());
    });
    return () => subscription.remove();
  }, []);

  const value = useMemo<HabitsContextValue>(() => {
    // Optimistic: the check lands at once, the save follows, and a failed
    // save quietly puts the habit back the way it was.
    const setHabitDone = (id: string, done: boolean, verified = false) => {
      const habit = habitsRef.current.find((item) => item.id === id);
      if (!habit) return;
      const previous = { done: habit.done, verified: habit.verified };

      setHabits((prev) =>
        prev.map((item) => (item.id === id ? { ...item, done, verified: done && verified } : item))
      );

      const request = done
        ? saveCompletion(
            id,
            day,
            verified,
            verified ? 'photo' : habit.photoCheck ? 'photo_skipped' : 'tap'
          )
        : removeCompletion(id, day);

      request
        .then(() => setSyncError(null))
        .catch(() => {
          setHabits((prev) => prev.map((item) => (item.id === id ? { ...item, ...previous } : item)));
          setSyncError(SAVE_FAILED);
        });
    };

    return {
      habits,
      loading,
      syncError,
      setHabitDone,
      toggleHabit: (id: string) => {
        const habit = habitsRef.current.find((item) => item.id === id);
        if (habit) setHabitDone(id, !habit.done, false);
      },
      // Waits for the server so the new habit arrives with its real id.
      addHabit: async (input: NewHabitInput) => {
        try {
          const created = await createHabit(input, habitsRef.current.length);
          setHabits((prev) => [...prev, created]);
          setSyncError(null);
        } catch (error) {
          setSyncError(SAVE_FAILED);
          throw error;
        }
      },
      reload,
    };
  }, [habits, loading, syncError, day, reload]);

  return <HabitsContext.Provider value={value}>{children}</HabitsContext.Provider>;
}

export function useHabits() {
  const ctx = useContext(HabitsContext);
  if (!ctx) throw new Error('useHabits must be used within HabitsProvider');
  return ctx;
}
