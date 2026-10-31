import type { Habit, NewHabitInput } from '../context/HabitsContext';
import { HabitIconKey } from '../data/habitIcons';
import { frequencyKindByLabel, frequencyLabelByKind } from '../data/habitOptions';
import { CompletionSource, HabitCompletionRow, HabitRow } from '../types/database';
import { dbTimeToDisplay, displayTimeToDb } from './dates';
import { supabase } from './supabase';

// The one place that turns database rows into the app's Habit shape and back.
// Screens and contexts never touch column names.

function buildDetail(goal?: string | null, frequency?: string) {
  return goal ?? frequency ?? '';
}

function rowToHabit(row: HabitRow, completion?: HabitCompletionRow): Habit {
  const frequency = frequencyLabelByKind[row.frequency_kind];
  return {
    id: row.id,
    name: row.name,
    detail: buildDetail(row.goal, frequency),
    icon: row.icon as HabitIconKey,
    color: row.color,
    done: completion !== undefined,
    verified: completion?.verified ?? false,
    category: row.category ?? undefined,
    frequency,
    reminderTime: row.reminder_time ? dbTimeToDisplay(row.reminder_time) : undefined,
    goal: row.goal ?? undefined,
    notes: row.notes ?? undefined,
    photoCheck: row.photo_check,
  };
}

// Active habits, each marked done or not for the given local day.
export async function fetchHabitsForDay(localDate: string): Promise<Habit[]> {
  const [habitsResult, completionsResult] = await Promise.all([
    supabase
      .from('habits')
      .select('*')
      .is('archived_at', null)
      .order('sort_order')
      .order('created_at'),
    supabase.from('habit_completions').select('*').eq('local_date', localDate),
  ]);
  if (habitsResult.error) throw habitsResult.error;
  if (completionsResult.error) throw completionsResult.error;

  const completionByHabit = new Map(completionsResult.data.map((row) => [row.habit_id, row]));
  return habitsResult.data.map((row) => rowToHabit(row, completionByHabit.get(row.id)));
}

export async function createHabit(input: NewHabitInput, sortOrder: number): Promise<Habit> {
  const { data, error } = await supabase
    .from('habits')
    .insert({
      name: input.name,
      icon: input.icon,
      color: input.color,
      category: input.category ?? null,
      goal: input.goal ?? null,
      notes: input.notes ?? null,
      frequency_kind: (input.frequency && frequencyKindByLabel[input.frequency]) || 'daily',
      reminder_time: input.reminderTime ? displayTimeToDb(input.reminderTime) : null,
      photo_check: input.photoCheck ?? false,
      sort_order: sortOrder,
    })
    .select()
    .single();
  if (error) throw error;
  return rowToHabit(data);
}

export async function archiveHabit(habitId: string): Promise<void> {
  const { error } = await supabase
    .from('habits')
    .update({ archived_at: new Date().toISOString() })
    .eq('id', habitId);
  if (error) throw error;
}

export async function saveCompletion(
  habitId: string,
  localDate: string,
  verified: boolean,
  source: CompletionSource
): Promise<void> {
  const { error } = await supabase
    .from('habit_completions')
    .upsert(
      { habit_id: habitId, local_date: localDate, verified, source },
      { onConflict: 'habit_id,local_date' }
    );
  if (error) throw error;
}

export async function removeCompletion(habitId: string, localDate: string): Promise<void> {
  const { error } = await supabase
    .from('habit_completions')
    .delete()
    .eq('habit_id', habitId)
    .eq('local_date', localDate);
  if (error) throw error;
}
