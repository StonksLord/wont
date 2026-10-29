import { ComingSoonKey } from '../data/comingSoon';

export type AuthStackParamList = {
  Welcome: undefined;
  Login: undefined;
  Register: undefined;
  ComingSoon: { section: ComingSoonKey };
};

export type MainTabParamList = {
  Home: undefined;
  Today: undefined;
  Insights: undefined;
  Profile: undefined;
};

export type MainStackParamList = {
  Tabs: undefined;
  Add: undefined;
  HabitDetail: { habitId: string };
  // Pengy's nest: pebbles, nest level, streak week, keepsakes.
  Progress: undefined;
  // One shared page for every section that isn't built yet.
  ComingSoon: { section: ComingSoonKey };
};
