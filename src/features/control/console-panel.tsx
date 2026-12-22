import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { usePatternLevel } from '@/haptics';
import { usePartnerName, type Profile } from '@/link';
import { space } from '@/theme';
import { Section, StatusPill } from '@/ui';

import { useControl } from './control-store';
import { DurationPicker } from './duration-picker';
import { IntensityDial } from './intensity-dial';
import { PartnerNotice } from './partner-notice';
import { PatternPicker } from './pattern-picker';
import { SessionButton } from './session-button';

const MAX_DIAL_SIZE = 320;

export function ConsolePanel({ partner }: { partner: Profile }) {
  const { t } = useTranslation();
  const { width, height } = useWindowDimensions();
  const name = usePartnerName(partner);
  const live = useControl((store) => store.session !== null);
  const notice = useControl((store) => store.notice);
  const dismissNotice = useControl((store) => store.dismissNotice);
  const dialSize = Math.min(width - space.xl * 2 - space.xxl, height * 0.36, MAX_DIAL_SIZE);

  return (
    <Animated.View entering={FadeIn.duration(500)} style={styles.panel}>
      <PartnerNotice notice={notice} name={name} onDismiss={dismissNotice} />
      <StatusPill
        tone={live ? 'live' : 'online'}
        label={t(live ? 'control.status.live' : 'control.status.connected', { name })}
      />
      <View style={styles.dial}>
        <IntensityControl size={dialSize} />
      </View>
      <View style={styles.controls}>
        <Section label={t('control.rhythm')}>
          <PatternControl />
        </Section>
        <Section label={t('control.duration')}>
          <DurationControl />
        </Section>
        <SessionControl />
      </View>
    </Animated.View>
  );
}

function IntensityControl({ size }: { size: number }) {
  const { t } = useTranslation();
  const intensity = useControl((store) => store.intensity);
  const pattern = useControl((store) => store.pattern);
  const session = useControl((store) => store.session);
  const setIntensity = useControl((store) => store.setIntensity);
  const program = useMemo(
    () => (session ? { pattern, intensity, origin: session.startedAt } : null),
    [session, pattern, intensity],
  );
  const level = usePatternLevel(program);

  return (
    <IntensityDial
      value={intensity}
      size={size}
      level={level}
      label={t('control.intensity')}
      onChange={setIntensity}
    />
  );
}

function PatternControl() {
  const pattern = useControl((store) => store.pattern);
  const setPattern = useControl((store) => store.setPattern);
  return <PatternPicker value={pattern} onChange={setPattern} />;
}

function DurationControl() {
  const durationMs = useControl((store) => store.durationMs);
  const live = useControl((store) => store.session !== null);
  const setDuration = useControl((store) => store.setDuration);
  return <DurationPicker value={durationMs} disabled={live} onChange={setDuration} />;
}

function SessionControl() {
  const session = useControl((store) => store.session);
  const start = useControl((store) => store.start);
  const stop = useControl((store) => store.stop);
  return <SessionButton session={session} onStart={start} onStop={stop} />;
}

const styles = StyleSheet.create({
  panel: {
    flex: 1,
    justifyContent: 'space-between',
    paddingTop: space.xs,
    paddingBottom: space.md,
  },
  dial: {
    alignItems: 'center',
  },
  controls: {
    gap: space.lg,
  },
});
