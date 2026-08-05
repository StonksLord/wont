import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, Text, View } from 'react-native';
import { FadeInView } from '../components/FadeInView';
import { Pengy } from '../components/Pengy';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { TextLink } from '../components/TextLink';
import { WontLogo } from '../components/WontLogo';
import { colors, spacing, typography } from '../theme';
import { AuthStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Welcome'>;

export function WelcomeScreen({ navigation }: Props) {
  return (
    <Screen>
      <View style={styles.top}>
        <WontLogo size={30} />
      </View>

      <View style={styles.middle}>
        <FadeInView>
          <Pengy pose="wave" size={200} />
        </FadeInView>
      </View>

      <FadeInView delay={60} style={styles.textBlock}>
        <Text style={styles.title}>Gentle habits.{'\n'}Real progress.</Text>
        <Text style={styles.body}>Build routines with Pengy, one small step at a time.</Text>
      </FadeInView>

      <FadeInView delay={120} style={styles.actions}>
        <PrimaryButton label="Get Started" onPress={() => navigation.navigate('Register')} />
        <TextLink
          label="I already have an account"
          onPress={() => navigation.navigate('Login')}
          style={styles.link}
        />
      </FadeInView>

      <View style={styles.dots}>
        <View style={[styles.dot, styles.dotActive]} />
        <View style={styles.dot} />
        <View style={styles.dot} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: {
    alignItems: 'center',
    paddingTop: spacing.lg,
  },
  middle: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textBlock: {
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  title: {
    ...typography.h1,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  body: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: spacing.md,
  },
  actions: {
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  link: {
    marginTop: spacing.xs,
  },
  dots: {
    flexDirection: 'row',
    alignSelf: 'center',
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.border,
  },
  dotActive: {
    backgroundColor: colors.buttonBlue,
    width: 18,
  },
});
