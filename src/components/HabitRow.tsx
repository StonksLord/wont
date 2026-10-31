import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Habit } from '../context/HabitsContext';
import { HabitIcon } from '../data/habitIcons';
import { colors, hexToRgba, motion, radii, spacing, typography } from '../theme';
import { FadeInView } from './FadeInView';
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
  }, [checkScale, habit.done]);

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
        </Animated.View>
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
});
