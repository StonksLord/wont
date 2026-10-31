import { Ionicons } from '@expo/vector-icons';
import { ComingSoonKey } from './comingSoon';

// Where a row goes: for now, the shared ComingSoon page while the section is
// still on its way. When a section is built, add a { screen } variant here
// and swap its target.
export type ProfileMenuTarget = { comingSoon: ComingSoonKey };

export type ProfileMenuItem = {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  target: ProfileMenuTarget;
};

// The Profile settings list, in display order. This array is the whole menu:
// adding, removing, or reordering a row happens here, not in the screen.
export const profileMenu: ProfileMenuItem[] = [
  { id: 'account', icon: 'person-outline', label: 'Account', target: { comingSoon: 'account' } },
  {
    id: 'reminders',
    icon: 'notifications-outline',
    label: 'Reminders',
    target: { comingSoon: 'reminders' },
  },
  {
    id: 'privacy',
    icon: 'lock-closed-outline',
    label: 'Data & Privacy',
    target: { comingSoon: 'privacy' },
  },
  { id: 'help', icon: 'help-circle-outline', label: 'Help & Support', target: { comingSoon: 'help' } },
  { id: 'about', icon: 'heart-outline', label: 'About wont', target: { comingSoon: 'about' } },
];
