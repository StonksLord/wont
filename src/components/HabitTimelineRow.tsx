import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { Habit } from '../context/HabitsContext';
import { HabitIcon } from '../data/habitIcons';
import { colors, hexToRgba, radii, spacing, typography } from '../theme';
import { Card } from './Card';
import { FadeInView } from './FadeInView';
import { HabitCheck } from './HabitCheck';

type Reward = {
  amount: number;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  name: string;
};

type Props = {
  habit: Habit;
  // What tapping the check (or the camera, for photo habits) does.
  onToggle: (id: string) => void;
  onOpen: (id: string) => void;
  // What finishing the habit earns. Only shown while it isn't done.
  reward?: Reward;
  isFirst?: boolean;
  isLast?: boolean;
  index?: number;
  baseDelay?: number;
};

const CHECK_SIZE = 32;

// One stop on Home's habit timeline (Figma "home", 79:3739): the check circle
// sits on a dashed rail on the left, the habit's card to the right. Done cards
// turn soft blue; cards still to do stay white and show what they earn, plus a
// camera button for photo habits.
export function HabitTimelineRow({
  habit,
  onToggle,
  onOpen,
  reward,
  isFirst = false,
  isLast = false,
  index = 0,
  baseDelay = 0,
}: Props) {
  const showReward = reward && !habit.done;
  const showCamera = habit.photoCheck && !habit.done;

  return (
    <FadeInView delay={baseDelay + Math.min(index * 40, 200)} style={styles.row}>
      <View style={styles.rail}>
        {isFirst && isLast ? null : (
          <Svg
            style={[styles.railLine, isFirst && styles.railFromMiddle, isLast && styles.railToMiddle]}
            width={2}
          >
            <Line
              x1={1}
              x2={1}
              y1={0}
              y2="100%"
              stroke={colors.softBlue}
              strokeWidth={2}
              strokeDasharray="4 6"
              strokeLinecap="round"
            />
          </Svg>
        )}
        <HabitCheck
          habit={habit}
          onToggle={onToggle}
          doneColor={colors.buttonBlue}
          showCamera={false}
        />
      </View>

      <Pressable
        onPress={() => onOpen(habit.id)}
        accessibilityRole="button"
        accessibilityLabel={`${habit.name}, open details`}
        style={({ pressed }) => [styles.cardWrap, pressed && styles.pressed]}
      >
        <Card style={habit.done ? { ...styles.card, ...styles.cardDone } : styles.card}>
          <View style={[styles.iconWrap, { backgroundColor: hexToRgba(habit.color, 0.2) }]}>
            <HabitIcon iconKey={habit.icon} size={22} color={habit.color} />
          </View>

          <View style={styles.textWrap}>
            <Text style={[styles.name, habit.done && styles.nameDone]} numberOfLines={1}>
              {habit.name}
            </Text>
            {habit.detail ? (
              <Text style={[styles.detail, habit.done && styles.detailDone]} numberOfLines={1}>
                {habit.detail}
              </Text>
            ) : null}
          </View>

          {showReward || showCamera ? (
            <View style={styles.side}>
              {showReward ? (
                <View
                  style={styles.reward}
                  accessible
                  accessibilityLabel={`Earns ${reward.amount} ${reward.name}`}
                >
                  <Text style={styles.rewardText}>{reward.amount}</Text>
                  <MaterialCommunityIcons name={reward.icon} size={16} color={colors.buttonBlue} />
                </View>
              ) : null}
              {showCamera ? (
                <Pressable
                  onPress={() => onToggle(habit.id)}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={`Take a photo for ${habit.name}`}
                  style={({ pressed }) => [styles.camera, pressed && styles.pressed]}
                >
                  <Ionicons name="camera" size={22} color={colors.textPrimary} />
                </Pressable>
              ) : null}
            </View>
          ) : null}
        </Card>
      </Pressable>
    </FadeInView>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  rail: {
    width: CHECK_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  railLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
  },
  railFromMiddle: {
    top: '50%',
  },
  railToMiddle: {
    bottom: '50%',
  },
  cardWrap: {
    flex: 1,
    paddingVertical: spacing.sm,
  },
  pressed: {
    opacity: 0.7,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radii.sm,
    minHeight: 64,
  },
  cardDone: {
    backgroundColor: hexToRgba(colors.softBlue, 0.45),
    borderColor: hexToRgba(colors.softBlue, 0.45),
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  textWrap: {
    flex: 1,
    marginRight: spacing.sm,
  },
  name: {
    ...typography.bodyMedium,
    color: colors.textPrimary,
  },
  nameDone: {
    color: colors.buttonBlue,
  },
  detail: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  detailDone: {
    color: colors.buttonBlue,
  },
  side: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  reward: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  rewardText: {
    ...typography.caption,
    color: colors.buttonBlue,
  },
  camera: {
    minWidth: 32,
    minHeight: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
