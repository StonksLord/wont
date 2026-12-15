import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, motion, radii, spacing, typography } from '../theme';

type Props = {
  message: string;
  // Optional leading glyph, e.g. a habit icon on its tinted tile.
  icon?: React.ReactNode;
  onHidden: () => void;
  // How long the toast rests on screen before fading away (not an animation).
  visibleFor?: number;
};

// A small blue card (Figma's "New Task Added!" note) that drops in from the
// top, rests, then fades out by itself. Mount it when there is something to say; it calls onHidden once it has gone
// so the screen can unmount it. Place it as the last child of a full-screen
// container: it positions itself under the status bar.
export function Toast({ message, icon, onHidden, visibleFor = 2400 }: Props) {
  const insets = useSafeAreaInsets();
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const show = Animated.timing(progress, {
      toValue: 1,
      duration: motion.durationBase,
      easing: motion.easeOut,
      useNativeDriver: true,
    });
    const hide = Animated.timing(progress, {
      toValue: 0,
      duration: motion.durationBase,
      easing: motion.easeOut,
      useNativeDriver: true,
    });
    const sequence = Animated.sequence([show, Animated.delay(visibleFor), hide]);
    sequence.start(({ finished }) => {
      if (finished) onHidden();
    });
    return () => sequence.stop();
  }, [onHidden, progress, visibleFor]);

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [-16, 0] });

  return (
    <View pointerEvents="none" style={[styles.wrap, { top: insets.top + spacing.sm }]}>
      <Animated.View
        accessibilityLiveRegion="polite"
        accessibilityRole="alert"
        style={[styles.toast, { opacity: progress, transform: [{ translateY }] }]}
      >
        {icon}
        <Text style={styles.message}>{message}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    alignItems: 'center',
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.buttonBlue,
    borderRadius: radii.sm,
    paddingVertical: spacing.sm,
    paddingLeft: spacing.sm,
    paddingRight: spacing.lg,
    shadowColor: colors.textPrimary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  message: {
    ...typography.bodyMedium,
    color: colors.buttonText,
  },
});
