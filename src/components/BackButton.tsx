import { IconButton } from './IconButton';

type Props = {
  onPress: () => void;
};

// The house icon-circle with a back chevron, so back gets the same press feel
// as every other small icon action.
export function BackButton({ onPress }: Props) {
  return <IconButton icon="chevron-back" onPress={onPress} accessibilityLabel="Go back" />;
}
