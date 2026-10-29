// Values the app cannot compute yet, kept in one place so no invented data
// hides inside a screen.
//
// Each entry disappears when its real source lands. Completions are now stored
// by date in habit_completions (supabase/migrations), so all of these can be
// derived from it once the nest and streak rules are designed:
//   streakDays            -> consecutive days with a completion (rest_days don't break it)
//   pebblesBeforeToday    -> count of completions before today; today's pebbles are already real
//   shinyPebblesBeforeToday -> count of verified completions before today
//   recentDays            -> the six days before today. true means at least one
//                            habit was done that day.
//
// Nothing else in the app should hardcode a name, an email, a streak, or a count.

export const placeholders = {
  streakDays: 12,
  pebblesBeforeToday: 41,
  shinyPebblesBeforeToday: 3,
  recentDays: [true, true, true, true, true, true],
};
