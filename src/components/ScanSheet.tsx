import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';
import { Habit, useHabits } from '../context/HabitsContext';
import { captureHabitPhoto } from '../services/habitPhoto';
import { scanHabitPhoto } from '../services/scanner';
import { colors, hexToRgba, motion, radii, spacing, typography } from '../theme';
import { BottomSheet } from './BottomSheet';
import { Pebble } from './Pebble';
import { Pengy } from './Pengy';
import { PopIn } from './PopIn';
import { PrimaryButton } from './PrimaryButton';
import { TextLink } from './TextLink';

// counted: the user chose to count it without a photo after a retry.
type Phase = 'camera' | 'scanning' | 'retry' | 'success' | 'counted' | 'offline' | 'denied';

type Props = {
  habit: Habit | null;
  onClose: () => void;
};

const PHOTO_HEIGHT = 220;
const SWEEP_HEIGHT = 72;
// Long enough to read the result and see the pebble, short enough to feel done.
const RESULT_HOLD_MS = 2200;

// The photo-check flow: camera opens first (sheet hidden), then the sheet
// shows the photo while Pengy takes a look, then the verdict and the pebbles it
// earned. If the scanner can't be reached, the habit counts anyway; the app
// never blocks progress on a server.
export function ScanSheet({ habit, onClose }: Props) {
  const { setHabitDone } = useHabits();
  const [phase, setPhase] = useState<Phase>('camera');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const runIdRef = useRef(0);

  const runScan = async (activeHabit: Habit, runId: number, delayMs: number) => {
    // Wait for our own sheet to finish dismissing before presenting the camera.
    if (delayMs > 0) await new Promise((resolve) => setTimeout(resolve, delayMs));
    if (runIdRef.current !== runId) return;

    let capture;
    try {
      capture = await captureHabitPhoto();
    } catch {
      capture = { status: 'canceled' as const };
    }
    if (runIdRef.current !== runId) return;
    if (capture.status === 'canceled') return onClose();
    if (capture.status === 'denied') return setPhase('denied');

    setPhotoUri(capture.uri);
    setPhase('scanning');
    try {
      const verdict = await scanHabitPhoto(activeHabit.id, activeHabit.name, capture.base64);
      if (runIdRef.current !== runId) return;
      if (verdict.completed) {
        setHabitDone(activeHabit.id, true, true);
        setPhase('success');
      } else {
        setPhase('retry');
      }
    } catch {
      if (runIdRef.current !== runId) return;
      setHabitDone(activeHabit.id, true, false);
      setPhase('offline');
    }
  };

  useEffect(() => {
    if (!habit) return;
    const runId = ++runIdRef.current;
    setPhase('camera');
    setPhotoUri(null);
    runScan(habit, runId, 0);
    return () => {
      runIdRef.current += 1;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [habit?.id]);

  useEffect(() => {
    if (phase !== 'success' && phase !== 'offline' && phase !== 'counted') return;
    const timer = setTimeout(onClose, RESULT_HOLD_MS);
    return () => clearTimeout(timer);
  }, [phase, onClose]);

  const handleRetry = () => {
    if (!habit) return;
    const runId = ++runIdRef.current;
    setPhase('camera');
    runScan(habit, runId, 350);
  };

  const handleCountAnyway = () => {
    if (!habit) return;
    runIdRef.current += 1;
    setHabitDone(habit.id, true, false);
    setPhase('counted');
  };

  const visible = habit !== null && phase !== 'camera';
  const showPhoto = photoUri !== null && phase !== 'denied';

  return (
    <BottomSheet visible={visible} onClose={onClose} style={styles.sheet}>
      {showPhoto ? <ScanPhoto uri={photoUri} phase={phase} /> : null}

      {phase === 'scanning' ? (
        <>
          <Text style={styles.title}>Pengy is taking a look</Text>
          <Text style={styles.body}>Checking your photo for {habit?.name.toLowerCase()}.</Text>
        </>
      ) : null}

      {phase === 'success' ? (
        <>
          <Text style={styles.title}>Lovely. That counts.</Text>
          <Text style={styles.body}>Pengy saved your progress.</Text>
          <RewardChip shiny />
        </>
      ) : null}

      {phase === 'retry' ? (
        <>
          <Text style={styles.title}>Pengy can't quite tell yet</Text>
          <Text style={styles.body}>Try a photo where the whole thing is easy to see.</Text>
          <PrimaryButton label="Try another photo" onPress={handleRetry} style={styles.button} />
          <View style={styles.links}>
            <TextLink label="Count it without a photo" onPress={handleCountAnyway} />
            <TextLink label="Not now" onPress={onClose} />
          </View>
        </>
      ) : null}

      {phase === 'counted' ? (
        <>
          <Text style={styles.title}>That still counts</Text>
          <Text style={styles.body}>Pengy added a pebble to the nest.</Text>
          <RewardChip />
        </>
      ) : null}

      {phase === 'offline' ? (
        <>
          <Text style={styles.title}>Pengy couldn't check this time</Text>
          <Text style={styles.body}>We'll count it anyway.</Text>
          <RewardChip />
        </>
      ) : null}

      {phase === 'denied' ? (
        <>
          <Pengy pose="face" size={88} />
          <Text style={styles.title}>Pengy needs the camera for this one</Text>
          <Text style={styles.body}>You can allow camera access in Settings.</Text>
          <PrimaryButton label="Okay" onPress={onClose} style={styles.button} />
        </>
      ) : null}
    </BottomSheet>
  );
}

// The photo the user just took, framed like a little polaroid with Pengy
// peeking over its edge. While scanning, a soft band sweeps down it; on a pass,
// the photo settles under a check.
function ScanPhoto({ uri, phase }: { uri: string; phase: Phase }) {
  const sweep = useRef(new Animated.Value(0)).current;
  const scanning = phase === 'scanning';

  useEffect(() => {
    if (!scanning) return;
    sweep.setValue(0);
    const loop = Animated.loop(
      Animated.timing(sweep, {
        toValue: 1,
        duration: motion.durationSweep,
        easing: motion.easeOut,
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [scanning, sweep]);

  const translateY = sweep.interpolate({
    inputRange: [0, 1],
    outputRange: [-SWEEP_HEIGHT, PHOTO_HEIGHT],
  });

  return (
    <View style={styles.photoWrap}>
      <View style={styles.photoClip}>
        <Image source={{ uri }} style={styles.photo} resizeMode="cover" />
        {scanning ? (
          <Animated.View style={[styles.sweep, { transform: [{ translateY }] }]} />
        ) : null}
        {phase === 'success' ? (
          <View style={styles.veil}>
            <PopIn style={styles.passBadge}>
              <Ionicons name="checkmark" size={30} color={colors.buttonText} />
            </PopIn>
          </View>
        ) : null}
      </View>
      <View style={styles.peek} pointerEvents="none">
        <Pengy pose={phase === 'success' ? 'heart' : 'face'} size={64} />
      </View>
    </View>
  );
}

function RewardChip({ shiny = false }: { shiny?: boolean }) {
  return (
    <PopIn style={styles.reward}>
      <Pebble size={12} tone="plain" color={colors.buttonBlue} tilt={-8} />
      {shiny ? <Pebble size={12} tone="shiny" tilt={6} /> : null}
      <Text style={styles.rewardText}>
        {shiny ? '+2 pebbles, one of them shiny' : '+1 pebble'}
      </Text>
    </PopIn>
  );
}

const styles = StyleSheet.create({
  sheet: {
    alignItems: 'center',
    paddingBottom: spacing.lg,
    gap: spacing.sm,
  },
  title: {
    ...typography.h3,
    color: colors.textPrimary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  body: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  button: {
    alignSelf: 'stretch',
    marginTop: spacing.md,
  },
  links: {
    gap: spacing.md,
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
  },
  photoWrap: {
    alignSelf: 'stretch',
    marginBottom: spacing.md,
  },
  photoClip: {
    height: PHOTO_HEIGHT,
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: colors.paleBlue,
    borderWidth: 1,
    borderColor: colors.border,
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  sweep: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: SWEEP_HEIGHT,
    backgroundColor: hexToRgba(colors.paleBlue, 0.45),
    borderBottomWidth: 2,
    borderBottomColor: hexToRgba(colors.buttonBlue, 0.55),
  },
  veil: {
    ...StyleSheet.absoluteFill,
    backgroundColor: hexToRgba(colors.textPrimary, 0.14),
    alignItems: 'center',
    justifyContent: 'center',
  },
  passBadge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.buttonBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  peek: {
    position: 'absolute',
    right: spacing.md,
    bottom: -spacing.lg,
  },
  reward: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.paleBlue,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginTop: spacing.sm,
  },
  rewardText: {
    ...typography.caption,
    color: colors.textPrimary,
  },
});
