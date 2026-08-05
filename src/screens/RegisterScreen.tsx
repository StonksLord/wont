import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BackButton } from '../components/BackButton';
import { FadeInView } from '../components/FadeInView';
import { Pengy } from '../components/Pengy';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { TextField } from '../components/TextField';
import { TextLink } from '../components/TextLink';
import { useAuth } from '../context/AuthContext';
import { AuthStackParamList } from '../navigation/types';
import { colors, spacing, typography } from '../theme';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function RegisterScreen({ navigation }: Props) {
  const { signIn } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleCreateAccount = () => {
    if (!isValidEmail(email)) {
      setError('Please enter a valid email.');
      return;
    }
    if (!password) {
      setError('Password is required.');
      return;
    }
    setError(null);
    signIn();
  };

  return (
    <Screen scroll>
      <View style={styles.header}>
        <BackButton onPress={() => navigation.goBack()} />
      </View>

      <FadeInView>
        <View style={styles.illustrationWrap}>
          <Pengy pose="heart" size={140} />
        </View>

        <Text style={styles.title}>Let's get you started</Text>
        <Text style={styles.subtitle}>Create your account to begin your habit journey.</Text>
      </FadeInView>

      <FadeInView delay={80} style={styles.fields}>
        <TextField placeholder="Name, optional" value={name} onChangeText={setName} />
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
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </FadeInView>

      <PrimaryButton
        label="Create account"
        onPress={handleCreateAccount}
        style={styles.createButton}
      />

      <Text style={styles.terms}>
        By creating an account, you agree to Wont's Terms and Privacy Policy.
      </Text>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Already have an account? </Text>
        <TextLink label="Log in" onPress={() => navigation.navigate('Login')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: spacing.sm,
    marginBottom: spacing.md,
  },
  illustrationWrap: {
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
    paddingHorizontal: spacing.sm,
  },
  fields: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  error: {
    ...typography.caption,
    color: '#C96A5A',
  },
  createButton: {
    marginBottom: spacing.md,
  },
  terms: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.sm,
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
