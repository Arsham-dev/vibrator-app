import { StyleSheet, View } from 'react-native';

import { colors, palette, radii, space } from '@/theme';

import { PulseDot } from './pulse-dot';
import { Text } from './text';

export type StatusTone = 'online' | 'live' | 'waiting';

const dotColors: Record<StatusTone, string> = {
  online: palette.mint,
  live: palette.rose,
  waiting: palette.violet,
};

interface StatusPillProps {
  label: string;
  tone: StatusTone;
}

export function StatusPill({ label, tone }: StatusPillProps) {
  return (
    <View style={styles.pill} accessibilityRole="text" accessibilityLiveRegion="polite">
      <PulseDot color={dotColors[tone]} />
      <Text variant="caption" numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    paddingVertical: space.xs,
    paddingHorizontal: space.md,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderStrong,
  },
});
