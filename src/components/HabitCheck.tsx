import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet } from 'react-native';
import { Habit } from '../context/HabitsContext';
import { colors, motion } from '../theme';
import { PopIn } from './PopIn';

type Props = {
  habit: Habit;
  onToggle: (id: string) => void;
  // Fill when done. Defaults to the habit's own colour.
  doneColor?: string;
  // Show a camera glyph in the empty circle of a photo habit. Off where the
  // row shows its own camera button.
  showCamera?: boolean;
};

// A habit's completion circle: filled with the habit colour when done, a camera
// glyph for photo habits that aren't done yet. Shared by HabitRow and
// HabitTimelineRow.
export function HabitCheck({ habit, onToggle, doneColor, showCamera = true }: Props) {
  const fill = doneColor ?? habit.color;
  const scale = useRef(new Animated.Value(1)).current;
  const wasDone = useRef(habit.done);

  useEffect(() => {
    if (habit.done === wasDone.current) return;
    wasDone.current = habit.done;
    // Gently acknowledge both directions: a soft settle on complete and undo.
    scale.setValue(habit.done ? 0.7 : 0.9);
    Animated.spring(scale, {
      toValue: 1,
      ...motion.gentleSpring,
      useNativeDriver: true,
    }).start();
  }, [scale, habit.done]);

  const label = habit.done
    ? `${habit.name}, done. Tap to undo.`
    : habit.photoCheck
      ? `Take a photo for ${habit.name}`
      : `Mark ${habit.name} as done`;

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        onPress={() => onToggle(habit.id)}
        hitSlop={8}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: habit.done }}
        accessibilityLabel={label}
        style={({ pressed }) => [
          styles.check,
          habit.done && { backgroundColor: fill, borderColor: fill },
          pressed && styles.pressed,
        ]}
      >
        {habit.done ? (
          <PopIn>
            <Ionicons name="checkmark" size={18} color={colors.buttonText} />
          </PopIn>
        ) : habit.photoCheck && showCamera ? (
          <Ionicons name="camera-outline" size={16} color={colors.textSecondary} />
        ) : null}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  check: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.softBlue,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});
