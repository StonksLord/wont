import { Easing } from 'react-native';

export const motion = {
  durationPress: 90,
  durationFast: 140,
  durationBase: 220,
  easeOut: Easing.out(Easing.cubic),
  gentleSpring: { speed: 20, bounciness: 5 },
};
