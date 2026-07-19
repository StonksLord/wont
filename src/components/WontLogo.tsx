import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';

type Props = {
  size?: number;
};

export function WontLogo({ size = 32 }: Props) {
  const ringSize = size * 0.78;

  return (
    <View style={styles.row}>
      <Text style={[styles.letter, { fontSize: size, color: colors.textPrimary }]}>w</Text>
      <View
        style={[
          styles.ring,
          {
            width: ringSize,
            height: ringSize,
            borderRadius: ringSize / 2,
            borderWidth: ringSize * 0.16,
            marginHorizontal: size * 0.04,
          },
        ]}
      >
        <Text style={[styles.check, { fontSize: ringSize * 0.55 }]}>{'✓'}</Text>
      </View>
      <Text style={[styles.letter, { fontSize: size, color: colors.textPrimary }]}>nt</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  letter: {
    fontFamily: fonts.extraBold,
  },
  ring: {
    borderColor: colors.softBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  check: {
    color: colors.yellow,
    fontFamily: fonts.extraBold,
  },
});
