import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BackButton } from '../components/BackButton';
import { FadeInView } from '../components/FadeInView';
import { FormError } from '../components/FormError';
import { Pengy } from '../components/Pengy';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { SecondaryButton } from '../components/SecondaryButton';
import { TextField } from '../components/TextField';
import { TextLink } from '../components/TextLink';
import { useAuth } from '../context/AuthContext';
import { AuthStackParamList } from '../navigation/types';
import { colors, spacing, typography } from '../theme';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function LoginScreen({ navigation }: Props) {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async () => {
    const trimmedEmail = email.trim();
    if (!isValidEmail(trimmedEmail)) {
      setError('Please enter a valid email.');
      return;
    }
    if (!password) {
      setError('Password is required.');
      return;
    }
    setError(null);
    setSubmitting(true);
    // On success the auth listener swaps to the signed-in tree on its own.
    const message = await signIn(trimmedEmail, password);
    setSubmitting(false);
    if (message) setError(message);
  };

  return (
    <Screen scroll>
      <View style={styles.header}>
        <BackButton onPress={() => navigation.goBack()} />
      </View>

      <FadeInView>
        <View style={styles.avatarWrap}>
          <Pengy pose="face" size={72} />
        </View>

        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>Pengy missed you.</Text>
      </FadeInView>

      <FadeInView delay={80} style={styles.socialGroup}>
        <SecondaryButton
          label="Continue with Apple"
          icon={<Ionicons name="logo-apple" size={18} color={colors.textPrimary} />}
          onPress={() => navigation.navigate('ComingSoon', { section: 'socialLogin' })}
        />
        <SecondaryButton
          label="Continue with Google"
          icon={<Ionicons name="logo-google" size={18} color={colors.textPrimary} />}
          onPress={() => navigation.navigate('ComingSoon', { section: 'socialLogin' })}
        />
      </FadeInView>

      <View style={styles.dividerRow}>
        <View style={styles.divider} />
        <Text style={styles.dividerText}>or</Text>
        <View style={styles.divider} />
      </View>

      <View style={styles.fields}>
        <TextField
          placeholder="Email address"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />
        <TextField
          placeholder="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />
        {error ? <FormError message={error} /> : null}
        <TextLink
          label="Forgot password?"
          onPress={() => navigation.navigate('ComingSoon', { section: 'resetPassword' })}
          style={styles.forgot}
        />
      </View>

      <PrimaryButton
        label={submitting ? 'Logging in' : 'Log in'}
        onPress={handleLogin}
        disabled={submitting}
        style={styles.loginButton}
      />

      <View style={styles.footer}>
        <Text style={styles.footerText}>New to Wont? </Text>
        <TextLink label="Create account" onPress={() => navigation.navigate('Register')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: spacing.sm,
    marginBottom: spacing.md,
  },
  avatarWrap: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  title: {
    ...typography.h1,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  socialGroup: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  fields: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  forgot: {
    alignSelf: 'flex-end',
  },
  loginButton: {
    marginBottom: spacing.lg,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  footerText: {
    ...typography.body,
    color: colors.textSecondary,
  },
});
