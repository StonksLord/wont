import { ScrollView, StyleSheet, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '../theme';

type Props = {
  children: React.ReactNode;
  scroll?: boolean;
  style?: ViewStyle;
  // The colour behind the safe areas. 'pale' suits a tab screen that opens on
  // a pale blue hero, so the status bar area matches it. It only pads the top:
  // tab screens sit above the tab bar, which already clears the home indicator.
  tone?: 'cream' | 'pale';
};

export function Screen({ children, scroll, style, tone = 'cream' }: Props) {
  const Container = scroll ? ScrollView : View;
  const containerProps = scroll
    ? { contentContainerStyle: [styles.content, style] }
    : { style: [styles.content, style] };

  return (
    <SafeAreaView
      style={[styles.safe, tone === 'pale' && styles.safePale]}
      edges={tone === 'pale' ? ['top'] : ['top', 'bottom']}
    >
      <Container {...containerProps}>{children}</Container>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  safePale: {
    backgroundColor: colors.paleBlue,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
  },
});
