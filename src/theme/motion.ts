import { Easing } from 'react-native';

export const motion = {
  durationPress: 90,
  durationFast: 140,
  durationBase: 220,
  // The scanner's slow sweep across the photo while Pengy takes a look. The
  // one loop in the app: it only runs while a scan is actually in flight.
  durationSweep: 1600,
  easeOut: Easing.out(Easing.cubic),
  gentleSpring: { speed: 20, bounciness: 5 },
};
