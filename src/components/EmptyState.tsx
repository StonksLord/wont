import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '../theme';
import { FadeInView } from './FadeInView';
import { Pengy, PengyPose } from './Pengy';
import { PrimaryButton } from './PrimaryButton';

type Props = {
  title: string;
  message: string;
  pose?: PengyPose;
  // Optional single action. It renders as the screen's primary button, so only
  // pass one where the screen has no other primary action.
  actionLabel?: string;
  onAction?: () => void;
};

// The gentle in-card empty state: for lists with nothing in them. Full-screen
// "not built yet" pages use PlaceholderScreen instead.
export function EmptyState({ title, message, pose, actionLabel, onAction }: Props) {
  return (
    <FadeInView style={styles.wrap}>
      {pose ? <Pengy pose={pose} size={96} /> : null}
      <View style={styles.text}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.message}>{message}</Text>
      </View>
      {actionLabel && onAction ? (
        <PrimaryButton label={actionLabel} onPress={onAction} style={styles.action} />
      ) : null}
    </FadeInView>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
    gap: spacing.sm,
  },
  text: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  title: {
    ...typography.h3,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  message: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  action: {
    alignSelf: 'stretch',
    marginTop: spacing.sm,
  },
});
