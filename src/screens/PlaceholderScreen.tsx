import { StyleSheet, Text, View } from 'react-native';
import { BackButton } from '../components/BackButton';
import { FadeInView } from '../components/FadeInView';
import { Pengy, PengyPose } from '../components/Pengy';
import { Screen } from '../components/Screen';
import { colors, spacing, typography } from '../theme';

type Props = {
  title: string;
  message: string;
  pose?: PengyPose;
  // Pushed screens pass this; tab screens have nowhere to go back to.
  onBack?: () => void;
};

export function PlaceholderScreen({ title, message, pose = 'star', onBack }: Props) {
  return (
    <Screen>
      {onBack ? (
        <View style={styles.header}>
          <BackButton onPress={onBack} />
        </View>
      ) : null}
      <FadeInView style={styles.wrap}>
        <Pengy pose={pose} size={140} />
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.message}>{message}</Text>
      </FadeInView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: spacing.sm,
  },
  wrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    // Optically centred: sit a little above the true middle.
    paddingBottom: spacing.xxl,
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
