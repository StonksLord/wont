import { useEffect, useRef, useState } from 'react';
import { Animated, LayoutChangeEvent, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors, motion, radii, spacing, typography } from '../theme';

type Props = {
  // 0 to 1.
  progress: number;
  // Optional text inside the bar, e.g. "65%".
  label?: string;
  style?: ViewStyle;
  accessibilityLabel?: string;
};

// Tall enough to hold a caption line inside the bar.
const HEIGHT = 24;
// Below this share the fill is too short to hold the label, so the label sits
// on the white track in ink instead of on the blue fill in white.
const LABEL_ON_FILL_FROM = 0.25;

// A soft pill that fills from the left. The fill is a full-width bar slid in
// with translateX (transform only), so its rounded end keeps its shape.
export function ProgressBar({ progress, label, style, accessibilityLabel }: Props) {
  const [width, setWidth] = useState(0);
  const value = useRef(new Animated.Value(0)).current;
  const clamped = Math.min(Math.max(progress, 0), 1);

  useEffect(() => {
    Animated.timing(value, {
      toValue: clamped,
      duration: motion.durationBase,
      easing: motion.easeOut,
      useNativeDriver: true,
    }).start();
  }, [clamped, value]);

  const onLayout = (event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width);

  const translateX = value.interpolate({
    inputRange: [0, 1],
    outputRange: [-width, 0],
  });

  return (
    <View
      style={[styles.track, style]}
      onLayout={onLayout}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}
    >
      {width > 0 ? (
        <Animated.View style={[styles.fill, { width, transform: [{ translateX }] }]} />
      ) : null}
      {label ? (
        <Text
          style={[
            styles.label,
            { color: clamped >= LABEL_ON_FILL_FROM ? colors.buttonText : colors.textPrimary },
          ]}
        >
          {label}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: HEIGHT,
    borderRadius: radii.pill,
    backgroundColor: colors.card,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  fill: {
    ...StyleSheet.absoluteFill,
    height: HEIGHT,
    borderRadius: radii.pill,
    backgroundColor: colors.buttonBlue,
  },
  label: {
    ...typography.caption,
    paddingHorizontal: spacing.sm,
  },
});
