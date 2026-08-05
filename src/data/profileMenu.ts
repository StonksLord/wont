import { Ionicons } from '@expo/vector-icons';
import { MainStackParamList } from '../navigation/types';

export type ProfileMenuItem = {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  // Where the row goes. Leave it off while the destination does not exist yet:
  // the row still renders, it just does nothing when tapped. Adding the screen
  // later means adding it to MainStackParamList and naming it here.
  route?: keyof MainStackParamList;
};

// The Profile settings list, in display order. This array is the whole menu:
// adding, removing, or reordering a row happens here, not in the screen.
export const profileMenu: ProfileMenuItem[] = [
  { id: 'account', icon: 'person-outline', label: 'Account' },
  // Reserved for the gamification section: rewards, milestones, anything Pengy
  // hands out for showing up.
  { id: 'progress', icon: 'sparkles-outline', label: 'Progress' },
  { id: 'privacy', icon: 'lock-closed-outline', label: 'Data & Privacy' },
  { id: 'help', icon: 'help-circle-outline', label: 'Help & Support' },
  { id: 'about', icon: 'heart-outline', label: 'About wont' },
];
