import { StyleSheet, Text } from 'react-native';
import { FadeInView } from '../components/FadeInView';
import { Pengy } from '../components/Pengy';
import { Screen } from '../components/Screen';
import { SecondaryButton } from '../components/SecondaryButton';
import { useAuth } from '../context/AuthContext';
import { colors, spacing, typography } from '../theme';

export function ProfileScreen() {
  const { signOut } = useAuth();

  return (
    <Screen>
      <FadeInView style={styles.wrap}>
        <Pengy pose="face" size={110} />
        <Text style={styles.title}>Profile is coming soon</Text>
        <Text style={styles.message}>
          Your stats and account details will live here. For now, you can sign out below.
        </Text>
        <SecondaryButton label="Log out" onPress={signOut} style={styles.logout} />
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
    marginBottom: spacing.md,
  },
  logout: {
    marginTop: spacing.sm,
  },
});
