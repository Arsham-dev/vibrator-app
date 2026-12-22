import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { linkClient } from '@/link';
import { colors, glows, gradients, radii, space } from '@/theme';
import { IconButton, PulseDot, Screen, Text } from '@/ui';

import { RoleCard } from './role-card';

const MARK_START = { x: 0, y: 0 };
const MARK_END = { x: 1, y: 1 };

export function HomeScreen() {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.brand}>
          <LinearGradient
            colors={gradients.aura}
            start={MARK_START}
            end={MARK_END}
            style={styles.mark}
          />
          <Text variant="title" style={styles.wordmark}>
            {t('common.appName')}
          </Text>
        </View>
        <IconButton
          icon="options-outline"
          label={t('settings.title')}
          onPress={() => router.push('/settings')}
        />
      </View>

      <Animated.View entering={FadeInDown.duration(700)} style={styles.hero}>
        <Text variant="label" tone="accent">
          {t('home.eyebrow')}
        </Text>
        <Text variant="display">{t('home.title')}</Text>
        <Text tone="muted" style={styles.subtitle}>
          {t('home.subtitle')}
        </Text>
      </Animated.View>

      <View style={styles.roles}>
        <Animated.View entering={FadeInDown.delay(150).duration(700)}>
          <RoleCard
            icon="flame"
            gradient="flame"
            title={t('home.control.title')}
            description={t('home.control.description')}
            onPress={() => router.push('/control')}
          />
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(300).duration(700)}>
          <RoleCard
            icon="water"
            gradient="aura"
            title={t('home.receive.title')}
            description={t('home.receive.description')}
            onPress={() => router.push('/receive')}
          />
        </Animated.View>
        {linkClient.mode === 'unconfigured' ? (
          <Animated.View entering={FadeInDown.delay(450).duration(700)} style={styles.notice}>
            <PulseDot color={colors.danger} />
            <Text variant="caption" tone="danger">
              {t('common.noServer')}
            </Text>
          </Animated.View>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  mark: {
    width: 26,
    height: 26,
    borderRadius: radii.pill,
    boxShadow: glows.soft,
  },
  wordmark: {
    fontSize: 24,
    lineHeight: 30,
  },
  hero: {
    flex: 1,
    justifyContent: 'center',
    gap: space.md,
  },
  subtitle: {
    maxWidth: 320,
  },
  roles: {
    gap: space.md,
    paddingBottom: space.md,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xs,
    paddingTop: space.xs,
  },
});
