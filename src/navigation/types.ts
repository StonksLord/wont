import { NavigatorScreenParams } from '@react-navigation/native';
import { HabitIconKey } from '../data/habitIcons';
import { ComingSoonKey } from '../data/comingSoon';

export type AuthStackParamList = {
  Welcome: undefined;
  Login: undefined;
  Register: undefined;
  ComingSoon: { section: ComingSoonKey };
};

// Passed back to Home after the Add form saves, so it can say "Habit added".
export type AddedHabit = {
  name: string;
  icon: HabitIconKey;
  color: string;
};

export type MainTabParamList = {
  Home: { added?: AddedHabit } | undefined;
  Today: undefined;
  Insights: undefined;
  Profile: undefined;
};

export type MainStackParamList = {
  Tabs: NavigatorScreenParams<MainTabParamList> | undefined;
  // `from: 'Home'` sends the user back to Home with a "Habit added" toast after
  // saving. Opened from anywhere else, Add just closes and returns there.
  Add: { from?: 'Home' } | undefined;
  HabitDetail: { habitId: string };
  // One shared page for every section that isn't built yet.
  ComingSoon: { section: ComingSoonKey };
};
