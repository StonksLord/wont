import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, Text, View } from 'react-native';
import { BackButton } from '../components/BackButton';
import { Card } from '../components/Card';
import { FadeInView } from '../components/FadeInView';
import { PopIn } from '../components/PopIn';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScanSheet } from '../components/ScanSheet';
import { Screen } from '../components/Screen';
import { SecondaryButton } from '../components/SecondaryButton';
import { SettingsRow } from '../components/SettingsRow';
import { HabitIcon } from '../data/habitIcons';
import { useHabitCheck } from '../hooks/useHabitCheck';
import { useHabitDetail } from '../hooks/useHabitDetail';
import { MainStackParamList } from '../navigation/types';
import { colors, hexToRgba, radii, spacing, typography } from '../theme';
import { PlaceholderScreen } from './PlaceholderScreen';

type Props = NativeStackScreenProps<MainStackParamList, 'HabitDetail'>;

export function HabitDetailScreen({ navigation, route }: Props) {
  const { habit, facts } = useHabitDetail(route.params.habitId);
  const { check, scanHabit, closeScan } = useHabitCheck();

  if (!habit) {
    return (
      <PlaceholderScreen
        title="This habit isn't here anymore"
        message="Your pebbles are still safe in Pengy's nest."
        pose="face"
        onBack={() => navigation.goBack()}
      />
    );
  }

  return (
    <Screen scroll>
      <FadeInView style={styles.header}>
        <BackButton onPress={() => navigation.goBack()} />
      </FadeInView>

      <FadeInView delay={60}>
        <Card tone="pale" style={styles.hero}>
          <View style={[styles.heroIcon, { backgroundColor: hexToRgba(habit.color, 0.18) }]}>
            <HabitIcon iconKey={habit.icon} size={34} color={habit.color} />
          </View>
          <Text style={styles.name}>{habit.name}</Text>
          {habit.detail ? <Text style={styles.detail}>{habit.detail}</Text> : null}
          {habit.done ? (
            <PopIn style={styles.status}>
              <Ionicons name="checkmark-circle" size={18} color={habit.color} />
              <Text style={styles.statusText}>
                {habit.verified ? 'Done today. Pengy saw the photo.' : 'Done for today'}
              </Text>
            </PopIn>
          ) : null}
        </Card>
      </FadeInView>

      {habit.notes ? (
        <FadeInView delay={100}>
          <Text style={styles.sectionTitle}>About</Text>
          <Card>
            <Text style={styles.notes}>{habit.notes}</Text>
          </Card>
        </FadeInView>
      ) : null}

      <FadeInView delay={140}>
        <Card style={styles.factsCard}>
          {facts.map((fact, index) => (
            <SettingsRow
              key={fact.id}
              icon={fact.icon}
              label={fact.label}
              value={fact.value}
              divider={index > 0}
            />
          ))}
        </Card>
      </FadeInView>

      <FadeInView delay={180} style={styles.action}>
        {habit.done ? (
          <SecondaryButton label="Undo for today" onPress={() => check(habit.id)} />
        ) : (
          <>
            {habit.photoCheck ? (
              <Text style={styles.photoHint}>
                Pengy will check a quick photo. A pass earns a shiny pebble.
              </Text>
            ) : null}
            <PrimaryButton
              label={habit.photoCheck ? 'Take a photo' : 'Mark as done'}
              onPress={() => check(habit.id)}
            />
          </>
        )}
      </FadeInView>

      <ScanSheet habit={scanHabit} onClose={closeScan} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: spacing.sm,
    marginBottom: spacing.lg,
  },
  hero: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.xs,
  },
  heroIcon: {
    width: 72,
    height: 72,
    borderRadius: radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  name: {
    ...typography.h1,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  detail: {
    ...typography.body,
    color: colors.textSecondary,
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.card,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    marginTop: spacing.sm,
  },
  statusText: {
    ...typography.caption,
    color: colors.textPrimary,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  factsCard: {
    marginTop: spacing.lg,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  notes: {
    ...typography.body,
    color: colors.textPrimary,
  },
  action: {
    marginTop: spacing.xl,
    marginBottom: spacing.xl,
    gap: spacing.md,
  },
  photoHint: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
