import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { comingSoon, ComingSoonKey } from '../data/comingSoon';
import { PlaceholderScreen } from './PlaceholderScreen';

type ComingSoonRoute = RouteProp<{ ComingSoon: { section: ComingSoonKey } }, 'ComingSoon'>;

// The shared page for sections that have a way in but no screen yet. It is
// registered in both the auth and main stacks; its copy lives in
// src/data/comingSoon.ts.
export function ComingSoonScreen() {
  const navigation = useNavigation();
  const { params } = useRoute<ComingSoonRoute>();
  const section = comingSoon[params.section];

  return (
    <PlaceholderScreen
      title={section.title}
      message={section.message}
      pose={section.pose}
      onBack={() => navigation.goBack()}
    />
  );
}
