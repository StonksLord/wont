import { Ionicons } from '@expo/vector-icons';
import { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text } from 'react-native';
import { colors, motion, typography } from '../theme';

type Props = {
  name: string;
  email: string;
  onPress: () => void;
  accessibilityLabel?: string;
};

const SIZE = 40;

// A round button with the user's initial (from their name, else their email).
// No photos. Same footprint and press feel as IconButton so they sit together.
export function Avatar({ name, email, onPress, accessibilityLabel }: Props) {
  const scale = useRef(new Animated.Value(1)).current;
  const initial = (name.trim() || email.trim()).charAt(0).toUpperCase();

  const pressIn = () =>
    Animated.timing(scale, {
      toValue: 0.9,
      duration: motion.durationPress,
      easing: motion.easeOut,
      useNativeDriver: true,
    }).start();

  const pressOut = () =>
    Animated.spring(scale, {
      toValue: 1,
      ...motion.gentleSpring,
      useNativeDriver: true,
    }).start();

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        onPress={onPress}
        onPressIn={pressIn}
        onPressOut={pressOut}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={({ pressed }) => [styles.circle, pressed && styles.pressed]}
      >
        {initial ? (
          <Text style={styles.initial}>{initial}</Text>
        ) : (
          <Ionicons name="person-outline" size={20} color={colors.buttonText} />
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  circle: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    backgroundColor: colors.buttonBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
  initial: {
    ...typography.bodyMedium,
    color: colors.buttonText,
  },
});
