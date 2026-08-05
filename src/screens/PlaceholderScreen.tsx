import { StyleSheet, Text } from 'react-native';
import { FadeInView } from '../components/FadeInView';
import { Pengy } from '../components/Pengy';
import { Screen } from '../components/Screen';
import { colors, spacing, typography } from '../theme';

type Props = {
  title: string;
  message: string;
};

export function PlaceholderScreen({ title, message }: Props) {
  return (
    <Screen>
      <FadeInView style={styles.wrap}>
        <Pengy pose="star" size={140} />
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.message}>{message}</Text>
      </FadeInView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  title: {
    ...typography.h2,
    color: colors.textPrimary,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  message: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
