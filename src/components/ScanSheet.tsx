import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Habit, useHabits } from '../context/HabitsContext';
import { captureHabitPhoto } from '../services/habitPhoto';
import { scanHabitPhoto } from '../services/scanner';
import { colors, spacing, typography } from '../theme';
import { BottomSheet } from './BottomSheet';
import { Pengy } from './Pengy';
import { PopIn } from './PopIn';
import { PrimaryButton } from './PrimaryButton';
import { TextLink } from './TextLink';

type Phase = 'camera' | 'scanning' | 'retry' | 'success' | 'offline' | 'denied';

type Props = {
  habit: Habit | null;
  onClose: () => void;
};

// The photo-check flow: camera opens first (sheet hidden), then the sheet
// shows scanning, then the verdict. If the scanner can't be reached, the
// habit counts anyway; the app never blocks progress on a server.
export function ScanSheet({ habit, onClose }: Props) {
  const { toggleHabit } = useHabits();
  const [phase, setPhase] = useState<Phase>('camera');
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

    setPhase('scanning');
    try {
      const verdict = await scanHabitPhoto(activeHabit.name, capture.base64);
      if (runIdRef.current !== runId) return;
      if (verdict.completed) {
        toggleHabit(activeHabit.id);
        setPhase('success');
      } else {
        setPhase('retry');
      }
    } catch {
      if (runIdRef.current !== runId) return;
      toggleHabit(activeHabit.id);
      setPhase('offline');
    }
  };

  useEffect(() => {
    if (!habit) return;
    const runId = ++runIdRef.current;
    setPhase('camera');
    runScan(habit, runId, 0);
    return () => {
      runIdRef.current += 1;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [habit?.id]);

  useEffect(() => {
    if (phase !== 'success' && phase !== 'offline') return;
    const timer = setTimeout(onClose, 1800);
    return () => clearTimeout(timer);
  }, [phase, onClose]);

  const handleRetry = () => {
    if (!habit) return;
    const runId = ++runIdRef.current;
    setPhase('camera');
    runScan(habit, runId, 350);
  };

  const visible = habit !== null && phase !== 'camera';

  return (
    <BottomSheet visible={visible} onClose={onClose} style={styles.sheet}>
      {phase === 'scanning' ? (
        <>
          <Pengy pose="face" size={88} />
          <Text style={styles.title}>Pengy is taking a look</Text>
          <Text style={styles.body}>One moment.</Text>
        </>
      ) : null}

      {phase === 'success' ? (
        <>
          <PopIn>
            <Pengy pose="heart" size={96} />
          </PopIn>
          <Text style={styles.title}>Lovely. That counts.</Text>
          <Text style={styles.body}>Pengy saved your progress.</Text>
        </>
      ) : null}

      {phase === 'retry' ? (
        <>
          <Pengy pose="face" size={88} />
          <Text style={styles.title}>Pengy can't quite tell yet</Text>
          <Text style={styles.body}>Want to try another photo?</Text>
          <PrimaryButton label="Try another photo" onPress={handleRetry} style={styles.button} />
          <TextLink label="Not now" onPress={onClose} />
        </>
      ) : null}

      {phase === 'offline' ? (
        <>
          <Pengy pose="face" size={88} />
          <Text style={styles.title}>Pengy couldn't check this time</Text>
          <Text style={styles.body}>We'll count it anyway.</Text>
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
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
});
