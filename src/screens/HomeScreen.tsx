import { MaterialTopTabNavigationProp } from '@react-navigation/material-top-tabs';
import { CompositeNavigationProp, RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { Avatar } from '../components/Avatar';
import { Card } from '../components/Card';
import { ChipButton } from '../components/ChipButton';
import { EmptyState } from '../components/EmptyState';
import { FadeInView } from '../components/FadeInView';
import { FormError } from '../components/FormError';
import { HabitListPlaceholder } from '../components/HabitListPlaceholder';
import { HabitTimelineRow } from '../components/HabitTimelineRow';
import { IconButton } from '../components/IconButton';
import { Pengy } from '../components/Pengy';
import { ProgressBar } from '../components/ProgressBar';
import { ScanSheet } from '../components/ScanSheet';
import { Screen } from '../components/Screen';
import { Toast } from '../components/Toast';
import { useCurrentUser } from '../context/AuthContext';
import { useHabits } from '../context/HabitsContext';
import { HabitIcon } from '../data/habitIcons';
import { basketSvg, iglooBricksSvg } from '../data/illustrations';
import { useHabitCheck } from '../hooks/useHabitCheck';
import { useHabitReward } from '../hooks/useHabitReward';
import { useTodayProgress } from '../hooks/useTodayProgress';
import { AddedHabit, MainStackParamList, MainTabParamList } from '../navigation/types';
import { colors, radii, spacing, typography } from '../theme';

type HomeNavigation = CompositeNavigationProp<
  MaterialTopTabNavigationProp<MainTabParamList, 'Home'>,
  NativeStackNavigationProp<MainStackParamList>
>;

// A note to show, keyed so adding two habits in a row shows the toast twice.
type AddedNote = AddedHabit & { key: number };

// Sizes for the hero scene and the decorate card art, from the Figma Home frame
// (79:3739), scaled to fit beside the text column.
const HERO_PENGY_SIZE = 150;
const BASKET_WIDTH = 88;
const BASKET_HEIGHT = 81;
const IGLOO_WIDTH = 90;
const IGLOO_HEIGHT = 110;
const CARD_PENGY_SIZE = 76;

export function HomeScreen() {
  const navigation = useNavigation<HomeNavigation>();
  const route = useRoute<RouteProp<MainTabParamList, 'Home'>>();
  const user = useCurrentUser();
  const { habits, loading, syncError, reload } = useHabits();
  const progress = useTodayProgress();
  const { check, scanHabit, closeScan } = useHabitCheck();
  const { currencyName, currencyIcon, rewardFor } = useHabitReward();
  const [addedNote, setAddedNote] = useState<AddedNote | null>(null);

  // Add hands back the new habit; turn it into a toast and clear the param so
  // it doesn't show again when the screen re-renders.
  const added = route.params?.added;
  useEffect(() => {
    if (!added) return;
    setAddedNote({ ...added, key: Date.now() });
    navigation.setParams({ added: undefined });
  }, [added, navigation]);

  const hideToast = useCallback(() => setAddedNote(null), []);

  const openAdd = () => navigation.navigate('Add', { from: 'Home' });
  const openHabit = (habitId: string) => navigation.navigate('HabitDetail', { habitId });
  const openReminders = () => navigation.navigate('ComingSoon', { section: 'reminders' });
  const openNest = () => navigation.navigate('ComingSoon', { section: 'nest' });
  const openProfile = () => navigation.navigate('Profile');

  const hasHabits = !loading && progress.total > 0;

  return (
    <View style={styles.root}>
      <Screen scroll tone="pale" style={styles.content}>
        <FadeInView style={styles.hero}>
          <View style={styles.heroTop}>
            {progress.name ? (
              <View style={styles.greetingWrap}>
                <Text style={styles.salutation}>{progress.salutation},</Text>
                <Text style={styles.name} numberOfLines={1}>
                  {progress.name}
                </Text>
              </View>
            ) : (
              <Text style={[styles.name, styles.greetingWrap]}>{progress.salutation}</Text>
            )}
            <View style={styles.heroActions}>
              <IconButton
                icon="notifications-outline"
                onPress={openReminders}
                accessibilityLabel="Reminders"
              />
              <Avatar
                name={user.name}
                email={user.email}
                onPress={openProfile}
                accessibilityLabel="Your profile"
              />
            </View>
          </View>
          <Text style={styles.subtitle}>Ready for a gentle day?</Text>

          <View style={styles.heroBody}>
            <View style={styles.heroLeft}>
              {hasHabits ? (
                <>
                  <ProgressBar
                    progress={progress.ratio}
                    label={`${progress.percent}%`}
                    accessibilityLabel={`${progress.doneCount} of ${progress.total} habits done today`}
                  />
                  <Text style={styles.hint}>{progress.hint}</Text>
                </>
              ) : null}
              <SvgXml
                xml={basketSvg}
                width={BASKET_WIDTH}
                height={BASKET_HEIGHT}
                style={styles.basket}
              />
            </View>
            <Pengy pose="clipboard" size={HERO_PENGY_SIZE} style={styles.heroPengy} />
          </View>
        </FadeInView>

        <View style={styles.sheet}>
          <View style={styles.sheetRunoff} />

          <FadeInView delay={60} style={styles.cardsRow}>
            <Card tone="pale" style={styles.decorateCard}>
              <SvgXml
                xml={iglooBricksSvg}
                width={IGLOO_WIDTH}
                height={IGLOO_HEIGHT}
                style={styles.igloo}
              />
              <Pengy pose="cheer" size={CARD_PENGY_SIZE} style={styles.cardPengy} />
              <View style={styles.decorateText}>
                <Text style={styles.decorateTitle}>Help Pengy decorate!</Text>
                <ChipButton
                  label="Go"
                  icon="chevron-forward"
                  onPress={openNest}
                  accessibilityLabel="Go to Pengy's igloo"
                />
              </View>
            </Card>

            <View style={styles.addCard}>
              <Text style={styles.addTitle}>Start a new habit today</Text>
              <ChipButton
                label="Add"
                icon="add"
                onPress={openAdd}
                accessibilityLabel="Add a habit"
              />
            </View>
          </FadeInView>

          {loading ? (
            <Card style={styles.listCard}>
              <HabitListPlaceholder />
            </Card>
          ) : progress.total === 0 ? (
            <FadeInView delay={110}>
              <Card style={styles.emptyCard}>
                {syncError ? (
                  <EmptyState
                    title="Pengy can't reach your habits"
                    message={syncError}
                    actionLabel="Try again"
                    onAction={reload}
                  />
                ) : (
                  <EmptyState
                    title="No habits yet"
                    message="Start with one small habit. Pengy will help you keep it gentle."
                  />
                )}
              </Card>
            </FadeInView>
          ) : (
            <>
              <FadeInView delay={110}>
                <Text style={styles.sectionTitle}>Today's habits</Text>
              </FadeInView>
              {syncError ? (
                <View style={styles.syncNote}>
                  <FormError message={syncError} />
                </View>
              ) : null}
              <View>
                {habits.map((habit, index) => (
                  <HabitTimelineRow
                    key={habit.id}
                    habit={habit}
                    onToggle={check}
                    onOpen={openHabit}
                    reward={{ amount: rewardFor(habit), icon: currencyIcon, name: currencyName }}
                    isFirst={index === 0}
                    isLast={index === habits.length - 1}
                    index={index}
                    baseDelay={130}
                  />
                ))}
              </View>
            </>
          )}
        </View>

        <ScanSheet habit={scanHabit} onClose={closeScan} />
      </Screen>

      {addedNote ? (
        <Toast
          key={addedNote.key}
          message="Habit added"
          onHidden={hideToast}
          icon={
            <View style={styles.toastIcon}>
              <HabitIcon iconKey={addedNote.icon} size={18} color={addedNote.color} />
            </View>
          }
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 0,
  },
  // Above the sheet so Pengy's feet can rest over its rounded top edge.
  hero: {
    zIndex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  greetingWrap: {
    flex: 1,
    marginRight: spacing.sm,
  },
  salutation: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
  },
  name: {
    ...typography.h1,
    color: colors.textPrimary,
  },
  heroActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  subtitle: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
  },
  heroBody: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginTop: spacing.md,
  },
  heroLeft: {
    flex: 1,
  },
  hint: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  basket: {
    alignSelf: 'flex-end',
    marginTop: spacing.sm,
    marginRight: -spacing.md,
  },
  heroPengy: {
    marginBottom: -spacing.md,
  },
  sheet: {
    flexGrow: 1,
    backgroundColor: colors.background,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
  },
  // Cream that carries on below the sheet, so bouncing past the end of the
  // list shows cream rather than the pale hero colour behind the scroll view.
  sheetRunoff: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    height: 1000,
    backgroundColor: colors.background,
  },
  cardsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  decorateCard: {
    flex: 1.6,
    minHeight: 128,
    padding: 0,
    overflow: 'hidden',
  },
  igloo: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
  cardPengy: {
    position: 'absolute',
    left: spacing.xs,
    bottom: 0,
  },
  decorateText: {
    flex: 1,
    marginLeft: IGLOO_WIDTH,
    padding: spacing.md,
    paddingLeft: spacing.sm,
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  decorateTitle: {
    ...typography.bodyMedium,
    color: colors.buttonBlue,
  },
  addCard: {
    flex: 1,
    minHeight: 128,
    padding: spacing.md,
    justifyContent: 'space-between',
    gap: spacing.sm,
    borderRadius: radii.lg,
    backgroundColor: colors.buttonBlue,
    shadowColor: colors.textPrimary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
  addTitle: {
    ...typography.bodyMedium,
    color: colors.buttonText,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    marginTop: spacing.lg,
    marginBottom: spacing.xs,
  },
  syncNote: {
    marginBottom: spacing.sm,
  },
  listCard: {
    marginTop: spacing.lg,
    paddingVertical: spacing.sm,
  },
  emptyCard: {
    marginTop: spacing.lg,
  },
  toastIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
