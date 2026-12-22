import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';

import { space } from '@/theme';

import { Text } from './text';

export function Section({ label, children }: PropsWithChildren<{ label: string }>) {
  return (
    <View style={styles.section}>
      <Text variant="label" tone="faint">
        {label}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: space.sm,
  },
});
