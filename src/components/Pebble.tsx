import { StyleSheet, View, ViewStyle } from 'react-native';
import { colors, hexToRgba } from '../theme';

// plain: a finished habit. shiny: the bonus for a photo Pengy checked.
// empty: not yet. open: today, still waiting (a soft outline, never a gap).
export type PebbleTone = 'plain' | 'shiny' | 'empty' | 'open';

type Props = {
  size?: number;
  tone?: PebbleTone;
  // Fill for plain pebbles, usually the habit's accent.
  color?: string;
  // A few degrees of tilt so a row of pebbles reads as gathered, not printed.
  tilt?: number;
  style?: ViewStyle;
};

// One unit of progress in Pengy's nest: a small, slightly wide oval.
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
        tone === 'shiny' && styles.shiny,
        tone === 'empty' && styles.empty,
        tone === 'open' && styles.open,
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  shiny: {
    backgroundColor: colors.yellow,
  },
  empty: {
    backgroundColor: hexToRgba(colors.textSecondary, 0.16),
  },
  open: {
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.buttonBlue,
  },
});
