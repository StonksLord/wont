import { StyleSheet, View, ViewStyle } from 'react-native';
import { colors, hexToRgba } from '../theme';

// plain: a finished habit. empty: not yet.
export type PebbleTone = 'plain' | 'empty';

type Props = {
  size?: number;
  tone?: PebbleTone;
  // Fill for plain pebbles, usually the habit's accent.
  color?: string;
  // A few degrees of tilt so a row of pebbles reads as gathered, not printed.
  tilt?: number;
  style?: ViewStyle;
};

// One dot of progress: a small, slightly wide oval.
export function Pebble({ size = 12, tone = 'plain', color = colors.softBlue, tilt = 0, style }: Props) {
  return (
    <View
      style={[
        {
          width: Math.round(size * 1.3),
          height: size,
          borderRadius: size / 2,
          transform: [{ rotate: `${tilt}deg` }],
        },
        tone === 'plain' && { backgroundColor: color },
        tone === 'empty' && styles.empty,
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  empty: {
    backgroundColor: hexToRgba(colors.textSecondary, 0.16),
  },
});
