import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';

import { colors, palette, radii, space } from '@/theme';
import { Text } from '@/ui';

import type { ControlNotice } from './control-store';

const VISIBLE_MS = 4000;

interface PartnerNoticeProps {
  notice: ControlNotice | null;
  name: string;
  onDismiss(): void;
}

export function PartnerNotice({ notice, name, onDismiss }: PartnerNoticeProps) {
  const { t } = useTranslation();

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(onDismiss, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [notice, onDismiss]);

  if (!notice) return null;

  return (
    <Animated.View
      entering={FadeInUp}
      exiting={FadeOutUp}
      style={styles.banner}
      accessibilityLiveRegion="assertive"
    >
      <Ionicons name="hand-left-outline" size={18} color={palette.rose} />
      <Text variant="caption" style={styles.message}>
        {t(`control.notices.${notice}`, { name })}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    padding: space.md,
    borderRadius: radii.md,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.borderAccent,
  },
  message: {
    flex: 1,
  },
});
