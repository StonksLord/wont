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
  index?: number;
  baseDelay?: number;
};

export function HabitRow({ habit, onToggle, index = 0, baseDelay = 0 }: Props) {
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

  return (
    <FadeInView delay={baseDelay + Math.min(index * 40, 200)}>
      <View style={styles.row}>
        <View style={[styles.iconWrap, { backgroundColor: hexToRgba(habit.color, 0.16) }]}>
          <HabitIcon iconKey={habit.icon} size={20} color={habit.color} />
        </View>
        <View style={styles.textWrap}>
          <View style={styles.nameRow}>
            <Text style={styles.name}>{habit.name}</Text>
            {habit.photoCheck ? (
              <Ionicons name="camera-outline" size={14} color={colors.textSecondary} />
            ) : null}
          </View>
          {habit.detail ? <Text style={styles.detail}>{habit.detail}</Text> : null}
        </View>
        <Animated.View style={{ transform: [{ scale: checkScale }] }}>
          <Pressable
            onPress={() => onToggle(habit.id)}
            hitSlop={8}
            style={({ pressed }) => [
              styles.check,
              habit.done && { backgroundColor: habit.color, borderColor: habit.color },
              pressed && styles.checkPressed,
            ]}
          >
            {habit.done ? (
              <PopIn>
                <Ionicons name="checkmark" size={16} color={colors.buttonText} />
              </PopIn>
            ) : null}
          </Pressable>
        </Animated.View>
      </View>
    </FadeInView>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm + 2,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: radii.sm,
    backgroundColor: colors.paleBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  textWrap: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  name: {
    ...typography.bodyMedium,
    color: colors.textPrimary,
  },
  detail: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  check: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkPressed: {
    opacity: 0.7,
  },
});
