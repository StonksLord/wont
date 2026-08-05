// Values the app cannot compute yet, kept in one place so no invented data
// hides inside a screen.
//
// Each entry disappears when its real source lands:
//   user        -> the signed-in account, once AuthContext talks to a backend
//   streakDays  -> derived from habit history, once completions are stored by date
//
// Nothing else in the app should hardcode a name, an email, or a streak.

export const placeholders = {
  user: {
    name: 'Sarah',
    email: 'sarah@example.com',
    memberSince: 'May 2025',
  },
  streakDays: 12,
};
