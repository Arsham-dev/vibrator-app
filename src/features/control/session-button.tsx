import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { formatClock } from '@/lib/format';
import { useRemaining } from '@/lib/use-remaining';
import { GradientButton } from '@/ui';

import type { ControlSession } from './control-store';

interface SessionButtonProps {
  session: ControlSession | null;
  onStart(): void;
  onStop(): void;
}

export function SessionButton({ session, onStart, onStop }: SessionButtonProps) {
  const { t } = useTranslation();
  const remaining = useRemaining(session?.endsAt ?? null);

  if (!session) {
    return <GradientButton label={t('control.send')} icon="flash" onPress={onStart} />;
  }

  return (
    <GradientButton
      label={t('control.stop', { time: formatClock(remaining) })}
      icon="stop"
      tone="danger"
      onPress={onStop}
    >
      <SessionProgress session={session} />
    </GradientButton>
  );
}

function SessionProgress({ session }: { session: ControlSession }) {
  const progress = useSharedValue(1);

  useEffect(() => {
    const total = session.endsAt - session.startedAt;
    const left = Math.max(0, session.endsAt - Date.now());
    progress.set(left / total);
    progress.set(withTiming(0, { duration: left, easing: Easing.linear }));
  }, [session, progress]);

  const style = useAnimatedStyle(() => ({ transform: [{ scaleX: progress.get() }] }));

  return <Animated.View style={[styles.progress, style]} />;
}

const styles = StyleSheet.create({
  progress: {
    ...StyleSheet.absoluteFill,
    transformOrigin: 'left',
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
  },
});
