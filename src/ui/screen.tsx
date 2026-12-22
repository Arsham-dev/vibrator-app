import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, space } from '@/theme';

import { AmbientBackground } from './ambient-background';

export function Screen({ children }: PropsWithChildren) {
  return (
    <View style={styles.root}>
      <AmbientBackground />
      <SafeAreaView style={styles.content} edges={['top', 'bottom']}>
        {children}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: space.xl,
  },
});
