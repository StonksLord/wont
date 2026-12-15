import { MaterialCommunityIcons } from '@expo/vector-icons';

// Values that aren't decided or wired up yet, kept in one list so nothing
// half-real hides inside a screen. Replace each one when it becomes real.

// The reward for completing a habit. The name is undecided (fish or eggs), and
// nothing is stored or earned yet: screens only show what a habit would give.
export const placeholderCurrency: {
  name: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  rewardPerHabit: number;
} = {
  name: 'fish',
  icon: 'fish',
  rewardPerHabit: 10,
};
