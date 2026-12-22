import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import type { IconName } from './icon';
import { IconButton } from './icon-button';
import { Text } from './text';

interface TopBarProps {
  title: string;
  icon?: IconName;
  trailing?: ReactNode;
}

export function TopBar({ title, icon = 'chevron-back', trailing }: TopBarProps) {
  const router = useRouter();
  const { t } = useTranslation();

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  return (
    <View style={styles.bar}>
      <View style={styles.side}>
        <IconButton icon={icon} label={t('common.back')} onPress={goBack} />
      </View>
      <Text variant="heading" align="center" numberOfLines={1} style={styles.title}>
        {title}
      </Text>
      <View style={[styles.side, styles.trailing]}>{trailing}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
  },
  side: {
    width: 44,
  },
  trailing: {
    alignItems: 'flex-end',
  },
  title: {
    flex: 1,
  },
});
