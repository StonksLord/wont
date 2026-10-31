import { Ionicons } from '@expo/vector-icons';
import { ComingSoonKey } from './comingSoon';

// Where a row goes: a built screen, or the shared ComingSoon page while the
// section is still on its way. Building a section means swapping its
// comingSoon target for a screen.
export type ProfileMenuTarget = { screen: 'Progress' } | { comingSoon: ComingSoonKey };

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
  { id: 'nest', icon: 'ellipse-outline', label: "Pengy's nest", target: { screen: 'Progress' } },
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
