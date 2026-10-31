import { Ionicons } from '@expo/vector-icons';

// Pengy's nest: the app's gentle reward loop. Every finished habit is a pebble,
// and a habit Pengy checks by photo earns one extra, shiny pebble. Pebbles only
// ever add up. Nothing here is taken away for a missed day.

export type NestLevel = {
  name: string;
  // Total pebbles needed to reach this level.
  at: number;
};

export const nestLevels: NestLevel[] = [
  { name: 'A few pebbles', at: 0 },
  { name: 'Little circle', at: 20 },
  { name: 'Cozy nest', at: 60 },
  { name: 'Snug nest', at: 120 },
  { name: 'Warm nest', at: 200 },
  { name: 'Pebble palace', at: 320 },
];

// What a keepsake can look at when deciding whether it has been earned.
export type NestSnapshot = {
  pebbles: number;
  shinyPebbles: number;
  streakDays: number;
  everythingDoneToday: boolean;
};

export type Keepsake = {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  note: string;
  isEarned: (snapshot: NestSnapshot) => boolean;
};

// Display order. Adding a keepsake means adding an entry here, nothing else.
export const keepsakes: Keepsake[] = [
  {
    id: 'first-pebble',
    icon: 'ellipse-outline',
    title: 'First pebble',
    note: 'Every nest starts with one.',
    isEarned: (s) => s.pebbles >= 1,
  },
  {
    id: 'shiny-find',
    icon: 'camera-outline',
    title: 'Shiny find',
    note: 'Showed Pengy a photo.',
    isEarned: (s) => s.shinyPebbles >= 1,
  },
  {
    id: 'gentle-week',
    icon: 'sunny-outline',
    title: 'A gentle week',
    note: 'Seven days of showing up.',
    isEarned: (s) => s.streakDays >= 7,
  },
  {
    id: 'full-day',
    icon: 'checkmark-done-outline',
    title: 'A full day',
    note: 'Every habit done in one day.',
    isEarned: (s) => s.everythingDoneToday,
  },
  {
    id: 'fifty-pebbles',
    icon: 'albums-outline',
    title: 'Fifty pebbles',
    note: 'A proper little pile.',
    isEarned: (s) => s.pebbles >= 50,
  },
  {
    id: 'month',
    icon: 'calendar-outline',
    title: 'A month of small steps',
    note: 'Thirty days of showing up.',
    isEarned: (s) => s.streakDays >= 30,
  },
];
