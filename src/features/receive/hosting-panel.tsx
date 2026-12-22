import Ionicons from '@expo/vector-icons/Ionicons';
import * as Linking from 'expo-linking';
import { useTranslation } from 'react-i18next';
import { Share, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown, useSharedValue } from 'react-native-reanimated';

import { CODE_LENGTH, useLink, type LinkFailure } from '@/link';
import { colors, radii, space } from '@/theme';
import { GradientButton, Text } from '@/ui';

import { Orb } from './orb';
import { openRoom } from './room';

const MAX_ORB_SIZE = 220;

export function HostingPanel() {
  const { t } = useTranslation();
  const { width, height } = useWindowDimensions();
  const state = useLink((store) => store.state);
  const calm = useSharedValue(0);
  const orbSize = Math.min(width * 0.55, height * 0.26, MAX_ORB_SIZE);

  if (state.phase === 'failed') return <HostingFailure failure={state.failure} />;

  const code = state.phase === 'hosting' ? state.code : null;

  const share = () => {
    if (!code) return;
    const url = Linking.createURL('/control', { queryParams: { code } });
    Share.share({ message: t('receive.hosting.shareMessage', { code, url }) }).catch(
      () => undefined,
    );
  };

  return (
    <View style={styles.panel}>
      <View style={styles.stage}>
        <Orb size={orbSize} level={calm}>
          <Ionicons name="lock-closed" size={26} color={colors.text} />
        </Orb>
      </View>
      <Animated.View entering={FadeInDown.duration(600)} style={styles.copy}>
        <Text variant="title" align="center">
          {t('receive.hosting.title')}
        </Text>
        <Text tone="muted" align="center">
          {t('receive.hosting.subtitle')}
        </Text>
      </Animated.View>
      <Animated.View entering={FadeInDown.delay(120).duration(600)} style={styles.copy}>
        <PairingCode code={code} />
        <Text variant="caption" tone="faint" align="center">
          {t(code ? 'receive.hosting.waiting' : 'receive.hosting.creating')}
        </Text>
      </Animated.View>
      <GradientButton
        label={t('receive.hosting.share')}
        icon="share-social"
        onPress={share}
        disabled={!code}
      />
    </View>
  );
}

function PairingCode({ code }: { code: string | null }) {
  const digits = code ? [...code] : Array.from({ length: CODE_LENGTH }, () => '·');

  return (
    <View
      style={styles.code}
      accessible
      accessibilityLabel={code ? [...code].join(' ') : undefined}
    >
      {digits.map((digit, index) => (
        <View key={index} style={styles.digit}>
          <Text variant="code" tone={code ? 'default' : 'faint'}>
            {digit}
          </Text>
        </View>
      ))}
    </View>
  );
}

function HostingFailure({ failure }: { failure: LinkFailure }) {
  const { t } = useTranslation();

  return (
    <View style={styles.failure}>
      <Ionicons name="cloud-offline-outline" size={44} color={colors.textMuted} />
      <Text tone="muted" align="center">
        {t(`link.failures.${failure}`)}
      </Text>
      <View style={styles.retry}>
        <GradientButton label={t('common.retry')} icon="refresh" onPress={openRoom} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    flex: 1,
    justifyContent: 'space-between',
    paddingBottom: space.md,
  },
  stage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    gap: space.sm,
    marginBottom: space.xl,
  },
  code: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: space.xs,
  },
  digit: {
    flex: 1,
    maxWidth: 52,
    aspectRatio: 0.8,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.md,
    backgroundColor: colors.surfaceRaised,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderStrong,
  },
  failure: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.lg,
  },
  retry: {
    alignSelf: 'stretch',
  },
});
