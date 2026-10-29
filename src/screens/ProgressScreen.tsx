import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, Text, View } from 'react-native';
import { BackButton } from '../components/BackButton';
import { Card } from '../components/Card';
import { FadeInView } from '../components/FadeInView';
import { Pebble } from '../components/Pebble';
import { PebbleRow } from '../components/PebbleRow';
import { Pengy } from '../components/Pengy';
import { Screen } from '../components/Screen';
import { useNest } from '../hooks/useNest';
import { MainStackParamList } from '../navigation/types';
import { colors, spacing, typography } from '../theme';

type Props = NativeStackScreenProps<MainStackParamList, 'Progress'>;

// How many pebbles the level meter shows; each stands for a tenth of the way.
const METER_STONES = 10;

const sectionDelay = (index: number) => Math.min(index * 50, 200);

export function ProgressScreen({ navigation }: Props) {
  const nest = useNest();
  const filledStones = Math.floor(nest.levelProgress * METER_STONES);

  return (
    <Screen scroll>
      <FadeInView style={styles.header}>
        <BackButton onPress={() => navigation.goBack()} />
      </FadeInView>

      <FadeInView delay={sectionDelay(0)}>
        <Text style={styles.title}>Pengy's nest</Text>
        <Text style={styles.subtitle}>Every habit you finish adds a pebble.</Text>
      </FadeInView>

      <FadeInView delay={sectionDelay(1)}>
        <Card tone="pale" style={styles.hero}>
          <View style={styles.heroTop}>
            <View style={styles.heroText}>
              <Text style={styles.count}>{nest.pebbles} pebbles</Text>
              <Text style={styles.level}>{nest.level.name}</Text>
            </View>
            <Pengy pose="star" size={88} />
          </View>
          <PebbleRow
            size={16}
            style={styles.meter}
            stones={Array.from({ length: METER_STONES }, (_, index) => ({
              key: `meter-${index}`,
              tone: index < filledStones ? 'plain' : 'empty',
              color: colors.buttonBlue,
            }))}
          />
          <Text style={styles.nextStep}>{nest.nextStep}</Text>
        </Card>
      </FadeInView>

      <FadeInView delay={sectionDelay(2)}>
        <Card style={styles.section}>
          <Text style={styles.cardTitle}>{nest.streakDays} day streak</Text>
          <Text style={styles.cardNote}>Rest days never take pebbles away.</Text>
          <View style={styles.week}>
            {nest.week.map((day) => (
              <View key={day.key} style={styles.day}>
                <Pebble
                  size={18}
                  tone={day.state === 'done' ? 'plain' : day.state === 'open' ? 'open' : 'empty'}
                  color={colors.buttonBlue}
                />
                <Text style={[styles.dayLabel, day.isToday && styles.dayLabelToday]}>
                  {day.label}
                </Text>
              </View>
            ))}
          </View>
        </Card>
      </FadeInView>

      <FadeInView delay={sectionDelay(3)} style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Keepsakes</Text>
        <Text style={styles.sectionCount}>
          {nest.earnedCount} of {nest.keepsakes.length}
        </Text>
      </FadeInView>
      <FadeInView delay={sectionDelay(3)}>
        <Card style={styles.listCard}>
          {nest.keepsakes.map((keepsake, index) => (
            <View
              key={keepsake.id}
              style={[
                styles.keepsake,
                index > 0 && styles.divider,
                !keepsake.earned && styles.keepsakeAhead,
              ]}
            >
              <View style={[styles.keepsakeIcon, keepsake.earned && styles.keepsakeIconEarned]}>
                <Ionicons
                  name={keepsake.icon}
                  size={18}
                  color={keepsake.earned ? colors.buttonBlue : colors.textSecondary}
                />
              </View>
              <View style={styles.keepsakeText}>
                <Text style={styles.keepsakeTitle}>{keepsake.title}</Text>
                <Text style={styles.keepsakeNote}>{keepsake.note}</Text>
              </View>
              {keepsake.earned ? (
                <Ionicons name="checkmark-circle" size={20} color={colors.buttonBlue} />
              ) : null}
            </View>
          ))}
        </Card>
      </FadeInView>

      <FadeInView delay={sectionDelay(4)}>
        <Card style={styles.howCard}>
          <View style={styles.howRow}>
            <View style={styles.howIcon}>
              <Pebble size={14} color={colors.buttonBlue} tilt={-6} />
            </View>
            <Text style={styles.howText}>One pebble for every habit you finish.</Text>
          </View>
          <View style={styles.howRow}>
            <View style={styles.howIcon}>
              <Pebble size={14} tone="shiny" tilt={5} />
            </View>
            <Text style={styles.howText}>
              One more, shiny, when Pengy checks your photo. You have {nest.shinyPebbles}.
            </Text>
          </View>
          <View style={styles.howRow}>
            <View style={styles.howIcon}>
              <Ionicons name="heart-outline" size={18} color={colors.textSecondary} />
            </View>
            <Text style={styles.howText}>Pebbles never go away. Missing a day is okay.</Text>
          </View>
        </Card>
      </FadeInView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: spacing.sm,
    marginBottom: spacing.lg,
  },
  title: {
    ...typography.h1,
    color: colors.textPrimary,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  hero: {
    marginTop: spacing.lg,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroText: {
    flex: 1,
  },
  count: {
    ...typography.h2,
    color: colors.textPrimary,
  },
  level: {
    ...typography.bodyMedium,
    color: colors.buttonBlue,
  },
  meter: {
    marginTop: spacing.md,
  },
  nextStep: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },
  section: {
    marginTop: spacing.lg,
  },
  cardTitle: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  cardNote: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  week: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  day: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  dayLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  dayLabelToday: {
    color: colors.buttonBlue,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  sectionCount: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  listCard: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  keepsake: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    minHeight: 60,
  },
  keepsakeAhead: {
    opacity: 0.5,
  },
  divider: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  keepsakeIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keepsakeIconEarned: {
    backgroundColor: colors.paleBlue,
    borderColor: colors.paleBlue,
  },
  keepsakeText: {
    flex: 1,
  },
  keepsakeTitle: {
    ...typography.bodyMedium,
    color: colors.textPrimary,
  },
  keepsakeNote: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  howCard: {
    gap: spacing.md,
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },
  howRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  howIcon: {
    width: 24,
    alignItems: 'center',
  },
  howText: {
    ...typography.body,
    color: colors.textPrimary,
    flex: 1,
  },
});
