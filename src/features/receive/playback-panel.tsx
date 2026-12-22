import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { usePatternLevel } from '@/haptics';
import { formatClock } from '@/lib/format';
import { useRemaining } from '@/lib/use-remaining';
import { usePartnerName, type Profile } from '@/link';
import { space } from '@/theme';
import { GradientButton, StatusPill, Text } from '@/ui';

import { Orb } from './orb';
import { usePlayback, type Playback } from './playback-store';

const MAX_ORB_SIZE = 360;

export function PlaybackPanel({ partner }: { partner: Profile }) {
  const { t } = useTranslation();
  const { width, height } = useWindowDimensions();
  const name = usePartnerName(partner);
  const playback = usePlayback((store) => store.playback);
  const stop = usePlayback((store) => store.stop);
  const program = useMemo(
    () =>
      playback
        ? { pattern: playback.pattern, intensity: playback.intensity, origin: playback.startedAt }
        : null,
    [playback],
  );
  const level = usePatternLevel(program);
  const orbSize = Math.min(width - space.xl * 2, height * 0.42, MAX_ORB_SIZE);

  return (
    <Animated.View entering={FadeIn.duration(500)} style={styles.panel}>
      <StatusPill
        tone={playback ? 'live' : 'online'}
        label={t(playback ? 'receive.playback.live' : 'receive.playback.connected', { name })}
      />
      <View style={styles.stage}>
        <Orb size={orbSize} level={level} />
      </View>
      <View style={styles.caption}>
        {playback ? <PlaybackDetails playback={playback} /> : <IdleDetails name={name} />}
      </View>
      <View style={styles.action}>
        {playback ? (
          <GradientButton
            tone="danger"
            icon="stop"
            label={t('receive.playback.stop')}
            onPress={stop}
          />
        ) : null}
      </View>
    </Animated.View>
  );
}

function PlaybackDetails({ playback }: { playback: Playback }) {
  const { t } = useTranslation();
  const remaining = useRemaining(playback.endsAt);

  return (
    <Animated.View key={playback.id} entering={FadeInDown.duration(400)} style={styles.details}>
      <Text variant="title" align="center">
        {t(`patterns.${playback.pattern}`)}
      </Text>
      <Text tone="muted" align="center">
        {t('receive.playback.details', {
          intensity: playback.intensity,
          time: formatClock(remaining),
        })}
      </Text>
    </Animated.View>
  );
}

function IdleDetails({ name }: { name: string }) {
  const { t } = useTranslation();

  return (
    <Animated.View entering={FadeInDown.duration(400)} style={styles.details}>
      <Text variant="title" align="center">
        {t('receive.playback.idleTitle', { name })}
      </Text>
      <Text tone="muted" align="center">
        {t('receive.playback.idleHint')}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  panel: {
    flex: 1,
    paddingTop: space.xs,
    paddingBottom: space.md,
  },
  stage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  caption: {
    minHeight: 96,
    justifyContent: 'center',
  },
  details: {
    gap: space.xs,
  },
  action: {
    height: 60,
    marginTop: space.xl,
  },
});
