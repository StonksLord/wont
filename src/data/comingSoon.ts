import { PengyPose } from '../components/Pengy';

export type ComingSoonSection = {
  title: string;
  message: string;
  pose: PengyPose;
};

// Every section that has a way in but no screen yet. They all open the same
// ComingSoon page, so nothing in the app is a dead tap. When a section is
// built, delete its entry here and give it a real route.
export const comingSoon = {
  resetPassword: {
    title: 'Password reset is coming',
    message: "Soon you'll be able to get a reset link by email.",
    pose: 'face',
  },
  socialLogin: {
    title: 'Apple and Google sign-in are coming',
    message: 'For now, you can log in with your email and password.',
    pose: 'face',
  },
  nest: {
    title: "Pengy's igloo is coming",
    message: 'Soon you can decorate it with what your habits earn.',
    pose: 'cheer',
  },
  reminders: {
    title: 'Reminders are on the way',
    message: 'Soon you can pick a time, and Pengy will send a kind nudge.',
    pose: 'wave',
  },
  calendar: {
    title: 'Your calendar is coming',
    message: "You'll see each day's small steps here, one dot at a time.",
    pose: 'star',
  },
  account: {
    title: 'Account settings are coming',
    message: 'Soon you can change your name, email, and password here.',
    pose: 'face',
  },
  privacy: {
    title: 'Data & Privacy is coming',
    message: "You'll be able to see and manage everything wont keeps about you.",
    pose: 'face',
  },
  help: {
    title: 'Help is on the way',
    message: 'Questions and answers will live here soon.',
    pose: 'heart',
  },
  about: {
    title: 'About wont',
    message: 'Gentle habits. Real progress. More about us is coming soon.',
    pose: 'heart',
  },
} satisfies Record<string, ComingSoonSection>;

export type ComingSoonKey = keyof typeof comingSoon;
