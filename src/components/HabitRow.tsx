import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Habit } from '../context/HabitsContext';
import { HabitIcon } from '../data/habitIcons';
import { colors, hexToRgba, motion, radii, spacing, typography } from '../theme';
import { FadeInView } from './FadeInView';
import { Pebble } from './Pebble';
import { PopIn } from './PopIn';

type Props = {
  habit: Habit;
  onToggle: (id: string) => void;
  // Tapping anywhere but the check circle opens the habit.
  onOpen?: (id: string) => void;
  index?: number;
  baseDelay?: number;
};

export function HabitRow({ habit, onToggle, onOpen, index = 0, baseDelay = 0 }: Props) {
  const checkScale = useRef(new Animated.Value(1)).current;
  const reward = useRef(new Animated.Value(0)).current;
  const [rewardCount, setRewardCount] = useState(0);
  const wasDone = useRef(habit.done);

  useEffect(() => {
    if (habit.done === wasDone.current) return;
    wasDone.current = habit.done;
    // Gently acknowledge both directions: a soft settle on complete and undo.
    checkScale.setValue(habit.done ? 0.7 : 0.9);
    Animated.spring(checkScale, {
      toValue: 1,
      ...motion.gentleSpring,
      useNativeDriver: true,
    }).start();
    if (!habit.done) return;

    // The pebble Pengy just earned drifts up beside the check, then fades.
    setRewardCount(habit.verified ? 2 : 1);
    reward.setValue(0);
    Animated.sequence([
      Animated.timing(reward, {
        toValue: 1,
        duration: motion.durationBase,
        easing: motion.easeOut,
        useNativeDriver: true,
      }),
      Animated.delay(motion.durationBase * 2),
      Animated.timing(reward, {
        toValue: 2,
        duration: motion.durationBase,
        easing: motion.easeOut,
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (finished) setRewardCount(0);
    });
  }, [checkScale, habit.done, habit.verified, reward]);

  const rewardOpacity = reward.interpolate({ inputRange: [0, 1, 2], outputRange: [0, 1, 0] });
  const rewardY = reward.interpolate({ inputRange: [0, 1, 2], outputRange: [6, -6, -14] });

  const checkLabel = habit.done
    ? `${habit.name}, done. Tap to undo.`
    : habit.photoCheck
      ? `Take a photo for ${habit.name}`
      : `Mark ${habit.name} as done`;

  return (
    <FadeInView delay={baseDelay + Math.min(index * 40, 200)}>
      <Pressable
        onPress={onOpen ? () => onOpen(habit.id) : undefined}
        disabled={!onOpen}
        accessibilityRole="button"
        accessibilityLabel={`${habit.name}, open details`}
        style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
      >
        <View style={[styles.iconWrap, { backgroundColor: hexToRgba(habit.color, 0.16) }]}>
          <HabitIcon iconKey={habit.icon} size={20} color={habit.color} />
        </View>

        <View style={styles.textWrap}>
          <Text style={[styles.name, habit.done && styles.nameDone]} numberOfLines={1}>
            {habit.name}
          </Text>
          {habit.detail ? <Text style={styles.detail}>{habit.detail}</Text> : null}
        </View>

        <View>
          {rewardCount > 0 ? (
            <Animated.View
              pointerEvents="none"
              style={[
                styles.reward,
                { opacity: rewardOpacity, transform: [{ translateY: rewardY }] },
              ]}
            >
              <Pebble size={10} color={habit.color} tilt={-8} />
              {rewardCount > 1 ? <Pebble size={10} tone="shiny" tilt={6} /> : null}
              <Text style={styles.rewardText}>+{rewardCount}</Text>
            </Animated.View>
          ) : null}

          <Animated.View style={{ transform: [{ scale: checkScale }] }}>
            <Pressable
              onPress={() => onToggle(habit.id)}
              hitSlop={8}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: habit.done }}
              accessibilityLabel={checkLabel}
              style={({ pressed }) => [
                styles.check,
                habit.done && { backgroundColor: habit.color, borderColor: habit.color },
                pressed && styles.checkPressed,
              ]}
            >
              {habit.done ? (
                <PopIn>
                  <Ionicons name="checkmark" size={18} color={colors.buttonText} />
                </PopIn>
              ) : habit.photoCheck ? (
                <Ionicons name="camera-outline" size={16} color={colors.textSecondary} />
              ) : null}
            </Pressable>
            {habit.done && habit.verified ? (
              <PopIn style={styles.shinyBadge}>
                <Pebble size={10} tone="shiny" tilt={-10} />
              </PopIn>
            ) : null}
          </Animated.View>
        </View>
      </Pressable>
    </FadeInView>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    minHeight: 60,
  },
  rowPressed: {
    opacity: 0.7,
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
    color: colors.textSecondary,
  },
  detail: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  check: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkPressed: {
    opacity: 0.7,
  },
  shinyBadge: {
    position: 'absolute',
    top: -4,
    right: -6,
  },
  reward: {
    position: 'absolute',
    right: 40,
    top: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  rewardText: {
    ...typography.bodyMedium,
    color: colors.buttonBlue,
  },
});
