import { StyleSheet, View, ViewStyle } from 'react-native';
import { spacing } from '../theme';
import { Pebble, PebbleTone } from './Pebble';
import { PopIn } from './PopIn';

export type Stone = {
  key: string;
  tone: PebbleTone;
  color?: string;
};

type Props = {
  stones: Stone[];
  size?: number;
  style?: ViewStyle;
};

// Repeating tilts so neighbouring pebbles never sit perfectly in line.
const tilts = [-8, 5, -3, 7, -6, 3];

// A gathered row of pebbles. A pebble that fills in settles into place with a
// PopIn; re-keying by tone is what remounts it.
export function PebbleRow({ stones, size = 14, style }: Props) {
  return (
    <View style={[styles.row, style]}>
      {stones.map((stone, index) => {
        const pebble = (
          <Pebble size={size} tone={stone.tone} color={stone.color} tilt={tilts[index % tilts.length]} />
        );
        const key = `${stone.key}-${stone.tone}`;
        return stone.tone === 'empty' ? (
          <View key={key}>{pebble}</View>
        ) : (
          <PopIn key={key}>{pebble}</PopIn>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
  },
});
